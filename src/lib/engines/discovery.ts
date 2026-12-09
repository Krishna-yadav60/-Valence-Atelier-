import { findIndustryById, findMarketByCodeOrName } from "@/lib/constants/markets";
import type { DbClient } from "@/lib/db/client";
import { logApiCall } from "@/lib/integrations/registry";
import type { DiscoveryProviderId, OpportunityFilterId } from "@/lib/types";

export interface DiscoveryQuery {
  country: string;
  stateRegion?: string;
  city?: string;
  industry: string;
  category?: string;
  companyName?: string;
  companySize?: string;
  companyStage?: "All" | "Startup" | "Established";
  websiteFilter?: "all" | "no_website" | "has_website";
  opportunityFilter?: OpportunityFilterId;
  provider?: DiscoveryProviderId | "auto";
  limit?: number;
}

export interface DiscoveredCandidate {
  businessName: string;
  normalizedKey: string;
  industry: string;
  category: string;
  country: string;
  stateRegion: string;
  city: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  email: string;
  websiteUrl: string;
  websiteStatus: "has_website" | "no_website" | "unknown";
  companySize: string;
  companyStage: string;
  sourceProvider: DiscoveryProviderId;
  sourceExternalId: string;
  rawMetadata: Record<string, unknown>;
}

export interface DiscoveryResult {
  candidates: DiscoveredCandidate[];
  providersAttempted: string[];
  providersSucceeded: string[];
  failedRequests: number;
  warnings: string[];
  configuredProviders: DiscoveryProviderId[];
}

export function buildNormalizedKey(name: string, city: string, country: string): string {
  const clean = (val: string) =>
    val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  return `${clean(name)}__${clean(city || "global")}__${clean(country || "intl")}`;
}

