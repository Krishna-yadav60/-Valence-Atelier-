import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { discoverBusinesses } from "@/lib/engines/discovery";
import { scoreLead } from "@/lib/engines/lead-scorer";
import { analyzeWebsite } from "@/lib/engines/website-analyzer";
import { checkRateLimit } from "@/lib/security/rate-limit";
import type { OpportunityFilterId } from "@/lib/types";

const discoverSchema = z.object({
  country: z.string().min(1),
  stateRegion: z.string().optional().default(""),
  city: z.string().optional().default(""),
  industry: z.string().min(1),
  category: z.string().optional().default(""),
  companyName: z.string().optional().default(""),
  companySize: z.string().optional().default("Small / Local"),
  companyStage: z.enum(["All", "Startup", "Established"]).default("All"),
  websiteFilter: z.enum(["all", "no_website", "has_website"]).default("all"),
  opportunityFilter: z
    .enum([
      "all",
      "no_website",
      "outdated_website",
      "poor_mobile",
      "slow_website",
      "missing_ecommerce",
      "weak_seo",
      "missing_booking",
      "needs_automation",
      "needs_mobile_app",
    ])
    .default("all"),
  provider: z
    .enum([
      "auto",
      "geoapify",
      "tomtom",
      "companies_house",
      "google_cse",
      "brave_search",
      "serper",
      "wikidata",
      "google_places",
      "foursquare",
      "overpass",
    ])
    .default("auto"),
  limit: z.number().int().min(1).max(40).default(15),
  autoAnalyze: z.boolean().default(true),
  saveAll: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  const rl = checkRateLimit("admin:discover", 30, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Discovery rate limit reached. Wait 60 seconds." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = discoverSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid search filters", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = await getDb();
    const q = parsed.data;
    const discovery = await discoverBusinesses(db, q);

    const processed = [];
    let savedCount = 0;
    let duplicatesSkipped = 0;

    for (const candidate of discovery.candidates) {
      const existing = await db.queryOne<{ id: string }>(
        "SELECT id FROM leads WHERE normalized_key = $1",
        [candidate.normalizedKey]
      );

      if (existing) {
        duplicatesSkipped += 1;
        processed.push({
          ...candidate,
          duplicate: true,
          existingLeadId: existing.id,
          score: null,
          tier: null,
          audit: null,
        });
        continue;
      }

      const audit =
        q.autoAnalyze && candidate.websiteUrl
          ? await analyzeWebsite(db, candidate.websiteUrl, { includePageSpeed: false })
          : null;

      const scored = await scoreLead(db, {
        businessName: candidate.businessName,
        industry: candidate.industry,
        country: candidate.country,
        city: candidate.city,
        companyStage: candidate.companyStage,
        websiteUrl: candidate.websiteUrl,
        phone: candidate.phone,
        audit,
      });

      if (
        q.opportunityFilter !== "all" &&
        !scored.opportunityTags.includes(q.opportunityFilter as OpportunityFilterId)
      ) {
        continue;
      }

      let leadId: string | null = null;
      if (q.saveAll) {
        const now = new Date().toISOString();
        leadId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

        await db.execute(
          `INSERT INTO leads (
            id, business_name, normalized_key, industry, category, country, state_region, city, address,
            latitude, longitude, phone, email, website_url, website_status, company_size, company_stage,
            source_provider, source_external_id, raw_metadata_json, score, score_tier,
            score_breakdown_json, ai_summary, potential_services_json, opportunity_tags_json,
            match_profile_json, status, priority, created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9,
            $10, $11, $12, $13, $14, $15, $16, $17,
            $18, $19, $20, $21, $22,
            $23, $24, $25, $26,
            $27, $28, $29, $30, $31
          )`,
          [
            leadId,
            candidate.businessName,
            candidate.normalizedKey,
            candidate.industry,
            candidate.category,
            candidate.country,
            candidate.stateRegion,
            candidate.city,
            candidate.address,
            candidate.latitude,
            candidate.longitude,
            candidate.phone,
            candidate.email,
            candidate.websiteUrl,
            candidate.websiteStatus,
            candidate.companySize,
            candidate.companyStage,
            candidate.sourceProvider,
            candidate.sourceExternalId,
            JSON.stringify(candidate.rawMetadata),
            scored.score,
            scored.tier,
            JSON.stringify(scored.factors),
            scored.summary,
            JSON.stringify(scored.recommendedServices),
            JSON.stringify(scored.opportunityTags),
            JSON.stringify(scored.matchProfile),
            scored.score >= 60 ? "Qualified" : "New",
            scored.score >= 80 ? "High" : "Medium",
            now,
            now,
          ]
        );

        if (audit) {
          await db.execute(
            `INSERT INTO website_audits (
              id, lead_id, url, reachable, status_code, final_url, https_enabled,
              response_time_ms, page_title, meta_description, has_viewport, has_h1,
              lang_attr, missing_alt_count, broken_links_count, broken_links_json,
              outdated_indicators_json, has_ecommerce, has_booking, has_mobile_app_link,
              has_lead_form, detected_opportunities_json, psi_performance, psi_seo,
              psi_accessibility, psi_best_practices, lcp_ms, cls_score,
              improvements_json, raw_report_json, analyzed_at
            ) VALUES (
              $1, $2, $3, $4, $5, $6, $7,
              $8, $9, $10, $11, $12,
              $13, $14, $15, $16,
              $17, $18, $19, $20,
              $21, $22, $23, $24,
              $25, $26, $27, $28,
              $29, $30, $31
            )`,
            [
              `audit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              leadId,
              audit.url,
              audit.reachable ? 1 : 0,
              audit.statusCode,
              audit.finalUrl,
              audit.httpsEnabled ? 1 : 0,
              audit.responseTimeMs,
              audit.pageTitle,
              audit.metaDescription,
              audit.hasViewport ? 1 : 0,
              audit.hasH1 ? 1 : 0,
              audit.langAttr,
              audit.missingAltCount,
              audit.brokenLinksCount,
              JSON.stringify(audit.brokenLinks),
              JSON.stringify(audit.outdatedIndicators),
              audit.hasEcommerce ? 1 : 0,
              audit.hasBooking ? 1 : 0,
              audit.hasMobileAppLink ? 1 : 0,
              audit.hasLeadForm ? 1 : 0,
              JSON.stringify(audit.detectedOpportunities),
              audit.psiPerformance,
              audit.psiSeo,
              audit.psiAccessibility,
              audit.psiBestPractices,
              audit.lcpMs,
              audit.clsScore,
              JSON.stringify(audit.improvements),
              JSON.stringify(audit),
              audit.analyzedAt,
            ]
          );
        }

        savedCount += 1;
      }

      processed.push({
        ...candidate,
        id: leadId,
        duplicate: false,
        score: scored.score,
        tier: scored.tier,
        factors: scored.factors,
        recommendedServices: scored.recommendedServices,
        opportunityTags: scored.opportunityTags,
        matchProfile: scored.matchProfile,
        summary: scored.summary,
        usedAi: scored.usedAi,
        audit,
      });
    }

    return NextResponse.json({
      results: processed,
      meta: {
        totalDiscovered: discovery.candidates.length,
        savedCount,
        duplicatesSkipped,
        providersAttempted: discovery.providersAttempted,
        providersSucceeded: discovery.providersSucceeded,
        configuredProviders: discovery.configuredProviders,
        warnings: discovery.warnings,
      },
    });
  } catch (err) {
    console.error("Discovery endpoint error:", err);
    return NextResponse.json(
      { error: "Discovery failed. Check API logs for details." },
      { status: 500 }
    );
  }
}
