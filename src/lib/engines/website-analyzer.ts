import * as cheerio from "cheerio";
import type { DbClient } from "@/lib/db/client";
import { logApiCall } from "@/lib/integrations/registry";
import { normalizeAndValidatePublicUrl } from "@/lib/security/url-guard";
import type { OpportunityFilterId } from "@/lib/types";

export interface WebsiteAnalysisReport {
  url: string;
  reachable: boolean;
  statusCode: number | null;
  finalUrl: string;
  httpsEnabled: boolean;
  responseTimeMs: number | null;
  pageTitle: string;
  metaDescription: string;
  hasViewport: boolean;
  hasH1: boolean;
  langAttr: string;
  missingAltCount: number;
  brokenLinksCount: number;
  brokenLinks: string[];
  outdatedIndicators: string[];
  hasEcommerce: boolean;
  hasBooking: boolean;
  hasMobileAppLink: boolean;
  hasLeadForm: boolean;
  detectedOpportunities: OpportunityFilterId[];
  psiPerformance: number | null;
  psiSeo: number | null;
  psiAccessibility: number | null;
  psiBestPractices: number | null;
  lcpMs: number | null;
  clsScore: number | null;
  improvements: string[];
  analyzedAt: string;
}

async function runPageSpeedAudit(
  db: DbClient,
  targetUrl: string
): Promise<{
  performance: number | null;
  seo: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  lcpMs: number | null;
  clsScore: number | null;
}> {
  const apiKey = process.env.PAGESPEED_API_KEY?.trim();
  const endpoint = new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");
  endpoint.searchParams.set("url", targetUrl);
  endpoint.searchParams.set("strategy", "mobile");
  endpoint.searchParams.append("category", "performance");
  endpoint.searchParams.append("category", "seo");
  endpoint.searchParams.append("category", "accessibility");
  endpoint.searchParams.append("category", "best-practices");
  if (apiKey) endpoint.searchParams.set("key", apiKey);

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);

  try {
    const res = await fetch(endpoint.toString(), { signal: controller.signal });
    const latency = Date.now() - started;

    if (!res.ok) {
      await logApiCall(db, {
        provider: "pagespeed",
        operation: "runPagespeed",
        status: "error",
        statusCode: res.status,
        latencyMs: latency,
        message: `PSI HTTP ${res.status} for ${targetUrl}`,
      });
      return {
        performance: null,
        seo: null,
        accessibility: null,
        bestPractices: null,
        lcpMs: null,
        clsScore: null,
      };
    }

    const data = (await res.json()) as {
      lighthouseResult?: {
        categories?: Record<string, { score?: number | null }>;
        audits?: Record<string, { numericValue?: number }>;
      };
    };

    await logApiCall(db, {
      provider: "pagespeed",
      operation: "runPagespeed",
      status: "success",
      statusCode: res.status,
      latencyMs: latency,
      message: `Audited ${targetUrl}`,
    });

    const cats = data.lighthouseResult?.categories || {};
    const audits = data.lighthouseResult?.audits || {};
    const toPct = (v?: number | null) =>
      typeof v === "number" ? Math.round(v * 100) : null;

    return {
      performance: toPct(cats.performance?.score),
      seo: toPct(cats.seo?.score),
      accessibility: toPct(cats.accessibility?.score),
      bestPractices: toPct(cats["best-practices"]?.score),
      lcpMs:
        typeof audits["largest-contentful-paint"]?.numericValue === "number"
          ? Math.round(audits["largest-contentful-paint"].numericValue)
          : null,
      clsScore:
        typeof audits["cumulative-layout-shift"]?.numericValue === "number"
          ? Number(audits["cumulative-layout-shift"].numericValue.toFixed(3))
          : null,
    };
  } catch (err) {
    await logApiCall(db, {
      provider: "pagespeed",
      operation: "runPagespeed",
      status: "error",
      latencyMs: Date.now() - started,
      message: err instanceof Error ? err.message : "PSI timeout/error",
    });
    return {
      performance: null,
      seo: null,
      accessibility: null,
      bestPractices: null,
      lcpMs: null,
      clsScore: null,
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function analyzeWebsite(
  db: DbClient,
  rawUrl: string,
  options: { includePageSpeed?: boolean } = {}
): Promise<WebsiteAnalysisReport> {
  const analyzedAt = new Date().toISOString();
  const validation = normalizeAndValidatePublicUrl(rawUrl);

  if (!validation.valid || !validation.url) {
    return {
      url: rawUrl,
      reachable: false,
      statusCode: null,
      finalUrl: "",
      httpsEnabled: false,
      responseTimeMs: null,
      pageTitle: "",
      metaDescription: "",
      hasViewport: false,
      hasH1: false,
      langAttr: "",
      missingAltCount: 0,
      brokenLinksCount: 0,
      brokenLinks: [],
      outdatedIndicators: [validation.reason || "Invalid URL"],
      hasEcommerce: false,
      hasBooking: false,
      hasMobileAppLink: false,
      hasLeadForm: false,
      detectedOpportunities: ["outdated_website"],
      psiPerformance: null,
      psiSeo: null,
      psiAccessibility: null,
      psiBestPractices: null,
      lcpMs: null,
      clsScore: null,
      improvements: ["Configure a valid, publicly reachable HTTPS domain."],
      analyzedAt,
    };
  }

  const targetUrl = validation.url;
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);

  let statusCode: number | null = null;
  let finalUrl = targetUrl;
  let html = "";
  let reachable = false;
  let responseTimeMs: number | null = null;

  try {
    const res = await fetch(targetUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; ValenceAtelier-AuditBot/1.0; +https://valenceatelier.com)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    responseTimeMs = Date.now() - started;
    statusCode = res.status;
    finalUrl = res.url || targetUrl;
    reachable = res.ok || res.status < 400;

    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("text/html") || contentType.includes("application/xhtml")) {
      const text = await res.text();
      html = text.slice(0, 350000);
    }
  } catch {
    responseTimeMs = Date.now() - started;
    reachable = false;
  } finally {
    clearTimeout(timer);
  }

  const httpsEnabled = finalUrl.startsWith("https://");
  const outdatedIndicators: string[] = [];
  const improvements: string[] = [];
  const brokenLinks: string[] = [];
  const detectedOpportunities = new Set<OpportunityFilterId>();

  let pageTitle = "";
  let metaDescription = "";
  let hasViewport = false;
  let hasH1 = false;
  let langAttr = "";
  let missingAltCount = 0;
  let hasEcommerce = false;
  let hasBooking = false;
  let hasMobileAppLink = false;
  let hasLeadForm = false;

  if (!reachable) {
    outdatedIndicators.push("Website unreachable or returned HTTP error");
    detectedOpportunities.add("outdated_website");
    improvements.push(
      "Restore reliable hosting, SSL certificates, and edge availability with a modern web architecture."
    );
  } else if (html) {
    const $ = cheerio.load(html);
    const lowerHtml = html.toLowerCase();
    const bodyText = $("body").text().toLowerCase();

    pageTitle = $("title").first().text().trim().slice(0, 160);
    metaDescription = (
      $('meta[name="description"]').attr("content") ||
      $('meta[property="og:description"]').attr("content") ||
      ""
    )
      .trim()
      .slice(0, 300);

    const viewportContent = $('meta[name="viewport"]').attr("content") || "";
    hasViewport = viewportContent.toLowerCase().includes("width=device-width");
    hasH1 = $("h1").length > 0;
    langAttr = ($("html").attr("lang") || "").trim();

    $("img").each((_, el) => {
      const alt = $(el).attr("alt");
      if (alt === undefined || alt.trim() === "") {
        missingAltCount += 1;
      }
    });

    // Functional digital capability scanning (observed directly from DOM/links)
    hasEcommerce =
      /add to cart|shopping cart|woocommerce|shopify|\/checkout|\/cart\b/.test(
        lowerHtml
      );
    hasBooking =
      /book now|book online|make a reservation|schedule appointment|order online|calendly|opentable|resy|mindbody/.test(
        bodyText + " " + lowerHtml
      );
    hasMobileAppLink =
      /apps\.apple\.com|play\.google\.com\/store\/apps/.test(lowerHtml);
    hasLeadForm =
      $("form input, form textarea, iframe[src*='typeform'], iframe[src*='hubspot'], iframe[src*='calendly']").length > 0;

    if (!httpsEnabled) {
      outdatedIndicators.push("No HTTPS / SSL redirect");
      detectedOpportunities.add("outdated_website");
      improvements.push("Enforce HTTPS encryption across all routes to protect visitors and search rankings.");
    }
    if (!hasViewport) {
      outdatedIndicators.push("Missing mobile viewport meta tag");
      detectedOpportunities.add("poor_mobile");
      improvements.push("Implement responsive mobile-first layouts for smartphone & tablet visitors.");
    }
    if (!pageTitle || !metaDescription || !hasH1) {
      detectedOpportunities.add("weak_seo");
    }
    if (!pageTitle) {
      outdatedIndicators.push("Missing <title> tag");
      improvements.push("Add descriptive, keyword-aligned page titles for international search visibility.");
    }
    if (!metaDescription) {
      outdatedIndicators.push("Missing meta description");
      improvements.push("Author conversion-oriented meta descriptions to improve search click-through rate.");
    }
    if (!hasH1) {
      outdatedIndicators.push("Missing primary <h1> heading");
      improvements.push("Structure page hierarchy with a clear semantic <h1> headline.");
    }
    if (!langAttr) {
      outdatedIndicators.push("Missing <html lang> accessibility attribute");
    }
    if (missingAltCount > 2) {
      outdatedIndicators.push(`${missingAltCount} images missing alt text`);
      improvements.push("Add descriptive alt attributes to images for WCAG accessibility and image SEO.");
    }
    if ($("font, center, marquee").length > 0 || $("table").length > 8) {
      outdatedIndicators.push("Legacy HTML markup / table-heavy layout detected");
      detectedOpportunities.add("outdated_website");
      improvements.push("Modernize legacy markup into a clean, accessible semantic layout.");
    }
    if (html.includes("http://") && httpsEnabled) {
      outdatedIndicators.push("Potential mixed-content http:// asset references");
    }
    if (responseTimeMs !== null && responseTimeMs > 1600) {
      outdatedIndicators.push(`Slow initial server response (${responseTimeMs}ms)`);
      detectedOpportunities.add("slow_website");
      improvements.push("Optimize server TTFB, caching, and bundle delivery to load under 1 second.");
    }
    if (!hasEcommerce) {
      detectedOpportunities.add("missing_ecommerce");
    }
    if (!hasBooking) {
      detectedOpportunities.add("missing_booking");
    }
    if (!hasLeadForm) {
      detectedOpportunities.add("needs_automation");
      improvements.push(
        "No interactive intake/lead capture form detected—automated booking or inquiry workflows can reduce drop-off."
      );
    }
    if (!hasMobileAppLink) {
      detectedOpportunities.add("needs_mobile_app");
    }

    // Check up to 6 unique outbound/internal links for broken status
    const candidateLinks = new Set<string>();
    $("a[href]").each((_, el) => {
      if (candidateLinks.size >= 6) return;
      const href = ($(el).attr("href") || "").trim();
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      try {
        const resolved = new URL(href, finalUrl).toString();
        const check = normalizeAndValidatePublicUrl(resolved);
        if (check.valid && check.url) candidateLinks.add(check.url);
      } catch {
        // ignore invalid href
      }
    });

    await Promise.all(
      Array.from(candidateLinks).map(async (linkUrl) => {
        const linkCtrl = new AbortController();
        const linkTimer = setTimeout(() => linkCtrl.abort(), 3500);
        try {
          let linkRes = await fetch(linkUrl, {
            method: "HEAD",
            redirect: "follow",
            signal: linkCtrl.signal,
          });
          if (linkRes.status === 405 || linkRes.status === 403) {
            linkRes = await fetch(linkUrl, {
              method: "GET",
              redirect: "follow",
              signal: linkCtrl.signal,
            });
          }
          if (linkRes.status >= 400 && linkRes.status !== 403 && linkRes.status !== 429) {
            brokenLinks.push(`${linkUrl} (HTTP ${linkRes.status})`);
          }
        } catch {
          // ignore secondary timeout
        } finally {
          clearTimeout(linkTimer);
        }
      })
    );

    if (brokenLinks.length > 0) {
      outdatedIndicators.push(`${brokenLinks.length} broken link(s) detected`);
      detectedOpportunities.add("outdated_website");
      improvements.push("Repair or redirect broken navigation links to prevent dead-end customer journeys.");
    }
  }

  let psi = {
    performance: null as number | null,
    seo: null as number | null,
    accessibility: null as number | null,
    bestPractices: null as number | null,
    lcpMs: null as number | null,
    clsScore: null as number | null,
  };

  if (reachable && (options.includePageSpeed || Boolean(process.env.PAGESPEED_API_KEY?.trim()))) {
    psi = await runPageSpeedAudit(db, finalUrl);
    if (psi.performance !== null && psi.performance < 65) {
      detectedOpportunities.add("slow_website");
      improvements.push(
        `Mobile PageSpeed performance is ${psi.performance}/100; modern architecture can substantially boost Core Web Vitals.`
      );
    }
    if (psi.seo !== null && psi.seo < 80) {
      detectedOpportunities.add("weak_seo");
      improvements.push(
        `PageSpeed SEO score is ${psi.seo}/100; structured metadata and semantic headings will improve organic reach.`
      );
    }
  }

  if (improvements.length === 0 && reachable) {
    improvements.push(
      "Core technical hygiene is solid; opportunity lies in bespoke UX differentiation, interactive storytelling, or workflow automation."
    );
  }

  return {
    url: targetUrl,
    reachable,
    statusCode,
    finalUrl,
    httpsEnabled,
    responseTimeMs,
    pageTitle,
    metaDescription,
    hasViewport,
    hasH1,
    langAttr,
    missingAltCount,
    brokenLinksCount: brokenLinks.length,
    brokenLinks,
    outdatedIndicators,
    hasEcommerce,
    hasBooking,
    hasMobileAppLink,
    hasLeadForm,
    detectedOpportunities: Array.from(detectedOpportunities),
    psiPerformance: psi.performance,
    psiSeo: psi.seo,
    psiAccessibility: psi.accessibility,
    psiBestPractices: psi.bestPractices,
    lcpMs: psi.lcpMs,
    clsScore: psi.clsScore,
    improvements,
    analyzedAt,
  };
}