export function getConfiguredDiscoveryProviders(): DiscoveryProviderId[] {
  const list: DiscoveryProviderId[] = [];
  if (process.env.GEOAPIFY_API_KEY?.trim()) list.push("geoapify");
  if (process.env.TOMTOM_API_KEY?.trim()) list.push("tomtom");
  if (process.env.COMPANIES_HOUSE_API_KEY?.trim()) list.push("companies_house");
  if (process.env.GOOGLE_CSE_API_KEY?.trim() && process.env.GOOGLE_CSE_CX?.trim()) {
    list.push("google_cse");
  }
  if (process.env.BRAVE_SEARCH_API_KEY?.trim()) list.push("brave_search");
  if (process.env.SERPER_API_KEY?.trim()) list.push("serper");
  if (process.env.GOOGLE_PLACES_API_KEY?.trim()) list.push("google_places");
  if (process.env.FOURSQUARE_API_KEY?.trim()) list.push("foursquare");
  if (
    process.env.OVERPASS_ENDPOINT?.trim() ||
    process.env.OVERPASS_ALLOW_PUBLIC_EVAL === "true"
  ) {
    list.push("overpass");
  }
  return list;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 10000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function geocodeWithGeoapify(
  city: string,
  stateRegion: string,
  countryName: string,
  apiKey: string
): Promise<{ lat: number; lon: number } | null> {
  const query = [city, stateRegion, countryName].filter(Boolean).join(", ");
  const url = new URL("https://api.geoapify.com/v1/geocode/search");
  url.searchParams.set("text", query);
  url.searchParams.set("limit", "1");
  url.searchParams.set("apiKey", apiKey);

  const res = await fetchWithTimeout(url.toString(), {}, 8000);
  if (!res.ok) return null;
  const data = (await res.json()) as {
    features?: Array<{ properties?: { lat?: number; lon?: number } }>;
  };
  const props = data.features?.[0]?.properties;
  if (typeof props?.lat === "number" && typeof props?.lon === "number") {
    return { lat: props.lat, lon: props.lon };
  }
  return null;
}

async function searchGeoapify(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const apiKey = process.env.GEOAPIFY_API_KEY?.trim();
  if (!apiKey) throw new Error("GEOAPIFY_API_KEY is not configured.");

  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const targetCity = query.city?.trim() || market.cityHub;
  const limit = Math.min(Math.max(query.limit || 20, 1), 40);

  const started = Date.now();
  const coords =
    (await geocodeWithGeoapify(targetCity, query.stateRegion || "", market.name, apiKey)) ||
    market.defaultCoordinates;

  const url = new URL("https://api.geoapify.com/v2/places");
  const categories = query.category?.trim()
    ? query.category.trim()
    : industry.geoapifyCategories.join(",");
  url.searchParams.set("categories", categories);
  url.searchParams.set("filter", `circle:${coords.lon},${coords.lat},15000`);
  url.searchParams.set("bias", `proximity:${coords.lon},${coords.lat}`);
  if (query.companyName?.trim()) {
    url.searchParams.set("name", query.companyName.trim());
  }
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("apiKey", apiKey);

  const res = await fetchWithTimeout(url.toString(), {}, 12000);
  const latency = Date.now() - started;

  if (!res.ok) {
    const text = await res.text();
    await logApiCall(db, {
      provider: "geoapify",
      operation: "places_search",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Geoapify HTTP ${res.status}: ${text.slice(0, 200)}`,
    });
    throw new Error(`Geoapify Places returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    features?: Array<{ properties?: Record<string, unknown> }>;
  };

  await logApiCall(db, {
    provider: "geoapify",
    operation: "places_search",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.features?.length ?? 0} places for ${targetCity}, ${market.name}`,
  });

  const results: DiscoveredCandidate[] = [];
  for (const feature of data.features || []) {
    const p = feature.properties || {};
    const name = String(p.name || p.address_line1 || "").trim();
    if (!name) continue;
    const website = String(p.website || "").trim();
    const contactObj = (p.contact as Record<string, unknown> | undefined) || {};
    const phone = String(contactObj.phone || p.phone || "").trim();
    const email = String(contactObj.email || "").trim();
    const cityVal = String(p.city || p.town || p.village || targetCity).trim();
    const stateVal = String(p.state || query.stateRegion || "").trim();
    const address = String(p.formatted || p.address_line2 || "").trim();

    results.push({
      businessName: name,
      normalizedKey: buildNormalizedKey(name, cityVal, market.name),
      industry: industry.label,
      category: Array.isArray(p.categories) ? String(p.categories[0] || "") : categories,
      country: market.name,
      stateRegion: stateVal,
      city: cityVal,
      address,
      latitude: typeof p.lat === "number" ? p.lat : null,
      longitude: typeof p.lon === "number" ? p.lon : null,
      phone,
      email,
      websiteUrl: website,
      websiteStatus: website ? "has_website" : "no_website",
      companySize: query.companySize || "Small / Local",
      companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
      sourceProvider: "geoapify",
      sourceExternalId: String(p.place_id || ""),
      rawMetadata: p,
    });
  }

  return results;
}

async function searchTomTom(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const apiKey = process.env.TOMTOM_API_KEY?.trim();
  if (!apiKey) throw new Error("TOMTOM_API_KEY is not configured.");

  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const targetCity = query.city?.trim() || market.cityHub;
  const searchTerm = encodeURIComponent(
    [query.companyName?.trim(), query.category?.trim() || industry.tomtomQuery, targetCity, query.stateRegion, market.name]
      .filter(Boolean)
      .join(" ")
  );
  const limit = Math.min(Math.max(query.limit || 20, 1), 40);

  const url = new URL(`https://api.tomtom.com/search/2/search/${searchTerm}.json`);
  url.searchParams.set("key", apiKey);
  url.searchParams.set("limit", String(limit));
  if (market.code !== "INTL") {
    url.searchParams.set("countrySet", market.code);
  }

  const started = Date.now();
  const res = await fetchWithTimeout(url.toString(), {}, 12000);
  const latency = Date.now() - started;

  if (!res.ok) {
    const text = await res.text();
    await logApiCall(db, {
      provider: "tomtom",
      operation: "search_poi",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `TomTom HTTP ${res.status}: ${text.slice(0, 200)}`,
    });
    throw new Error(`TomTom Search returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    results?: Array<{
      id?: string;
      poi?: { name?: string; phone?: string; url?: string; categories?: string[] };
      address?: {
        municipality?: string;
        countrySubdivision?: string;
        country?: string;
        freeformAddress?: string;
      };
      position?: { lat?: number; lon?: number };
    }>;
  };

  await logApiCall(db, {
    provider: "tomtom",
    operation: "search_poi",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.results?.length ?? 0} POIs for ${targetCity}, ${market.name}`,
  });

  const results: DiscoveredCandidate[] = [];
  for (const item of data.results || []) {
    const name = item.poi?.name?.trim();
    if (!name) continue;
    const rawSite = item.poi?.url?.trim() || "";
    const website = rawSite && !/^https?:\/\//i.test(rawSite) ? `https://${rawSite}` : rawSite;
    const cityVal = item.address?.municipality?.trim() || targetCity;

    results.push({
      businessName: name,
      normalizedKey: buildNormalizedKey(name, cityVal, market.name),
      industry: industry.label,
      category: item.poi?.categories?.[0] || industry.tomtomQuery,
      country: item.address?.country?.trim() || market.name,
      stateRegion: item.address?.countrySubdivision?.trim() || query.stateRegion || "",
      city: cityVal,
      address: item.address?.freeformAddress?.trim() || "",
      latitude: typeof item.position?.lat === "number" ? item.position.lat : null,
      longitude: typeof item.position?.lon === "number" ? item.position.lon : null,
      phone: item.poi?.phone?.trim() || "",
      email: "",
      websiteUrl: website,
      websiteStatus: website ? "has_website" : "no_website",
      companySize: query.companySize || "Small / Local",
      companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
      sourceProvider: "tomtom",
      sourceExternalId: item.id || "",
      rawMetadata: item as unknown as Record<string, unknown>,
    });
  }
  return results;
}

async function searchCompaniesHouse(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const apiKey = process.env.COMPANIES_HOUSE_API_KEY?.trim();
  if (!apiKey) throw new Error("COMPANIES_HOUSE_API_KEY is not configured.");

  const industry = findIndustryById(query.industry);
  const qTerm = [query.companyName?.trim(), query.category?.trim() || industry.tomtomQuery, query.city?.trim()]
    .filter(Boolean)
    .join(" ");
  const limit = Math.min(Math.max(query.limit || 15, 1), 30);

  const url = new URL("https://api.company-information.service.gov.uk/search/companies");
  url.searchParams.set("q", qTerm || "digital");
  url.searchParams.set("items_per_page", String(limit));

  const started = Date.now();
  const authHeader = Buffer.from(`${apiKey}:`).toString("base64");
  const res = await fetchWithTimeout(
    url.toString(),
    { headers: { Authorization: `Basic ${authHeader}` } },
    12000
  );
  const latency = Date.now() - started;

  if (!res.ok) {
    await logApiCall(db, {
      provider: "companies_house",
      operation: "search_companies",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Companies House HTTP ${res.status}`,
    });
    throw new Error(`Companies House returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    items?: Array<{
      company_number?: string;
      title?: string;
      company_status?: string;
      address_snippet?: string;
      address?: { locality?: string; region?: string };
      date_of_creation?: string;
    }>;
  };

  await logApiCall(db, {
    provider: "companies_house",
    operation: "search_companies",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.items?.length ?? 0} UK companies`,
  });

  return (data.items || [])
    .filter((i) => i.title && i.company_status !== "dissolved")
    .map((item) => {
      const name = item.title!.trim();
      const cityVal = item.address?.locality || query.city || "London";
      const createdYear = Number((item.date_of_creation || "").slice(0, 4));
      const isRecent = createdYear >= new Date().getUTCFullYear() - 4;

      return {
        businessName: name,
        normalizedKey: buildNormalizedKey(name, cityVal, "United Kingdom"),
        industry: industry.label,
        category: "UK Registered Company",
        country: "United Kingdom",
        stateRegion: item.address?.region || "",
        city: cityVal,
        address: item.address_snippet || "",
        latitude: null,
        longitude: null,
        phone: "",
        email: "",
        websiteUrl: "",
        websiteStatus: "unknown" as const,
        companySize: query.companySize || "Small / Local",
        companyStage: isRecent ? "Startup" : "Established",
        sourceProvider: "companies_house",
        sourceExternalId: item.company_number || "",
        rawMetadata: item as unknown as Record<string, unknown>,
      };
    });
}

async function searchGoogleCse(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const apiKey = process.env.GOOGLE_CSE_API_KEY?.trim();
  const cx = process.env.GOOGLE_CSE_CX?.trim();
  if (!apiKey || !cx) throw new Error("GOOGLE_CSE_API_KEY and GOOGLE_CSE_CX are required.");

  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const targetCity = query.city?.trim() || market.cityHub;
  const searchQuery = [
    query.companyName?.trim(),
    query.category?.trim() || industry.tomtomQuery,
    query.companyStage === "Startup" ? "startup" : "",
    targetCity,
    market.name,
  ]
    .filter(Boolean)
    .join(" ");

  const url = new URL("https://www.googleapis.com/customsearch/v1");
  url.searchParams.set("key", apiKey);
  url.searchParams.set("cx", cx);
  url.searchParams.set("q", searchQuery);
  url.searchParams.set("num", String(Math.min(query.limit || 10, 10)));

  const started = Date.now();
  const res = await fetchWithTimeout(url.toString(), {}, 12000);
  const latency = Date.now() - started;

  if (!res.ok) {
    await logApiCall(db, {
      provider: "google_cse",
      operation: "customsearch",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Google CSE HTTP ${res.status}`,
    });
    throw new Error(`Google CSE returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    items?: Array<{ title?: string; link?: string; displayLink?: string; snippet?: string }>;
  };

  await logApiCall(db, {
    provider: "google_cse",
    operation: "customsearch",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.items?.length ?? 0} web results`,
  });

  return (data.items || [])
    .filter((i) => i.title && i.link)
    .map((item) => {
      const cleanName = item.title!.split("|")[0].split(" - ")[0].trim().slice(0, 90);
      const rootDomain = (() => {
        try {
          const u = new URL(item.link!);
          return `${u.protocol}//${u.hostname}`;
        } catch {
          return item.link!;
        }
      })();
      return {
        businessName: cleanName,
        normalizedKey: buildNormalizedKey(cleanName, targetCity, market.name),
        industry: industry.label,
        category: query.category?.trim() || industry.label,
        country: market.name,
        stateRegion: query.stateRegion || "",
        city: targetCity,
        address: "",
        latitude: null,
        longitude: null,
        phone: "",
        email: "",
        websiteUrl: rootDomain,
        websiteStatus: "has_website" as const,
        companySize: query.companySize || "Growth / Mid-Market",
        companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
        sourceProvider: "google_cse",
        sourceExternalId: item.displayLink || rootDomain,
        rawMetadata: { snippet: item.snippet, fullUrl: item.link },
      };
    });
}

async function searchBrave(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const apiKey = process.env.BRAVE_SEARCH_API_KEY?.trim();
  if (!apiKey) throw new Error("BRAVE_SEARCH_API_KEY is not configured.");

  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const targetCity = query.city?.trim() || market.cityHub;
  const qText = [
    query.companyName?.trim(),
    query.category?.trim() || industry.tomtomQuery,
    query.companyStage === "Startup" ? "startup" : "",
    targetCity,
    market.name,
  ]
    .filter(Boolean)
    .join(" ");

  const url = new URL("https://api.search.brave.com/res/v1/web/search");
  url.searchParams.set("q", qText);
  url.searchParams.set("count", String(Math.min(query.limit || 15, 20)));

  const started = Date.now();
  const res = await fetchWithTimeout(
    url.toString(),
    { headers: { "X-Subscription-Token": apiKey, Accept: "application/json" } },
    12000
  );
  const latency = Date.now() - started;

  if (!res.ok) {
    await logApiCall(db, {
      provider: "brave_search",
      operation: "web_search",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Brave Search HTTP ${res.status}`,
    });
    throw new Error(`Brave Search returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    web?: { results?: Array<{ title?: string; url?: string; description?: string }> };
  };

  await logApiCall(db, {
    provider: "brave_search",
    operation: "web_search",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.web?.results?.length ?? 0} results`,
  });

  return (data.web?.results || [])
    .filter((r) => r.title && r.url)
    .map((r) => {
      const cleanName = r.title!.split("|")[0].split(" - ")[0].trim().slice(0, 90);
      const rootDomain = (() => {
        try {
          const u = new URL(r.url!);
          return `${u.protocol}//${u.hostname}`;
        } catch {
          return r.url!;
        }
      })();
      return {
        businessName: cleanName,
        normalizedKey: buildNormalizedKey(cleanName, targetCity, market.name),
        industry: industry.label,
        category: query.category?.trim() || industry.label,
        country: market.name,
        stateRegion: query.stateRegion || "",
        city: targetCity,
        address: "",
        latitude: null,
        longitude: null,
        phone: "",
        email: "",
        websiteUrl: rootDomain,
        websiteStatus: "has_website" as const,
        companySize: query.companySize || "Growth / Mid-Market",
        companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
        sourceProvider: "brave_search",
        sourceExternalId: rootDomain,
        rawMetadata: { description: r.description, fullUrl: r.url },
      };
    });
}

async function searchSerper(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const apiKey = process.env.SERPER_API_KEY?.trim();
  if (!apiKey) throw new Error("SERPER_API_KEY is not configured.");

  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const targetCity = query.city?.trim() || market.cityHub;
  const qText = [
    query.companyName?.trim(),
    query.category?.trim() || industry.tomtomQuery,
    query.companyStage === "Startup" ? "startup" : "",
    targetCity,
    market.name,
  ]
    .filter(Boolean)
    .join(" ");

  const started = Date.now();
  const res = await fetchWithTimeout(
    "https://google.serper.dev/search",
    {
      method: "POST",
      headers: { "X-API-KEY": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ q: qText, num: Math.min(query.limit || 15, 20) }),
    },
    12000
  );
  const latency = Date.now() - started;

  if (!res.ok) {
    await logApiCall(db, {
      provider: "serper",
      operation: "google_search",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Serper HTTP ${res.status}`,
    });
    throw new Error(`Serper returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    organic?: Array<{ title?: string; link?: string; snippet?: string }>;
  };

  await logApiCall(db, {
    provider: "serper",
    operation: "google_search",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.organic?.length ?? 0} results`,
  });

  return (data.organic || [])
    .filter((r) => r.title && r.link)
    .map((r) => {
      const cleanName = r.title!.split("|")[0].split(" - ")[0].trim().slice(0, 90);
      const rootDomain = (() => {
        try {
          const u = new URL(r.link!);
          return `${u.protocol}//${u.hostname}`;
        } catch {
          return r.link!;
        }
      })();
      return {
        businessName: cleanName,
        normalizedKey: buildNormalizedKey(cleanName, targetCity, market.name),
        industry: industry.label,
        category: query.category?.trim() || industry.label,
        country: market.name,
        stateRegion: query.stateRegion || "",
        city: targetCity,
        address: "",
        latitude: null,
        longitude: null,
        phone: "",
        email: "",
        websiteUrl: rootDomain,
        websiteStatus: "has_website" as const,
        companySize: query.companySize || "Growth / Mid-Market",
        companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
        sourceProvider: "serper",
        sourceExternalId: rootDomain,
        rawMetadata: { snippet: r.snippet, fullUrl: r.link },
      };
    });
}

