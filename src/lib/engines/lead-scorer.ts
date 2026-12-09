import type { DbClient } from "@/lib/db/client";
import { logApiCall } from "@/lib/integrations/registry";
import type {
  ClientMatchProfile,
  OpportunityFilterId,
  ScoreFactor,
  ScoreTier,
} from "@/lib/types";
import type { WebsiteAnalysisReport } from "./website-analyzer";

export interface LeadScoreResult {
  score: number;
  tier: ScoreTier;
  factors: ScoreFactor[];
  recommendedServices: string[];
  opportunityTags: OpportunityFilterId[];
  matchProfile: ClientMatchProfile;
  summary: string;
  usedAi: boolean;
}

export function classifyScoreTier(score: number): ScoreTier {
  if (score >= 80) return "High Potential";
  if (score >= 60) return "Medium Potential";
  if (score >= 40) return "Low Potential";
  return "Not a Priority";
}

function buildRuleBasedClientMatch(input: {
  businessName: string;
  industry: string;
  country: string;
  city: string;
  companyStage?: string;
  websiteUrl: string;
  audit?: WebsiteAnalysisReport | null;
  recommendedServices: string[];
  opportunityTags: OpportunityFilterId[];
}): ClientMatchProfile {
  const hasWebsite = Boolean(input.websiteUrl.trim());
  const ind = input.industry.toLowerCase();
  const cityLoc = input.city ? `${input.city}, ${input.country}` : input.country;

  const verifiedObservations: string[] = [];
  if (!hasWebsite) {
    verifiedObservations.push("No public website URL found in discovery source record.");
  } else if (input.audit) {
    verifiedObservations.push(
      input.audit.reachable
        ? `Website responded with HTTP ${input.audit.statusCode ?? 200} in ${input.audit.responseTimeMs ?? "?"}ms.`
        : "Listed domain was unreachable or returned an HTTP error."
    );
    verifiedObservations.push(
      input.audit.httpsEnabled ? "HTTPS encryption active." : "No HTTPS redirect detected."
    );
    verifiedObservations.push(
      input.audit.hasViewport
        ? "Mobile viewport meta tag present."
        : "Missing mobile viewport meta tag."
    );
    if (!input.audit.hasBooking && (ind.includes("restaurant") || ind.includes("hotel") || ind.includes("health") || ind.includes("fitness"))) {
      verifiedObservations.push("No online ordering or reservation/booking flow detected on landing page.");
    }
    if (!input.audit.hasEcommerce && (ind.includes("retail") || ind.includes("e-commerce"))) {
      verifiedObservations.push("No active online cart or checkout pattern detected on homepage.");
    }
    if (!input.audit.hasLeadForm) {
      verifiedObservations.push("No interactive inquiry/automation form detected on primary page.");
    }
    if (input.audit.psiPerformance !== null) {
      verifiedObservations.push(`Mobile PageSpeed Performance score: ${input.audit.psiPerformance}/100.`);
    }
  } else {
    verifiedObservations.push(`Listed domain (${input.websiteUrl}) has not yet undergone deep HTML/PSI inspection.`);
  }

  let recommendedService = input.recommendedServices[0] || "Website Development";
  let potentialProblem = "Digital customer acquisition and conversion journey could be modernized.";
  let businessOpportunity = "Differentiate brand authority and capture direct online inquiries.";

  if (!hasWebsite) {
    recommendedService = ind.includes("restaurant")
      ? "Custom Restaurant Website with Online Ordering"
      : ind.includes("startup")
      ? "Flagship Startup Website & Product MVP"
      : "Custom Business Website Development";
    potentialProblem = "Prospect lacks an independent web flagship, relying solely on third-party directories.";
    businessOpportunity = "Launch a conversion-focused bespoke website to own search visibility and direct leads.";
  } else if (ind.includes("restaurant") && !input.audit?.hasBooking) {
    recommendedService = "Custom Restaurant Website with Online Ordering & Table Booking";
    potentialProblem = "Visitors cannot easily reserve tables or order directly without third-party commission apps.";
    businessOpportunity = "Capture direct high-margin orders and local search reservations.";
  } else if (ind.includes("real estate")) {
    recommendedService = "Website Redesign & Property Management Web Application";
    potentialProblem =
      input.audit && (!input.audit.hasViewport || input.audit.outdatedIndicators.length > 0)
        ? "Outdated web UX or mobile friction reduces high-value buyer trust."
        : "Opportunity to elevate property discovery with interactive map filters and automated lead capture.";
    businessOpportunity = "Turn property browsers into qualified viewing requests automatically.";
  } else if (ind.includes("startup") || input.companyStage === "Startup") {
    recommendedService = "SaaS & Mobile Application Development (iOS + Android)";
    potentialProblem = "Early-stage teams often lack dedicated mobile companion apps or scalable multi-tenant SaaS UX.";
    businessOpportunity = "Accelerate user retention and investor readiness with custom product engineering.";
  } else if (ind.includes("retail") || ind.includes("e-commerce")) {
    recommendedService = "Custom E-commerce Storefront & Checkout Optimization";
    potentialProblem = "Missing or unoptimized digital commerce limits cross-border multi-currency sales.";
    businessOpportunity = "Increase checkout conversion and international order volume.";
  }

  return {
    businessSummary: `${input.businessName} operates in ${input.industry} (${cityLoc})${
      input.companyStage ? ` · ${input.companyStage}` : ""
    }.`,
    potentialProblem,
    recommendedService,
    recommendationReason:
      verifiedObservations.slice(0, 2).join(" ") ||
      `Tailored around ${input.industry} conversion requirements.`,
    businessOpportunity,
    suggestedOutreachApproach: !hasWebsite
      ? "Send a concise, zero-pressure introduction offering a custom digital presence concept."
      : "Share 2–3 concrete technical observations from their website audit with a practical redesign or automation suggestion.",
    verifiedObservations,
    aiSuggestions: [
      `Advisory estimate: ${recommendedService}`,
      "Note: Technical audit findings estimate potential fit and do not confirm budget or purchase intent.",
    ],
  };
}

