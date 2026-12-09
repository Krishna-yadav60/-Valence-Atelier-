import { NextResponse, type NextRequest } from "next/server";
import { getDb, type SqlParam } from "@/lib/db/client";
import type { LeadRecord } from "@/lib/types";

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: NextRequest) {
  const db = await getDb();
  const idsParam = req.nextUrl.searchParams.get("ids")?.trim() || "";
  const includeUnsub = req.nextUrl.searchParams.get("includeUnsubscribed") === "true";

  const where: string[] = [];
  const params: SqlParam[] = [];

  if (!includeUnsub) {
    where.push("unsubscribed = 0");
  }

  if (idsParam) {
    const idList = idsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 300);
    if (idList.length > 0) {
      const startIdx = params.length + 1;
      const placeholders = idList.map((_, i) => `$${startIdx + i}`).join(", ");
      where.push(`id IN (${placeholders})`);
      params.push(...idList);
    }
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const leads = await db.queryAll<LeadRecord>(
    `SELECT * FROM leads ${whereClause} ORDER BY score DESC, created_at DESC`,
    params
  );

  const headers = [
    "ID",
    "Business Name",
    "Industry",
    "Stage",
    "Country",
    "State / Region",
    "City",
    "Address",
    "Phone",
    "Email",
    "Website",
    "Website Status",
    "Score",
    "Score Tier",
    "Recommended Services",
    "Opportunity Summary",
    "CRM Status",
    "Priority",
    "Follow Up Date",
    "Source Provider",
    "Notes",
    "Created At",
  ];

  const rows = leads.map((l) => {
    const services = (() => {
      try {
        return (JSON.parse(l.potential_services_json || "[]") as string[]).join("; ");
      } catch {
        return "";
      }
    })();

    return [
      l.id,
      l.business_name,
      l.industry,
      l.company_stage || "Established",
      l.country,
      l.state_region || "",
      l.city,
      l.address,
      l.phone,
      l.email,
      l.website_url,
      l.website_status,
      l.score,
      l.score_tier,
      services,
      l.ai_summary,
      l.status,
      l.priority,
      l.follow_up_date,
      l.source_provider,
      l.notes,
      l.created_at,
    ]
      .map(escapeCsv)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="valence-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
