"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  COUNTRIES_195,
  findCountryByAlpha2,
  type Country195Record,
} from "@/lib/constants/countries-195";
import {
  DEFAULT_COUNTRY,
  DEFAULT_CURRENCY,
  formatInr,
} from "@/lib/constants/currency-config";
import { formatCurrencyAmount, roundCurrencyAmount } from "@/lib/engines/fx";

interface FxState {
  available: boolean;
  rates: Record<string, number>;
  rateDate: string | null;
  source: string;
}

interface LocaleCurrencyContextValue {
  country: Country195Record;
  currencyCode: string;
  fx: FxState;
  suggestedCountry: Country195Record | null;
  dismissSuggestion: () => void;
  setCountryAndCurrency: (alpha2: string, explicitCurrencyCode?: string) => void;
  setCurrencyCodeOnly: (code: string) => void;
  resetToInr: () => void;
  formatFromInr: (amountInr: number) => {
    baseInr: string;
    converted: string | null;
    isInr: boolean;
    conversionAvailable: boolean;
  };
}

const STORAGE_COUNTRY_KEY = "va_country_alpha2";
const STORAGE_CURRENCY_KEY = "va_currency_code";
const STORAGE_DISMISS_SUGGEST_KEY = "va_dismiss_locale_suggest";

const INDIA_RECORD =
  findCountryByAlpha2(DEFAULT_COUNTRY) || COUNTRIES_195[0];

const LocaleCurrencyContext = createContext<LocaleCurrencyContextValue | null>(null);