function computeRuleBasedScore(input: {
  businessName: string;
  industry: string;
  country: string;
  city: string;
  companyStage?: string;
  websiteUrl: string;
  phone: string;
  audit?: WebsiteAnalysisReport | null;
}): LeadScoreResult {
  const factors: ScoreFactor[] = [];
  const recommendedServices = new Set<string>();
  const opportunityTags = new Set<OpportunityFilterId>(
    input.audit?.detectedOpportunities || []
  );
  const hasWebsite = Boolean(input.websiteUrl.trim());

  if (!hasWebsite) {
    opportunityTags.add("no_website");
    factors.push({
      criterion: "No Website Detected",
      points: 42,
      maxPoints: 42,
      reason:
        "No public website URL found in directory record—strong candidate for a first-time custom web presence.",
    });
    recommendedServices.add("Website Development");
    recommendedServices.add("UI/UX Design");
  } else if (input.audit) {
    if (!input.audit.reachable) {
      opportunityTags.add("outdated_website");
      factors.push({
        criterion: "Website Unreachable / Down",
        points: 35,
        maxPoints: 35,
        reason: "Listed domain failed to respond cleanly, indicating urgent infrastructure or redesign opportunity.",
      });
      recommendedServices.add("Website Redesign");
    } else {
      factors.push({
        criterion: "Active Website Baseline",
        points: 10,
        maxPoints: 35,
        reason: `Website is reachable (HTTP ${input.audit.statusCode ?? 200}); evaluating modernization gaps.`,
      });
    }

    if (!input.audit.httpsEnabled) {
      opportunityTags.add("outdated_website");
      factors.push({
        criterion: "Missing HTTPS Security",
        points: 15,
        maxPoints: 15,
        reason: "Site does not enforce HTTPS, hurting visitor trust and search engine ranking.",
      });
      recommendedServices.add("Website Redesign");
    }

    if (input.audit.reachable && !input.audit.hasViewport) {
      opportunityTags.add("poor_mobile");
      factors.push({
        criterion: "Not Mobile-Responsive",
        points: 16,
        maxPoints: 16,
        reason: "Viewport meta tag missing; mobile visitors experience legacy desktop scaling.",
      });
      recommendedServices.add("Website Redesign");
      recommendedServices.add("UI/UX Design");
    }

    const perfScore = input.audit.psiPerformance;
    if (perfScore !== null && perfScore < 60) {
      opportunityTags.add("slow_website");
      factors.push({
        criterion: "Slow Mobile Performance",
        points: 12,
        maxPoints: 12,
        reason: `PageSpeed mobile performance is ${perfScore}/100, creating conversion drop-off risk.`,
      });
      recommendedServices.add("Website Maintenance & Optimization");
    } else if (input.audit.responseTimeMs !== null && input.audit.responseTimeMs > 1600) {
      opportunityTags.add("slow_website");
      factors.push({
        criterion: "High Server Latency",
        points: 10,
        maxPoints: 12,
        reason: `Initial server response took ${input.audit.responseTimeMs}ms.`,
      });
    }

    if (input.audit.reachable && (!input.audit.metaDescription || !input.audit.hasH1)) {
      opportunityTags.add("weak_seo");
      factors.push({
        criterion: "Missing Core SEO Tags",
        points: 10,
        maxPoints: 10,
        reason: "Missing meta description or primary H1 heading reduces organic discovery.",
      });
    }

    if (input.audit.brokenLinksCount > 0 || input.audit.outdatedIndicators.length >= 2) {
      opportunityTags.add("outdated_website");
      factors.push({
        criterion: "Outdated UX / Broken Links",
        points: 12,
        maxPoints: 12,
        reason: `Detected ${input.audit.outdatedIndicators.length} modernization signal(s) and ${input.audit.brokenLinksCount} broken link(s).`,
      });
      recommendedServices.add("Website Redesign");
    }
  } else {
    factors.push({
      criterion: "Existing Website (Pending Deep Audit)",
      points: 20,
      maxPoints: 35,
      reason: "Website listed; run Website Opportunity Scanner to verify speed, mobile UX, and SEO gaps.",
    });
    recommendedServices.add("Website Redesign");
  }

  if (input.phone.trim()) {
    factors.push({
      criterion: "Direct Contact Channel Present",
      points: 12,
      maxPoints: 12,
      reason: "Business provides verified public contact details for direct consultation.",
    });
  }

  const industryLower = input.industry.toLowerCase();
  let industryPoints = 14;
  if (
    industryLower.includes("restaurant") ||
    industryLower.includes("hotel") ||
    industryLower.includes("real estate") ||
    industryLower.includes("retail") ||
    industryLower.includes("health") ||
    industryLower.includes("startup") ||
    industryLower.includes("e-commerce")
  ) {
    industryPoints = 20;
  }

  if (industryLower.includes("restaurant") || industryLower.includes("hotel")) {
    recommendedServices.add("Web Application Development");
  } else if (industryLower.includes("retail") || industryLower.includes("e-commerce")) {
    recommendedServices.add("E-commerce Development");
  } else if (industryLower.includes("startup") || input.companyStage === "Startup") {
    recommendedServices.add("SaaS Development");
    recommendedServices.add("Mobile Application Development");
    recommendedServices.add("AI Integration");
  } else {
    recommendedServices.add("Business Automation");
  }

  factors.push({
    criterion: "Industry Digital Service Fit",
    points: industryPoints,
    maxPoints: 20,
    reason: `${input.industry} businesses in ${input.country} strongly benefit from conversion-focused web, booking, or automation systems.`,
  });

  const rawTotal = factors.reduce((acc, f) => acc + f.points, 0);
  const score = Math.min(100, Math.max(5, rawTotal));
  const tier = classifyScoreTier(score);
  const servicesList = Array.from(recommendedServices);
  const tagsList = Array.from(opportunityTags);

  const matchProfile = buildRuleBasedClientMatch({
    businessName: input.businessName,
    industry: input.industry,
    country: input.country,
    city: input.city,
    companyStage: input.companyStage,
    websiteUrl: input.websiteUrl,
    audit: input.audit,
    recommendedServices: servicesList,
    opportunityTags: tagsList,
  });

  const summary = `Rule-based qualification scored ${input.businessName} at ${score}/100 (${tier}). ${matchProfile.potentialProblem} Recommended: ${matchProfile.recommendedService}.`;

  return {
    score,
    tier,
    factors,
    recommendedServices: servicesList,
    opportunityTags: tagsList,
    matchProfile,
    summary,
    usedAi: false,
  };
}

