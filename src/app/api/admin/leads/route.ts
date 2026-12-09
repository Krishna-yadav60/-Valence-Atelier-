import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb, type SqlParam } from "@/lib/db/client";
import { buildNormalizedKey } from "@/lib/engines/discovery";
import { scoreLead } from "@/lib/engines/lead-scorer";
import type { LeadRecord } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const db = await getDb();
    const sp = req.nextUrl.searchParams;
    const status = sp.get("status")?.trim() || "";
    const country = sp.get("country")?.trim() || "";
    const tier = sp.get("tier")?.trim() || "";
    const search = sp.get("search")?.trim() || "";
    const website = sp.get("website")?.trim() || "";
    const stage = sp.get("stage")?.trim() || "";
    const opportunity = sp.get("opportunity")?.trim() || "";
    const sort = sp.get("sort")?.trim() || "score_desc";

    const where: string[] = [];
    const params: SqlParam[] = [];
    let idx = 1;

    if (status && status !== "All") {
      where.push(`status = $${idx++}`);
      params.push(status);
    }
    if (country && country !== "All") {
      where.push(`country = $${idx++}`);
      params.push(country);
    }
    if (tier && tier !== "All") {
      where.push(`score_tier = $${idx++}`);
      params.push(tier);
    }
    if (website && website !== "All") {
      where.push(`website_status = $${idx++}`);
      params.push(website);
    }
    if (stage && stage !== "All") {
      where.push(`company_stage = $${idx++}`);
      params.push(stage);
    }
    if (opportunity && opportunity !== "all" && opportunity !== "All") {
      where.push(`opportunity_tags_json LIKE $${idx++}`);
      params.push(`%${opportunity}%`);
    }
    if (search) {
      where.push(
        `(LOWER(business_name) LIKE $${idx} OR LOWER(city) LIKE $${idx} OR LOWER(industry) LIKE $${idx} OR LOWER(website_url) LIKE $${idx} OR LOWER(state_region) LIKE $${idx})`
      );
      params.push(`%${search.toLowerCase()}%`);
      idx += 1;
    }

    const orderMap: Record<string, string> = {
      score_desc: "score DESC, created_at DESC",
      score_asc: "score ASC, created_at DESC",
      newest: "created_at DESC",
      oldest: "created_at ASC",
      name_asc: "business_name ASC",
      followup_asc: "CASE WHEN follow_up_date = '' THEN 1 ELSE 0 END, follow_up_date ASC",
    };
    const orderBy = orderMap[sort] || orderMap.score_desc;

    const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
    const leads = await db.queryAll<LeadRecord>(
      `SELECT * FROM leads ${whereClause} ORDER BY ${orderBy} LIMIT 300`,
      params
    );

    return NextResponse.json({ leads });
  } catch (err) {
    console.error("Leads GET error:", err);
    return NextResponse.json({ error: "Failed to load leads" }, { status: 500 });
  }
}

const createLeadSchema = z.object({
  businessName: z.string().min(2),
  industry: z.string().min(2),
  country: z.string().min(2),
  stateRegion: z.string().optional().default(""),
  city: z.string().optional().default(""),
  address: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  email: z.string().optional().default(""),
  websiteUrl: z.string().optional().default(""),
  companySize: z.string().optional().default("Small / Local"),
  companyStage: z.enum(["Startup", "Established"]).optional().default("Established"),
  notes: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createLeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid lead fields" }, { status: 400 });
    }

    const db = await getDb();
    const d = parsed.data;
    const normalizedKey = buildNormalizedKey(d.businessName, d.city, d.country);

    const existing = await db.queryOne<{ id: string }>(
      "SELECT id FROM leads WHERE normalized_key = $1",
      [normalizedKey]
    );
    if (existing) {
      return NextResponse.json(
        { error: "A lead with this business name and location already exists.", existingId: existing.id },
        { status: 409 }
      );
    }

    const scored = await scoreLead(db, {
      businessName: d.businessName,
      industry: d.industry,
      country: d.country,
      city: d.city,
      companyStage: d.companyStage,
      websiteUrl: d.websiteUrl,
      phone: d.phone,
      audit: null,
    });

    const now = new Date().toISOString();
    const id = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    await db.execute(
      `INSERT INTO leads (
        id, business_name, normalized_key, industry, category, country, state_region, city, address,
        phone, email, website_url, website_status, company_size, company_stage, source_provider,
        score, score_tier, score_breakdown_json, ai_summary, potential_services_json,
        opportunity_tags_json, match_profile_json,
        status, priority, notes, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9,
        $10, $11, $12, $13, $14, $15, $16,
        $17, $18, $19, $20, $21,
        $22, $23,
        $24, $25, $26, $27, $28
      )`,
      [
        id,
        d.businessName.trim(),
        normalizedKey,
        d.industry.trim(),
        d.industry.trim(),
        d.country.trim(),
        d.stateRegion.trim(),
        d.city.trim(),
        d.address.trim(),
        d.phone.trim(),
        d.email.trim(),
        d.websiteUrl.trim(),
        d.websiteUrl.trim() ? "has_website" : "no_website",
        d.companySize,
        d.companyStage,
        "manual",
        scored.score,
        scored.tier,
        JSON.stringify(scored.factors),
        scored.summary,
        JSON.stringify(scored.recommendedServices),
        JSON.stringify(scored.opportunityTags),
        JSON.stringify(scored.matchProfile),
        scored.score >= 60 ? "Qualified" : "New",
        scored.score >= 80 ? "High" : "Medium",
        d.notes.trim(),
        now,
        now,
      ]
    );

    const lead = await db.queryOne<LeadRecord>("SELECT * FROM leads WHERE id = $1", [id]);
    return NextResponse.json({ lead }, { status: 201 });
  } catch (err) {
    console.error("Lead create error:", err);
    return NextResponse.json({ error: "Failed to create lead" }, { status: 500 });
  }
}
