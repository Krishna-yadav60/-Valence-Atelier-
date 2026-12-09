import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/lib/db/client";
import {
  getApiIntegrationsMetadata,
  logApiCall,
} from "@/lib/integrations/registry";

export async function GET() {
  const db = await getDb();
  const integrations = getApiIntegrationsMetadata();
  const [logs, usageRows] = await Promise.all([
    db.queryAll<{
      id: string;
      provider: string;
      operation: string;
      status: string;
      status_code: number | null;
      latency_ms: number | null;
      message: string;
      created_at: string;
    }>("SELECT * FROM api_logs ORDER BY created_at DESC LIMIT 80"),
    db.queryAll<{ provider: string; total: number; errors: number }>(
      `SELECT provider, COUNT(*) as total,
       SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) as errors
       FROM api_logs GROUP BY provider`
    ),
  ]);

  const lastSuccessMap = new Map<string, string>();
  for (const log of logs) {
    if (log.status === "success" && !lastSuccessMap.has(log.provider)) {
      lastSuccessMap.set(log.provider, log.created_at);
    }
  }
  const usageMap = new Map(
    usageRows.map((u) => [u.provider, { total: Number(u.total), errors: Number(u.errors) }])
  );

  return NextResponse.json({
    integrations: integrations.map((item) => ({
      ...item,
      lastSuccessAt: lastSuccessMap.get(item.id) || null,
      usageStats: usageMap.get(item.id) || { total: 0, errors: 0 },
    })),
    logs,
  });
}

