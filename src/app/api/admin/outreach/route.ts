import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { generateOutreachDraft, sendTransactionalEmail } from "@/lib/engines/outreach";
import type { LeadRecord, OutreachDraftRecord, WebsiteAuditRecord } from "@/lib/types";

export async function GET(req: NextRequest) {
  const db = await getDb();
  const leadId = req.nextUrl.searchParams.get("leadId")?.trim() || "";
  const drafts = leadId
    ? await db.queryAll<
        OutreachDraftRecord & { business_name?: string; country?: string; industry?: string; unsubscribed?: number }
      >(
        `SELECT d.*, l.business_name, l.country, l.industry, l.unsubscribed
         FROM outreach_drafts d
         LEFT JOIN leads l ON l.id = d.lead_id
         WHERE d.lead_id = $1
         ORDER BY d.created_at DESC LIMIT 100`,
        [leadId]
      )
    : await db.queryAll<
        OutreachDraftRecord & { business_name?: string; country?: string; industry?: string; unsubscribed?: number }
      >(
        `SELECT d.*, l.business_name, l.country, l.industry, l.unsubscribed
         FROM outreach_drafts d
         LEFT JOIN leads l ON l.id = d.lead_id
         ORDER BY d.created_at DESC LIMIT 100`
      );

  return NextResponse.json({ drafts });
}

const generateSchema = z.object({
  action: z.literal("generate"),
  leadId: z.string().min(1),
  draftType: z
    .enum([
      "cold_email",
      "linkedin_connect",
      "linkedin_intro",
      "follow_up",
      "proposal_intro",
      "redesign_proposal",
      "mobile_app_proposal",
      "email",
      "linkedin",
    ])
    .default("cold_email"),
});

const updateSchema = z.object({
  action: z.literal("update"),
  draftId: z.string().min(1),
  subject: z.string().optional(),
  body: z.string().optional(),
  targetEmail: z.string().optional(),
  complianceChecked: z.boolean().optional(),
  humanApproved: z.boolean().optional(),
});

