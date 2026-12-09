import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import type { LeadRecord } from "@/lib/types";

export async function POST() {
  const db = await getDb();
  const leads = await db.queryAll<LeadRecord>(
    "SELECT * FROM leads ORDER BY score DESC, created_at ASC"
  );

  const seenWebsites = new Map<string, string>();
  const seenNamePhone = new Map<string, string>();
  const duplicateIds: string[] = [];

  for (const lead of leads) {
    const cleanDomain = lead.website_url
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .split("/")[0]
      .trim();

    const nameKey = `${lead.business_name.toLowerCase().trim()}::${lead.country.toLowerCase().trim()}`;

    let isDup = false;
    if (cleanDomain && seenWebsites.has(cleanDomain)) {
      isDup = true;
    } else if (seenNamePhone.has(nameKey)) {
      isDup = true;
    }

    if (isDup) {
      duplicateIds.push(lead.id);
    } else {
      if (cleanDomain) seenWebsites.set(cleanDomain, lead.id);
      seenNamePhone.set(nameKey, lead.id);
    }
  }

  for (const dupId of duplicateIds) {
    await db.execute("DELETE FROM website_audits WHERE lead_id = $1", [dupId]);
    await db.execute("DELETE FROM lead_communications WHERE lead_id = $1", [dupId]);
    await db.execute("DELETE FROM outreach_drafts WHERE lead_id = $1", [dupId]);
    await db.execute("DELETE FROM leads WHERE id = $1", [dupId]);
  }

  return NextResponse.json({
    removedCount: duplicateIds.length,
    remainingCount: leads.length - duplicateIds.length,
  });
}