async function searchWikidata(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const targetCity = query.city?.trim() || market.cityHub;
  const limit = Math.min(Math.max(query.limit || 15, 1), 25);

  // Country QIDs for core international markets
  const countryQidMap: Record<string, string> = {
    US: "wd:Q30",
    GB: "wd:Q145",
    CA: "wd:Q16",
    AU: "wd:Q408",
    DE: "wd:Q183",
    FR: "wd:Q142",
    AE: "wd:Q878",
    SG: "wd:Q334",
    NL: "wd:Q55",
  };
  const countryClause = countryQidMap[market.code]
    ? `?company wdt:P17 ${countryQidMap[market.code]}.`
    : "";
  const cityFilter = targetCity
    ? `FILTER(CONTAINS(LCASE(STR(?hqLabel)), "${targetCity.toLowerCase().replace(/"/g, "")}"))`
    : "";

  const sparql = `
SELECT DISTINCT ?company ?companyLabel ?website ?hqLabel WHERE {
  ?company wdt:P31/wdt:P279* wd:Q4830453 .
  ${countryClause}
  OPTIONAL { ?company wdt:P856 ?website . }
  OPTIONAL { ?company wdt:P159 ?hq . ?hq rdfs:label ?hqLabel . FILTER(LANG(?hqLabel) = "en") }
  ${cityFilter}
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
LIMIT ${limit}`;

  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(
    sparql
  )}`;
  const started = Date.now();
  const res = await fetchWithTimeout(
    url,
    {
      headers: {
        Accept: "application/sparql-results+json",
        "User-Agent": "ValenceAtelier-Discovery/1.0",
      },
    },
    14000
  );
  const latency = Date.now() - started;

  if (!res.ok) {
    await logApiCall(db, {
      provider: "wikidata",
      operation: "sparql_query",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Wikidata HTTP ${res.status}`,
    });
    throw new Error(`Wikidata SPARQL returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    results?: {
      bindings?: Array<{
        company?: { value?: string };
        companyLabel?: { value?: string };
        website?: { value?: string };
        hqLabel?: { value?: string };
      }>;
    };
  };

  const bindings = data.results?.bindings || [];
  await logApiCall(db, {
    provider: "wikidata",
    operation: "sparql_query",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${bindings.length} Wikidata organizations`,
  });

  return bindings
    .filter((b) => b.companyLabel?.value && !/^Q\d+$/.test(b.companyLabel.value))
    .map((b) => {
      const name = b.companyLabel!.value!.trim();
      const website = b.website?.value?.trim() || "";
      const cityVal = b.hqLabel?.value?.trim() || targetCity;
      return {
        businessName: name,
        normalizedKey: buildNormalizedKey(name, cityVal, market.name),
        industry: industry.label,
        category: "Public Enterprise / Directory",
        country: market.name,
        stateRegion: query.stateRegion || "",
        city: cityVal,
        address: "",
        latitude: null,
        longitude: null,
        phone: "",
        email: "",
        websiteUrl: website,
        websiteStatus: website ? "has_website" : "no_website",
        companySize: "Growth / Mid-Market",
        companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
        sourceProvider: "wikidata",
        sourceExternalId: b.company?.value || name,
        rawMetadata: b as unknown as Record<string, unknown>,
      };
    });
}

