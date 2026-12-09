import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { buildNormalizedKey } from "@/lib/engines/discovery";
import { scoreLead } from "@/lib/engines/lead-scorer";
import { parseLeadImportCsv } from "@/lib/engines/linkedin-compliance";
import { analyzeWebsite } from "@/lib/engines/website-analyzer";

const importSchema = z.object({
  csvText: z.string().min(5).max(300000),
  defaultCountry: z.string().default("United States"),
  defaultIndustry: z.string().default("Technology Startups & SaaS Ventures"),
  analyzeWebsites: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = importSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid CSV payload." }, { status: 400 });
    }

    const rows = parseLeadImportCsv(parsed.data.csvText, {
      country: parsed.data.defaultCountry,
      industry: parsed.data.defaultIndustry,
    });

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "No valid rows parsed. Include a header row (e.g. business_name,country,city,website,email)." },
        { status: 400 }
      );
    }

    const db = await getDb();
    let importedCount = 0;
    let duplicatesSkipped = 0;

    for (const row of rows) {
      const normalizedKey = buildNormalizedKey(row.businessName, row.city, row.country);
      const existing = await db.queryOne<{ id: string }>(
        "SELECT id FROM leads WHERE normalized_key = $1",
        [normalizedKey]
      );
      if (existing) {
        duplicatesSkipped += 1;
        continue;
      }

      const audit =
        parsed.data.analyzeWebsites && row.websiteUrl
          ? await analyzeWebsite(db, row.websiteUrl, { includePageSpeed: false })
          : null;

      const scored = await scoreLead(db, {
        businessName: row.businessName,
        industry: row.industry,
        country: row.country,
        city: row.city,
        companyStage: row.companyStage,
        websiteUrl: row.websiteUrl,
        phone: row.phone,
        audit,
      });

      const now = new Date().toISOString();
      const leadId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      await db.execute(
        `INSERT INTO leads (
          id, business_name, normalized_key, industry, category, country, city,
          phone, email, website_url, website_status, company_size, company_stage,
          source_provider, score, score_tier, score_breakdown_json, ai_summary,
          potential_services_json, opportunity_tags_json, match_profile_json,
          status, priority, notes, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12, $13,
          $14, $15, $16, $17, $18,
          $19, $20, $21,
          $22, $23, $24, $25, $26
        )`,
        [
          leadId,
          row.businessName,
          normalizedKey,
          row.industry,
          row.industry,
          row.country,
          row.city,
          row.phone,
          row.email,
          row.websiteUrl,
          row.websiteUrl ? "has_website" : "no_website",
          "Growth / Mid-Market",
          row.companyStage,
          "linkedin_import",
          scored.score,
          scored.tier,
          JSON.stringify(scored.factors),
          scored.summary,
          JSON.stringify(scored.recommendedServices),
          JSON.stringify(scored.opportunityTags),
          JSON.stringify(scored.matchProfile),
          scored.score >= 60 ? "Qualified" : "New",
          scored.score >= 80 ? "High" : "Medium",
          row.notes,
          now,
          now,
        ]
      );

      importedCount += 1;
    }

    return NextResponse.json({
      importedCount,
      duplicatesSkipped,
      totalRows: rows.length,
    });
  } catch (err) {
    console.error("CSV import error:", err);
    return NextResponse.json({ error: "CSV import failed." }, { status: 500 });
  }
}