const sendSchema = z.object({
  action: z.literal("send"),
  draftId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const db = await getDb();

    if (raw.action === "generate") {
      const parsed = generateSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid generate request" }, { status: 400 });
      }
      const lead = await db.queryOne<LeadRecord>(
        "SELECT * FROM leads WHERE id = $1",
        [parsed.data.leadId]
      );
      if (!lead) {
        return NextResponse.json({ error: "Lead not found" }, { status: 404 });
      }

      const latestAudit = await db.queryOne<WebsiteAuditRecord>(
        "SELECT * FROM website_audits WHERE lead_id = $1 ORDER BY analyzed_at DESC LIMIT 1",
        [lead.id]
      );

      const draft = await generateOutreachDraft(
        db,
        lead,
        parsed.data.draftType,
        latestAudit
      );
      const draftId = `draft_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const now = new Date().toISOString();

      await db.execute(
        `INSERT INTO outreach_drafts (
          id, lead_id, draft_type, subject, body, target_email,
          compliance_checked, human_approved, status, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          draftId,
          lead.id,
          parsed.data.draftType,
          draft.subject,
          draft.body,
          lead.email || "",
          0,
          0,
          "Draft",
          now,
        ]
      );

      const saved = await db.queryOne<OutreachDraftRecord>(
        "SELECT * FROM outreach_drafts WHERE id = $1",
        [draftId]
      );
      return NextResponse.json({ draft: saved, usedAi: draft.usedAi }, { status: 201 });
    }

    if (raw.action === "update") {
      const parsed = updateSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid update request" }, { status: 400 });
      }
      const existing = await db.queryOne<OutreachDraftRecord>(
        "SELECT * FROM outreach_drafts WHERE id = $1",
        [parsed.data.draftId]
      );
      if (!existing) {
        return NextResponse.json({ error: "Draft not found" }, { status: 404 });
      }

      const nextSubject = parsed.data.subject ?? existing.subject;
      const nextBody = parsed.data.body ?? existing.body;
      const nextTargetEmail = parsed.data.targetEmail ?? existing.target_email;
      const nextCompliance =
        parsed.data.complianceChecked !== undefined
          ? parsed.data.complianceChecked
            ? 1
            : 0
          : existing.compliance_checked;
      const nextApproved =
        parsed.data.humanApproved !== undefined
          ? parsed.data.humanApproved
            ? 1
            : 0
          : existing.human_approved;
      const nextStatus = nextApproved ? "Approved" : "Draft";
      const approvedAt = nextApproved ? new Date().toISOString() : "";

      await db.execute(
        `UPDATE outreach_drafts
         SET subject = $1, body = $2, target_email = $3,
             compliance_checked = $4, human_approved = $5,
             status = $6, approved_at = $7
         WHERE id = $8`,
        [
          nextSubject,
          nextBody,
          nextTargetEmail,
          nextCompliance,
          nextApproved,
          nextStatus,
          approvedAt,
          existing.id,
        ]
      );

      const updated = await db.queryOne<OutreachDraftRecord>(
        "SELECT * FROM outreach_drafts WHERE id = $1",
        [existing.id]
      );
      return NextResponse.json({ draft: updated });
    }

    if (raw.action === "send") {
      const parsed = sendSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid send request" }, { status: 400 });
      }
      const draft = await db.queryOne<OutreachDraftRecord>(
        "SELECT * FROM outreach_drafts WHERE id = $1",
        [parsed.data.draftId]
      );
      if (!draft) {
        return NextResponse.json({ error: "Draft not found" }, { status: 404 });
      }
      if (!draft.human_approved || !draft.compliance_checked) {
        return NextResponse.json(
          {
            error:
              "Human approval and GDPR/CAN-SPAM compliance confirmation are mandatory before sending.",
          },
          { status: 400 }
        );
      }
      if (!draft.target_email || !draft.target_email.includes("@")) {
        return NextResponse.json(
          { error: "A valid target recipient email address is required." },
          { status: 400 }
        );
      }

      const lead = await db.queryOne<LeadRecord>(
        "SELECT * FROM leads WHERE id = $1",
        [draft.lead_id]
      );
      if (lead?.unsubscribed) {
        return NextResponse.json(
          { error: "This business has opted out / unsubscribed. Sending is blocked." },
          { status: 403 }
        );
      }

      const sendResult = await sendTransactionalEmail(db, {
        to: draft.target_email.trim(),
        subject: draft.subject,
        text: draft.body,
      });

      const now = new Date().toISOString();
      if (!sendResult.sent) {
        await db.execute(
          `UPDATE outreach_drafts SET status = 'Failed', provider_used = $1, error_message = $2 WHERE id = $3`,
          [sendResult.provider, sendResult.error || "Send failed", draft.id]
        );
        return NextResponse.json(
          { sent: false, error: sendResult.error, provider: sendResult.provider },
          { status: 422 }
        );
      }

      await db.execute(
        `UPDATE outreach_drafts
         SET status = 'Sent', provider_used = $1, provider_message_id = $2, error_message = '', sent_at = $3
         WHERE id = $4`,
        [sendResult.provider, sendResult.messageId || "", now, draft.id]
      );

      await db.execute(
        `UPDATE leads SET status = CASE WHEN status IN ('New', 'Qualified') THEN 'Contacted' ELSE status END, updated_at = $1 WHERE id = $2`,
        [now, draft.lead_id]
      );

      await db.execute(
        `INSERT INTO lead_communications (id, lead_id, channel, direction, subject, content, status, sent_by, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          `comm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          draft.lead_id,
          draft.draft_type.startsWith("linkedin") ? "linkedin" : "email",
          "outbound",
          draft.subject,
          draft.body,
          `sent_via_${sendResult.provider}`,
          "admin",
          now,
        ]
      );

      return NextResponse.json({
        sent: true,
        provider: sendResult.provider,
        messageId: sendResult.messageId,
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("Outreach API error:", err);
    return NextResponse.json({ error: "Outreach action failed" }, { status: 500 });
  }
}
