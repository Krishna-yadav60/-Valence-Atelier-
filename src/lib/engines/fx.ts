import { DEFAULT_CURRENCY } from "@/lib/constants/currency-config";
import type { DbClient } from "@/lib/db/client";

export interface FxRatesPayload {
  available: boolean;
  base: "INR";
  rates: Record<string, number>;
  source: "open.er-api.com" | "api.frankfurter.app" | "cache" | "unavailable";
  rateDate: string | null;
  fetchedAt: string;
}

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
let memoryCache: FxRatesPayload | null = null;

async function fetchWithTimeout(url: string, timeoutMs = 5500): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, cache: "no-store" });
  } finally {
    clearTimeout(timer);
  }
}

export async function getLiveFxRates(db?: DbClient): Promise<FxRatesPayload> {
  const now = Date.now();
  if (
    memoryCache &&
    memoryCache.available &&
    now - new Date(memoryCache.fetchedAt).getTime() < SIX_HOURS_MS
  ) {
    return memoryCache;
  }

  let cachedRow: {
    rates_json: string;
    source: string;
    rate_date: string;
    fetched_at: string;
  } | null = null;

  if (db) {
    try {
      cachedRow = await db.queryOne(
        "SELECT rates_json, source, rate_date, fetched_at FROM fx_rates_cache WHERE base_currency = $1",
        [DEFAULT_CURRENCY]
      );
      if (cachedRow) {
        const age = now - new Date(cachedRow.fetched_at).getTime();
        const parsedRates = JSON.parse(cachedRow.rates_json) as Record<string, number>;
        if (age < SIX_HOURS_MS && parsedRates.USD) {
          memoryCache = {
            available: true,
            base: "INR",
            rates: { INR: 1, ...parsedRates },
            source: "cache",
            rateDate: cachedRow.rate_date,
            fetchedAt: cachedRow.fetched_at,
          };
          return memoryCache;
        }
      }
    } catch {
      // ignore cache read failures and attempt live fetch
    }
  }

  // Primary: open.er-api.com (160+ world currencies including AED, INR, USD, GBP, EUR, SGD)
  try {
    const res = await fetchWithTimeout("https://open.er-api.com/v6/latest/INR", 5500);
    if (res.ok) {
      const json = (await res.json()) as {
        result?: string;
        time_last_update_utc?: string;
        rates?: Record<string, number>;
      };
      if (json.result === "success" && json.rates && json.rates.USD) {
        const payload: FxRatesPayload = {
          available: true,
          base: "INR",
          rates: { INR: 1, ...json.rates },
          source: "open.er-api.com",
          rateDate: json.time_last_update_utc || new Date().toISOString().slice(0, 10),
          fetchedAt: new Date().toISOString(),
        };
        memoryCache = payload;
        if (db) {
          await persistFxCache(db, payload);
        }
        return payload;
      }
    }
  } catch {
    // try secondary source
  }

  // Secondary: Frankfurter (European Central Bank rates)
  try {
    const res = await fetchWithTimeout("https://api.frankfurter.app/latest?from=INR", 5000);
    if (res.ok) {
      const json = (await res.json()) as {
        date?: string;
        rates?: Record<string, number>;
      };
      if (json.rates && json.rates.USD) {
        const payload: FxRatesPayload = {
          available: true,
          base: "INR",
          rates: { INR: 1, ...json.rates },
          source: "api.frankfurter.app",
          rateDate: json.date || new Date().toISOString().slice(0, 10),
          fetchedAt: new Date().toISOString(),
        };
        memoryCache = payload;
        if (db) {
          await persistFxCache(db, payload);
        }
        return payload;
      }
    }
  } catch {
    // fallback to stale DB cache if one exists
  }

  if (cachedRow) {
    try {
      const staleRates = JSON.parse(cachedRow.rates_json) as Record<string, number>;
      return {
        available: Boolean(staleRates.USD),
        base: "INR",
        rates: { INR: 1, ...staleRates },
        source: "cache",
        rateDate: cachedRow.rate_date,
        fetchedAt: cachedRow.fetched_at,
      };
    } catch {
      // ignore corrupted cache
    }
  }

  return {
    available: false,
    base: "INR",
    rates: { INR: 1 },
    source: "unavailable",
    rateDate: null,
    fetchedAt: new Date().toISOString(),
  };
}

async function persistFxCache(db: DbClient, payload: FxRatesPayload): Promise<void> {
  try {
    const existing = await db.queryOne<{ base_currency: string }>(
      "SELECT base_currency FROM fx_rates_cache WHERE base_currency = $1",
      [DEFAULT_CURRENCY]
    );
    const json = JSON.stringify(payload.rates);
    const rateDate = payload.rateDate || payload.fetchedAt;
    if (existing) {
      await db.execute(
        "UPDATE fx_rates_cache SET rates_json = $1, source = $2, rate_date = $3, fetched_at = $4 WHERE base_currency = $5",
        [json, payload.source, rateDate, payload.fetchedAt, DEFAULT_CURRENCY]
      );
    } else {
      await db.execute(
        "INSERT INTO fx_rates_cache (base_currency, rates_json, source, rate_date, fetched_at) VALUES ($1, $2, $3, $4, $5)",
        [DEFAULT_CURRENCY, json, payload.source, rateDate, payload.fetchedAt]
      );
    }
  } catch {
    // non-fatal cache write
  }
}

export function roundCurrencyAmount(amount: number, decimals: 0 | 2 | 3): number {
  const factor = Math.pow(10, decimals);
  return Math.round(amount * factor) / factor;
}

export function formatCurrencyAmount(
  amount: number,
  currencyCode: string,
  decimals: 0 | 2 | 3 = 0,
  locale?: string
): string {
  const resolvedLocale = locale || (currencyCode === "INR" ? "en-IN" : "en-US");
  try {
    return new Intl.NumberFormat(resolvedLocale, {
      style: "currency",
      currency: currencyCode,
      minimumFractionDigits: decimals === 3 ? 3 : 0,
      maximumFractionDigits: decimals,
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toLocaleString("en-US")}`;
  }
}