async function searchGooglePlaces(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!apiKey) throw new Error("GOOGLE_PLACES_API_KEY is not configured.");

  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const targetCity = query.city?.trim() || market.cityHub;
  const maxResultCount = Math.min(Math.max(query.limit || 20, 1), 20);

  const started = Date.now();
  const res = await fetchWithTimeout(
    "https://places.googleapis.com/v1/places:searchText",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask":
          "places.id,places.displayName,places.formattedAddress,places.location,places.websiteUri,places.nationalPhoneNumber,places.primaryTypeDisplayName",
      },
      body: JSON.stringify({
        textQuery: `${query.companyName?.trim() || query.category?.trim() || industry.tomtomQuery} in ${targetCity}, ${market.name}`,
        maxResultCount,
      }),
    },
    12000
  );
  const latency = Date.now() - started;

  if (!res.ok) {
    const text = await res.text();
    await logApiCall(db, {
      provider: "google_places",
      operation: "searchText",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Google Places HTTP ${res.status}: ${text.slice(0, 200)}`,
    });
    throw new Error(`Google Places returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    places?: Array<{
      id?: string;
      displayName?: { text?: string };
      formattedAddress?: string;
      location?: { latitude?: number; longitude?: number };
      websiteUri?: string;
      nationalPhoneNumber?: string;
      primaryTypeDisplayName?: { text?: string };
    }>;
  };

  await logApiCall(db, {
    provider: "google_places",
    operation: "searchText",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.places?.length ?? 0} places`,
  });

  return (data.places || [])
    .filter((p) => p.displayName?.text)
    .map((p) => {
      const name = p.displayName!.text!.trim();
      const website = p.websiteUri?.trim() || "";
      return {
        businessName: name,
        normalizedKey: buildNormalizedKey(name, targetCity, market.name),
        industry: industry.label,
        category: p.primaryTypeDisplayName?.text || industry.label,
        country: market.name,
        stateRegion: query.stateRegion || "",
        city: targetCity,
        address: p.formattedAddress || "",
        latitude: p.location?.latitude ?? null,
        longitude: p.location?.longitude ?? null,
        phone: p.nationalPhoneNumber || "",
        email: "",
        websiteUrl: website,
        websiteStatus: website ? "has_website" : "no_website",
        companySize: query.companySize || "Small / Local",
        companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
        sourceProvider: "google_places",
        sourceExternalId: p.id || "",
        rawMetadata: p as unknown as Record<string, unknown>,
      };
    });
}

async function searchFoursquare(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const apiKey = process.env.FOURSQUARE_API_KEY?.trim();
  if (!apiKey) throw new Error("FOURSQUARE_API_KEY is not configured.");

  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const targetCity = query.city?.trim() || market.cityHub;
  const limit = Math.min(Math.max(query.limit || 15, 1), 30);

  const url = new URL("https://places-api.foursquare.com/places/search");
  url.searchParams.set("query", query.companyName?.trim() || query.category?.trim() || industry.foursquareQuery);
  url.searchParams.set("near", `${targetCity}, ${market.name}`);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("fields", "fsq_place_id,name,location,website,tel,categories,latitude,longitude");

  const started = Date.now();
  const res = await fetchWithTimeout(
    url.toString(),
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
        "X-Places-Api-Version": "2025-06-17",
      },
    },
    12000
  );
  const latency = Date.now() - started;

  if (!res.ok) {
    const text = await res.text();
    await logApiCall(db, {
      provider: "foursquare",
      operation: "places_search",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Foursquare HTTP ${res.status}: ${text.slice(0, 200)}`,
    });
    throw new Error(`Foursquare Places returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    results?: Array<{
      fsq_place_id?: string;
      name?: string;
      website?: string;
      tel?: string;
      latitude?: number;
      longitude?: number;
      location?: { formatted_address?: string; locality?: string; country?: string };
      categories?: Array<{ name?: string }>;
    }>;
  };

  await logApiCall(db, {
    provider: "foursquare",
    operation: "places_search",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.results?.length ?? 0} places`,
  });

  return (data.results || [])
    .filter((r) => r.name)
    .map((r) => {
      const name = r.name!.trim();
      const website = r.website?.trim() || "";
      const cityVal = r.location?.locality || targetCity;
      return {
        businessName: name,
        normalizedKey: buildNormalizedKey(name, cityVal, market.name),
        industry: industry.label,
        category: r.categories?.[0]?.name || industry.label,
        country: market.name,
        stateRegion: query.stateRegion || "",
        city: cityVal,
        address: r.location?.formatted_address || "",
        latitude: r.latitude ?? null,
        longitude: r.longitude ?? null,
        phone: r.tel || "",
        email: "",
        websiteUrl: website,
        websiteStatus: website ? "has_website" : "no_website",
        companySize: query.companySize || "Small / Local",
        companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
        sourceProvider: "foursquare",
        sourceExternalId: r.fsq_place_id || "",
        rawMetadata: r as unknown as Record<string, unknown>,
      };
    });
}

