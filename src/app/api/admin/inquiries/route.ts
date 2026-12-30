import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import type { InquiryRecord } from "@/lib/types";

export async function GET() {
  const db = await getDb();
  const [inquiries, paymentOrders] = await Promise.all([
    db.queryAll<InquiryRecord>(
      "SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 200"
    ),
    db.queryAll(
      `SELECT po.*, (
         SELECT pt.receipt_code FROM payment_transactions pt
         WHERE pt.order_id = po.id ORDER BY pt.created_at DESC LIMIT 1
       ) as latest_receipt_code
       FROM payment_orders po
       ORDER BY po.created_at DESC LIMIT 100`
    ),
  ]);
  return NextResponse.json({ inquiries, paymentOrders });
}

const updateInquirySchema = z.object({
  id: z.string().min(1),
  status: z
    .enum([
      "New",
      "Reviewing",
      "Responded",
      "Meeting Scheduled",
      "Active Project",
      "Archived",
    ])
    .optional(),
  notes: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const parsed = updateInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid inquiry update" }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.queryOne<InquiryRecord>(
    "SELECT * FROM inquiries WHERE id = $1",
    [parsed.data.id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
  }

  const now = new Date().toISOString();
  await db.execute(
    "UPDATE inquiries SET status = $1, notes = $2, updated_at = $3 WHERE id = $4",
    [
      parsed.data.status ?? existing.status,
      parsed.data.notes ?? existing.notes,
      now,
      existing.id,
    ]
  );

  const updated = await db.queryOne<InquiryRecord>(
    "SELECT * FROM inquiries WHERE id = $1",
    [existing.id]
  );
  return NextResponse.json({ inquiry: updated });
}