export function LocaleCurrencyProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [countryAlpha2, setCountryAlpha2] = useState<string>(DEFAULT_COUNTRY);
  const [currencyCode, setCurrencyCode] = useState<string>(DEFAULT_CURRENCY);
  const [suggestedCountry, setSuggestedCountry] =
    useState<Country195Record | null>(null);
  const [fx, setFx] = useState<FxState>({
    available: false,
    rates: { INR: 1 },
    rateDate: null,
    source: "loading",
  });

  // Load saved explicit user preferences or detect browser locale suggestion (never forcing)
  useEffect(() => {
    try {
      const savedCountry = window.localStorage.getItem(STORAGE_COUNTRY_KEY);
      const savedCurrency = window.localStorage.getItem(STORAGE_CURRENCY_KEY);
      const dismissed = window.localStorage.getItem(STORAGE_DISMISS_SUGGEST_KEY);

      if (savedCountry && findCountryByAlpha2(savedCountry)) {
        setCountryAlpha2(savedCountry.toUpperCase());
        if (savedCurrency) {
          setCurrencyCode(savedCurrency.toUpperCase());
        } else {
          const rec = findCountryByAlpha2(savedCountry);
          if (rec) setCurrencyCode(rec.currencyCode);
        }
        return;
      }

      if (!dismissed && typeof navigator !== "undefined") {
        const lang = navigator.language || "";
        const regionMatch = lang.match(/[-_]([A-Za-z]{2})$/);
        const regionCode = regionMatch?.[1]?.toUpperCase();
        if (regionCode && regionCode !== DEFAULT_COUNTRY) {
          const match = findCountryByAlpha2(regionCode);
          if (match) {
            setSuggestedCountry(match);
          }
        }
      }
    } catch {
      // ignore localStorage restriction
    }
  }, []);

  // Fetch cached/live INR exchange rates
  useEffect(() => {
    let active = true;
    fetch("/api/fx")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setFx({
          available: Boolean(data.available),
          rates: { INR: 1, ...(data.rates || {}) },
          rateDate: data.rateDate || null,
          source: data.source || "unavailable",
        });
      })
      .catch(() => {
        if (!active) return;
        setFx({
          available: false,
          rates: { INR: 1 },
          rateDate: null,
          source: "unavailable",
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const country = useMemo(
    () => findCountryByAlpha2(countryAlpha2) || INDIA_RECORD,
    [countryAlpha2]
  );

  const persist = useCallback((alpha2: string, curr: string) => {
    try {
      window.localStorage.setItem(STORAGE_COUNTRY_KEY, alpha2);
      window.localStorage.setItem(STORAGE_CURRENCY_KEY, curr);
      document.cookie = `va_country_pref=${encodeURIComponent(
        alpha2
      )}; path=/; max-age=2592000; SameSite=Lax`;
      document.cookie = `va_currency_pref=${encodeURIComponent(
        curr
      )}; path=/; max-age=2592000; SameSite=Lax`;
    } catch {
      // ignore storage failure
    }
  }, []);

  const setCountryAndCurrency = useCallback(
    (alpha2: string, explicitCurrencyCode?: string) => {
      const rec = findCountryByAlpha2(alpha2) || INDIA_RECORD;
      const nextCurr = (explicitCurrencyCode || rec.currencyCode).toUpperCase();
      setCountryAlpha2(rec.alpha2);
      setCurrencyCode(nextCurr);
      setSuggestedCountry(null);
      persist(rec.alpha2, nextCurr);
    },
    [persist]
  );

  const setCurrencyCodeOnly = useCallback(
    (code: string) => {
      const upper = code.toUpperCase();
      setCurrencyCode(upper);
      persist(country.alpha2, upper);
    },
    [country.alpha2, persist]
  );

  const resetToInr = useCallback(() => {
    setCountryAlpha2(DEFAULT_COUNTRY);
    setCurrencyCode(DEFAULT_CURRENCY);
    setSuggestedCountry(null);
    persist(DEFAULT_COUNTRY, DEFAULT_CURRENCY);
  }, [persist]);

  const dismissSuggestion = useCallback(() => {
    setSuggestedCountry(null);
    try {
      window.localStorage.setItem(STORAGE_DISMISS_SUGGEST_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  const formatFromInr = useCallback(
    (amountInr: number) => {
      const baseInr = formatInr(amountInr);
      if (currencyCode === DEFAULT_CURRENCY) {
        return {
          baseInr,
          converted: null,
          isInr: true,
          conversionAvailable: true,
        };
      }
      const rate = fx.rates[currencyCode];
      if (!fx.available || typeof rate !== "number" || rate <= 0) {
        return {
          baseInr,
          converted: null,
          isInr: false,
          conversionAvailable: false,
        };
      }
      const matchingCountry = COUNTRIES_195.find(
        (c) => c.currencyCode === currencyCode
      );
      const decimals = matchingCountry?.currencyDecimals ?? 2;
      const convertedNumeric = roundCurrencyAmount(
        amountInr * rate,
        decimals === 0 ? 0 : 0
      );
      return {
        baseInr,
        converted: formatCurrencyAmount(
          decimals === 0 ? convertedNumeric : Math.round(amountInr * rate),
          currencyCode,
          0
        ),
        isInr: false,
        conversionAvailable: true,
      };
    },
    [currencyCode, fx]
  );

  const value = useMemo(
    () => ({
      country,
      currencyCode,
      fx,
      suggestedCountry,
      dismissSuggestion,
      setCountryAndCurrency,
      setCurrencyCodeOnly,
      resetToInr,
      formatFromInr,
    }),
    [
      country,
      currencyCode,
      fx,
      suggestedCountry,
      dismissSuggestion,
      setCountryAndCurrency,
      setCurrencyCodeOnly,
      resetToInr,
      formatFromInr,
    ]
  );

  return (
    <LocaleCurrencyContext.Provider value={value}>
      {children}
    </LocaleCurrencyContext.Provider>
  );
}

export function useLocaleCurrency() {
  const ctx = useContext(LocaleCurrencyContext);
  if (!ctx) {
    return {
      country: INDIA_RECORD,
      currencyCode: DEFAULT_CURRENCY,
      fx: { available: false, rates: { INR: 1 }, rateDate: null, source: "static" },
      suggestedCountry: null,
      dismissSuggestion: () => {},
      setCountryAndCurrency: () => {},
      setCurrencyCodeOnly: () => {},
      resetToInr: () => {},
      formatFromInr: (amountInr: number) => ({
        baseInr: formatInr(amountInr),
        converted: null,
        isInr: true,
        conversionAvailable: true,
      }),
    };
  }
  return ctx;
}