export async function scoreLead(
  db: DbClient,
  input: {
    businessName: string;
    industry: string;
    country: string;
    city: string;
    companyStage?: string;
    websiteUrl: string;
    phone: string;
    audit?: WebsiteAnalysisReport | null;
  }
): Promise<LeadScoreResult> {
  const baseline = computeRuleBasedScore(input);
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (!geminiKey) {
    return baseline;
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(geminiKey)}`;

  const prompt = `You are a digital agency solutions architect evaluating verified facts about a business.
CRITICAL: Never fabricate facts about the business. Separate verified observations from AI advisory suggestions.

Business: ${input.businessName}
Industry: ${input.industry}
Location: ${input.city}, ${input.country}
Website: ${input.websiteUrl || "None"}
Verified Observations: ${JSON.stringify(baseline.matchProfile.verifiedObservations)}
Baseline Score: ${baseline.score}/100 (${baseline.tier})

Return strict JSON with keys:
- "businessSummary": 1-2 factual sentences
- "potentialProblem": 1 sentence grounded only in Verified Observations / industry norms
- "recommendedService": primary matching digital service
- "recommendationReason": why this service fits
- "businessOpportunity": commercial value for the business
- "suggestedOutreachApproach": respectful consultative angle
- "recommendedServices": array of 2-4 services from ["Website Development","E-commerce Development","Web Application Development","Mobile Application Development","SaaS Development","AI Integration","UI/UX Design","Website Redesign","Business Automation"]`;

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      }),
    });

    const latency = Date.now() - started;
    if (!res.ok) {
      await logApiCall(db, {
        provider: "gemini",
        operation: "scoreLead",
        status: "error",
        statusCode: res.status,
        latencyMs: latency,
        message: `Gemini HTTP ${res.status}`,
      });
      return baseline;
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText) as Partial<ClientMatchProfile> & {
      recommendedServices?: string[];
    };

    await logApiCall(db, {
      provider: "gemini",
      operation: "scoreLead",
      status: "success",
      statusCode: res.status,
      latencyMs: latency,
      message: `Qualified & matched ${input.businessName}`,
    });

    const mergedProfile: ClientMatchProfile = {
      businessSummary: parsed.businessSummary?.trim() || baseline.matchProfile.businessSummary,
      potentialProblem: parsed.potentialProblem?.trim() || baseline.matchProfile.potentialProblem,
      recommendedService:
        parsed.recommendedService?.trim() || baseline.matchProfile.recommendedService,
      recommendationReason:
        parsed.recommendationReason?.trim() || baseline.matchProfile.recommendationReason,
      businessOpportunity:
        parsed.businessOpportunity?.trim() || baseline.matchProfile.businessOpportunity,
      suggestedOutreachApproach:
        parsed.suggestedOutreachApproach?.trim() ||
        baseline.matchProfile.suggestedOutreachApproach,
      verifiedObservations: baseline.matchProfile.verifiedObservations,
      aiSuggestions: [
        `AI Recommendation: ${parsed.recommendedService || baseline.matchProfile.recommendedService}`,
        parsed.businessOpportunity || baseline.matchProfile.businessOpportunity,
      ],
    };

    return {
      ...baseline,
      matchProfile: mergedProfile,
      summary: `${mergedProfile.businessSummary} ${mergedProfile.recommendationReason}`,
      recommendedServices:
        Array.isArray(parsed.recommendedServices) && parsed.recommendedServices.length > 0
          ? parsed.recommendedServices
          : baseline.recommendedServices,
      usedAi: true,
    };
  } catch (err) {
    await logApiCall(db, {
      provider: "gemini",
      operation: "scoreLead",
      status: "error",
      latencyMs: Date.now() - started,
      message: err instanceof Error ? err.message : "Gemini fallback triggered",
    });
    return baseline;
  } finally {
    clearTimeout(timer);
  }
}