async function searchOverpass(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveredCandidate[]> {
  const customEndpoint = process.env.OVERPASS_ENDPOINT?.trim();
  const allowPublicEval = process.env.OVERPASS_ALLOW_PUBLIC_EVAL === "true";

  if (!customEndpoint && !allowPublicEval) {
    throw new Error(
      "Overpass public server restricts commercial use. Configure OVERPASS_ENDPOINT for self-hosted Overpass or set OVERPASS_ALLOW_PUBLIC_EVAL=true for local non-commercial evaluation."
    );
  }

  const endpoint = customEndpoint || "https://overpass-api.de/api/interpreter";
  const market = findMarketByCodeOrName(query.country);
  const industry = findIndustryById(query.industry);
  const [tagKey, tagVal] = industry.overpassTag;
  const coords = market.defaultCoordinates;
  const limit = Math.min(Math.max(query.limit || 20, 1), 30);

  const ql = `[out:json][timeout:15];(node["${tagKey}"="${tagVal}"]["name"](around:8000,${coords.lat},${coords.lon}););out body ${limit};`;

  const started = Date.now();
  const res = await fetchWithTimeout(
    endpoint,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent": "ValenceAtelier-LeadIntelligence/1.0",
      },
      body: `data=${encodeURIComponent(ql)}`,
    },
    16000
  );
  const latency = Date.now() - started;

  if (!res.ok) {
    await logApiCall(db, {
      provider: "overpass",
      operation: "interpreter",
      status: "error",
      statusCode: res.status,
      latencyMs: latency,
      message: `Overpass HTTP ${res.status}`,
    });
    throw new Error(`Overpass returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    elements?: Array<{
      id: number;
      lat?: number;
      lon?: number;
      tags?: Record<string, string>;
    }>;
  };

  await logApiCall(db, {
    provider: "overpass",
    operation: "interpreter",
    status: "success",
    statusCode: res.status,
    latencyMs: latency,
    message: `Returned ${data.elements?.length ?? 0} OSM elements`,
  });

  return (data.elements || [])
    .filter((el) => el.tags?.name)
    .map((el) => {
      const t = el.tags || {};
      const name = t.name.trim();
      const website = (t.website || t["contact:website"] || "").trim();
      const cityVal = t["addr:city"] || query.city || market.cityHub;
      const address = [t["addr:housenumber"], t["addr:street"], cityVal]
        .filter(Boolean)
        .join(" ");
      return {
        businessName: name,
        normalizedKey: buildNormalizedKey(name, cityVal, market.name),
        industry: industry.label,
        category: `${tagKey}:${tagVal}`,
        country: market.name,
        stateRegion: t["addr:state"] || query.stateRegion || "",
        city: cityVal,
        address,
        latitude: el.lat ?? null,
        longitude: el.lon ?? null,
        phone: (t.phone || t["contact:phone"] || "").trim(),
        email: (t.email || t["contact:email"] || "").trim(),
        websiteUrl: website,
        websiteStatus: website ? "has_website" : "no_website",
        companySize: query.companySize || "Small / Local",
        companyStage: query.companyStage === "Startup" ? "Startup" : "Established",
        sourceProvider: "overpass",
        sourceExternalId: String(el.id),
        rawMetadata: t,
      };
    });
}

export async function discoverBusinesses(
  db: DbClient,
  query: DiscoveryQuery
): Promise<DiscoveryResult> {
  const configured = getConfiguredDiscoveryProviders();
  const warnings: string[] = [];
  const providersAttempted: string[] = [];
  const providersSucceeded: string[] = [];
  let failedRequests = 0;

  const explicitProvider = query.provider && query.provider !== "auto" ? query.provider : null;

  if (!explicitProvider && configured.length === 0) {
    warnings.push(
      "No keyed business discovery API is configured yet. Add GEOAPIFY_API_KEY (free 3,000 credits/day) or TOMTOM_API_KEY in .env.local—or select 'Wikidata Business Directory (Free, No Key)' or use LinkedIn CSV Import."
    );
    return {
      candidates: [],
      providersAttempted,
      providersSucceeded,
      failedRequests,
      warnings,
      configuredProviders: configured,
    };
  }

  const targetProviders: DiscoveryProviderId[] = explicitProvider
    ? [explicitProvider]
    : configured;

  const dedupedMap = new Map<string, DiscoveredCandidate>();

  for (const provider of targetProviders) {
    providersAttempted.push(provider);
    try {
      let batch: DiscoveredCandidate[] = [];
      if (provider === "geoapify") batch = await searchGeoapify(db, query);
      else if (provider === "tomtom") batch = await searchTomTom(db, query);
      else if (provider === "companies_house") batch = await searchCompaniesHouse(db, query);
      else if (provider === "google_cse") batch = await searchGoogleCse(db, query);
      else if (provider === "brave_search") batch = await searchBrave(db, query);
      else if (provider === "serper") batch = await searchSerper(db, query);
      else if (provider === "wikidata") batch = await searchWikidata(db, query);
      else if (provider === "google_places") batch = await searchGooglePlaces(db, query);
      else if (provider === "foursquare") batch = await searchFoursquare(db, query);
      else if (provider === "overpass") batch = await searchOverpass(db, query);

      providersSucceeded.push(provider);

      for (const item of batch) {
        if (query.websiteFilter === "no_website" && item.websiteStatus !== "no_website") {
          continue;
        }
        if (query.websiteFilter === "has_website" && item.websiteStatus !== "has_website") {
          continue;
        }
        if (
          query.companyName?.trim() &&
          !item.businessName.toLowerCase().includes(query.companyName.trim().toLowerCase())
        ) {
          // Allow partial web/directory results when provider didn't filter strictly unless exact name filter desired
        }
        if (!dedupedMap.has(item.normalizedKey)) {
          dedupedMap.set(item.normalizedKey, item);
        }
      }
    } catch (err) {
      failedRequests += 1;
      warnings.push(
        `${provider}: ${err instanceof Error ? err.message : "Provider request failed"}`
      );
    }
  }

  return {
    candidates: Array.from(dedupedMap.values()),
    providersAttempted,
    providersSucceeded,
    failedRequests,
    warnings,
    configuredProviders: configured,
  };
}
