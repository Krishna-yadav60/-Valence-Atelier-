import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb, type SqlParam } from "@/lib/db/client";
import type { LeadRecord, WebsiteAuditRecord } from "@/lib/types";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await getDb();

  const lead = await db.queryOne<LeadRecord>("SELECT * FROM leads WHERE id = $1", [id]);
  if (!lead) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const [audits, communications, drafts] = await Promise.all([
    db.queryAll<WebsiteAuditRecord>(
      "SELECT * FROM website_audits WHERE lead_id = $1 ORDER BY analyzed_at DESC",
      [id]
    ),
    db.queryAll(
      "SELECT * FROM lead_communications WHERE lead_id = $1 ORDER BY created_at DESC",
      [id]
    ),
    db.queryAll(
      "SELECT * FROM outreach_drafts WHERE lead_id = $1 ORDER BY created_at DESC",
      [id]
    ),
  ]);

  return NextResponse.json({ lead, audits, communications, drafts });
}

const patchLeadSchema = z.object({
  business_name: z.string().min(2).optional(),
  industry: z.string().optional(),
  country: z.string().optional(),
  state_region: z.string().optional(),
  city: z.string().optional(),
  company_stage: z.enum(["Startup", "Established"]).optional(),
  status: z
    .enum([
      "New",
      "Qualified",
      "Contacted",
      "Responded",
      "Meeting Scheduled",
      "Proposal Sent",
      "Negotiation",
      "Won",
      "Lost",
    ])
    .optional(),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]).optional(),
  notes: z.string().optional(),
  follow_up_date: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  website_url: z.string().optional(),
  unsubscribed: z.boolean().optional(),
  communicationNote: z
    .object({
      channel: z.string().min(1),
      direction: z.enum(["outbound", "inbound"]).default("outbound"),
      subject: z.string().optional().default(""),
      content: z.string().min(1),
    })
    .optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.queryOne<LeadRecord>("SELECT * FROM leads WHERE id = $1", [id]);
  if (!existing) {
    return NextResponse.json({ error: "Lead not found" }, { status: 404 });
  }

  const d = parsed.data;
  const sets: string[] = [];
  const params: SqlParam[] = [];
  let idx = 1;

  const stringFields: Array<[keyof typeof d, string]> = [
    ["business_name", "business_name"],
    ["industry", "industry"],
    ["country", "country"],
    ["state_region", "state_region"],
    ["city", "city"],
    ["company_stage", "company_stage"],
    ["status", "status"],
    ["priority", "priority"],
    ["notes", "notes"],
    ["follow_up_date", "follow_up_date"],
    ["email", "email"],
    ["phone", "phone"],
  ];

  for (const [fieldKey, colName] of stringFields) {
    if (d[fieldKey] !== undefined) {
      sets.push(`${colName} = $${idx++}`);
      params.push(String(d[fieldKey]));
    }
  }

  if (d.website_url !== undefined) {
    sets.push(`website_url = $${idx++}`);
    params.push(d.website_url);
    sets.push(`website_status = $${idx++}`);
    params.push(d.website_url.trim() ? "has_website" : "no_website");
  }
  if (d.unsubscribed !== undefined) {
    sets.push(`unsubscribed = $${idx++}`);
    params.push(d.unsubscribed ? 1 : 0);
  }

  const now = new Date().toISOString();
  sets.push(`updated_at = $${idx++}`);
  params.push(now);
  params.push(id);

  await db.execute(
    `UPDATE leads SET ${sets.join(", ")} WHERE id = $${idx}`,
    params
  );

  if (d.communicationNote) {
    await db.execute(
      `INSERT INTO lead_communications (id, lead_id, channel, direction, subject, content, status, sent_by, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        `comm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        id,
        d.communicationNote.channel,
        d.communicationNote.direction,
        d.communicationNote.subject,
        d.communicationNote.content,
        "logged",
        "admin",
        now,
      ]
    );
  }

  const updated = await db.queryOne<LeadRecord>("SELECT * FROM leads WHERE id = $1", [id]);
  return NextResponse.json({ lead: updated });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = await getDb();
  await db.execute("DELETE FROM website_audits WHERE lead_id = $1", [id]);
  await db.execute("DELETE FROM lead_communications WHERE lead_id = $1", [id]);
  await db.execute("DELETE FROM outreach_drafts WHERE lead_id = $1", [id]);
  const res = await db.execute("DELETE FROM leads WHERE id = $1", [id]);
  return NextResponse.json({ deleted: res.changes > 0 });
}