export async function POST(req: NextRequest) {
  const { providerId } = (await req.json()) as { providerId?: string };
  if (!providerId) {
    return NextResponse.json({ error: "providerId required" }, { status: 400 });
  }

  const db = await getDb();
  const started = Date.now();

  try {
    if (providerId === "geoapify") {
      const key = process.env.GEOAPIFY_API_KEY?.trim();
      if (!key) return NextResponse.json({ ok: false, message: "GEOAPIFY_API_KEY not set in .env.local" });
      const res = await fetch(
        `https://api.geoapify.com/v1/geocode/search?text=London,UK&limit=1&apiKey=${encodeURIComponent(key)}`
      );
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "geoapify",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Geoapify geocoding test succeeded" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Geoapify API successfully." : `Geoapify returned HTTP ${res.status}`,
      });
    }

    if (providerId === "tomtom") {
      const key = process.env.TOMTOM_API_KEY?.trim();
      if (!key) return NextResponse.json({ ok: false, message: "TOMTOM_API_KEY not set in .env.local" });
      const res = await fetch(
        `https://api.tomtom.com/search/2/search/coffee.json?limit=1&key=${encodeURIComponent(key)}`
      );
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "tomtom",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "TomTom Search test succeeded" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to TomTom Search API." : `TomTom returned HTTP ${res.status}`,
      });
    }

    if (providerId === "wikidata") {
      const sparql = "SELECT ?item WHERE { ?item wdt:P31 wd:Q4830453 . } LIMIT 1";
      const res = await fetch(
        `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`,
        { headers: { Accept: "application/sparql-results+json", "User-Agent": "ValenceAtelier/1.0" } }
      );
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "wikidata",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Wikidata SPARQL verified" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Wikidata SPARQL endpoint." : `Wikidata returned HTTP ${res.status}`,
      });
    }

    if (providerId === "companies_house") {
      const key = process.env.COMPANIES_HOUSE_API_KEY?.trim();
      if (!key) return NextResponse.json({ ok: false, message: "COMPANIES_HOUSE_API_KEY not set in .env.local" });
      const auth = Buffer.from(`${key}:`).toString("base64");
      const res = await fetch(
        "https://api.company-information.service.gov.uk/search/companies?q=software&items_per_page=1",
        { headers: { Authorization: `Basic ${auth}` } }
      );
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "companies_house",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "UK Companies House verified" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to UK Companies House API." : `Companies House returned HTTP ${res.status}`,
      });
    }

    if (providerId === "google_cse") {
      const key = process.env.GOOGLE_CSE_API_KEY?.trim();
      const cx = process.env.GOOGLE_CSE_CX?.trim();
      if (!key || !cx) {
        return NextResponse.json({ ok: false, message: "GOOGLE_CSE_API_KEY and GOOGLE_CSE_CX are required." });
      }
      const res = await fetch(
        `https://www.googleapis.com/customsearch/v1?key=${encodeURIComponent(key)}&cx=${encodeURIComponent(cx)}&q=software+agency&num=1`
      );
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "google_cse",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Google CSE verified" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Google Custom Search JSON API." : `Google CSE returned HTTP ${res.status}`,
      });
    }

    if (providerId === "brave_search") {
      const key = process.env.BRAVE_SEARCH_API_KEY?.trim();
      if (!key) return NextResponse.json({ ok: false, message: "BRAVE_SEARCH_API_KEY not set in .env.local" });
      const res = await fetch("https://api.search.brave.com/res/v1/web/search?q=software&count=1", {
        headers: { "X-Subscription-Token": key, Accept: "application/json" },
      });
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "brave_search",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Brave Search verified" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Brave Search API." : `Brave returned HTTP ${res.status}`,
      });
    }

    if (providerId === "serper") {
      const key = process.env.SERPER_API_KEY?.trim();
      if (!key) return NextResponse.json({ ok: false, message: "SERPER_API_KEY not set in .env.local" });
      const res = await fetch("https://google.serper.dev/search", {
        method: "POST",
        headers: { "X-API-KEY": key, "Content-Type": "application/json" },
        body: JSON.stringify({ q: "software", num: 1 }),
      });
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "serper",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Serper API verified" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Serper Google Search API." : `Serper returned HTTP ${res.status}`,
      });
    }

    if (providerId === "pagespeed") {
      const key = process.env.PAGESPEED_API_KEY?.trim();
      const url = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
      url.searchParams.set("url", "https://example.com");
      url.searchParams.set("strategy", "mobile");
      if (key) url.searchParams.set("key", key);
      const res = await fetch(url.toString());
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "pagespeed",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "PageSpeed Insights test succeeded" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Google PageSpeed Insights v5." : `PageSpeed returned HTTP ${res.status}`,
      });
    }

    if (providerId === "gemini") {
      const key = process.env.GEMINI_API_KEY?.trim();
      if (!key) return NextResponse.json({ ok: false, message: "GEMINI_API_KEY not set in .env.local" });
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(key)}`
      );
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "gemini",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Gemini API key verified" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Google Gemini API." : `Gemini returned HTTP ${res.status}`,
      });
    }

    if (providerId === "resend") {
      const key = process.env.RESEND_API_KEY?.trim();
      if (!key) return NextResponse.json({ ok: false, message: "RESEND_API_KEY not set in .env.local" });
      const res = await fetch("https://api.resend.com/domains", {
        headers: { Authorization: `Bearer ${key}` },
      });
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "resend",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Resend API verified" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Resend API." : `Resend returned HTTP ${res.status}`,
      });
    }

    if (providerId === "brevo") {
      const key = process.env.BREVO_API_KEY?.trim();
      if (!key) return NextResponse.json({ ok: false, message: "BREVO_API_KEY not set in .env.local" });
      const res = await fetch("https://api.brevo.com/v3/account", {
        headers: { "api-key": key },
      });
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "brevo",
        operation: "health_check",
        status: res.ok ? "success" : "error",
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Brevo API verified" : `HTTP ${res.status}`,
      });
      return NextResponse.json({
        ok: res.ok,
        statusCode: res.status,
        latencyMs: latency,
        message: res.ok ? "Connected to Brevo API." : `Brevo returned HTTP ${res.status}`,
      });
    }

    return NextResponse.json({
      ok: false,
      message: "Live test is supported for Geoapify, TomTom, Wikidata, Companies House, Google CSE, Brave Search, Serper, PageSpeed, Gemini, Resend, and Brevo.",
    });
  } catch (err) {
    return NextResponse.json({
      ok: false,
      message: err instanceof Error ? err.message : "Network error during test",
    });
  }
}
