import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { scoreLead } from "@/lib/engines/lead-scorer";
import { analyzeWebsite } from "@/lib/engines/website-analyzer";
import type { LeadRecord, WebsiteAuditRecord } from "@/lib/types";

export async function GET() {
  const db = await getDb();
  const audits = await db.queryAll<WebsiteAuditRecord>(
    "SELECT * FROM website_audits ORDER BY analyzed_at DESC LIMIT 100"
  );
  return NextResponse.json({ audits });
}

const auditReqSchema = z.object({
  url: z.string().min(3),
  leadId: z.string().optional(),
  includePageSpeed: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = auditReqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid URL is required" }, { status: 400 });
    }

    const db = await getDb();
    const report = await analyzeWebsite(db, parsed.data.url, {
      includePageSpeed: parsed.data.includePageSpeed,
    });

    const auditId = `audit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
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
        auditId,
        parsed.data.leadId || null,
        report.url,
        report.reachable ? 1 : 0,
        report.statusCode,
        report.finalUrl,
        report.httpsEnabled ? 1 : 0,
        report.responseTimeMs,
        report.pageTitle,
        report.metaDescription,
        report.hasViewport ? 1 : 0,
        report.hasH1 ? 1 : 0,
        report.langAttr,
        report.missingAltCount,
        report.brokenLinksCount,
        JSON.stringify(report.brokenLinks),
        JSON.stringify(report.outdatedIndicators),
        report.hasEcommerce ? 1 : 0,
        report.hasBooking ? 1 : 0,
        report.hasMobileAppLink ? 1 : 0,
        report.hasLeadForm ? 1 : 0,
        JSON.stringify(report.detectedOpportunities),
        report.psiPerformance,
        report.psiSeo,
        report.psiAccessibility,
        report.psiBestPractices,
        report.lcpMs,
        report.clsScore,
        JSON.stringify(report.improvements),
        JSON.stringify(report),
        report.analyzedAt,
      ]
    );

    if (parsed.data.leadId) {
      const lead = await db.queryOne<LeadRecord>(
        "SELECT * FROM leads WHERE id = $1",
        [parsed.data.leadId]
      );
      if (lead) {
        const reScored = await scoreLead(db, {
          businessName: lead.business_name,
          industry: lead.industry,
          country: lead.country,
          city: lead.city,
          companyStage: lead.company_stage || "Established",
          websiteUrl: report.url,
          phone: lead.phone,
          audit: report,
        });
        await db.execute(
          `UPDATE leads SET score = $1, score_tier = $2, score_breakdown_json = $3,
           ai_summary = $4, potential_services_json = $5, opportunity_tags_json = $6,
           match_profile_json = $7, updated_at = $8 WHERE id = $9`,
          [
            reScored.score,
            reScored.tier,
            JSON.stringify(reScored.factors),
            reScored.summary,
            JSON.stringify(reScored.recommendedServices),
            JSON.stringify(reScored.opportunityTags),
            JSON.stringify(reScored.matchProfile),
            new Date().toISOString(),
            lead.id,
          ]
        );
      }
    }

    return NextResponse.json({ auditId, report });
  } catch (err) {
    console.error("Website audit error:", err);
    return NextResponse.json({ error: "Audit failed" }, { status: 500 });
  }
}
