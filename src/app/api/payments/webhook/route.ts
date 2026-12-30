import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/lib/db/client";
import { safeVerifySignature } from "@/lib/engines/payments";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const rzpSignature = req.headers.get("x-razorpay-signature");
  const rzpWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();

  if (rzpSignature) {
    if (!rzpWebhookSecret || !safeVerifySignature(rawBody, rzpSignature, rzpWebhookSecret)) {
      return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
    }
    try {
      const event = JSON.parse(rawBody) as {
        event?: string;
        payload?: {
          payment?: { entity?: { id?: string; order_id?: string; status?: string } };
        };
      };
      const entity = event.payload?.payment?.entity;
      if (entity?.order_id) {
        const db = await getDb();
        const now = new Date().toISOString();
        if (event.event === "payment.captured") {
          await db.execute(
            "UPDATE payment_orders SET status = 'paid', updated_at = $1 WHERE gateway_order_id = $2",
            [now, entity.order_id]
          );
        } else if (event.event === "payment.failed") {
          await db.execute(
            "UPDATE payment_orders SET status = 'failed', updated_at = $1 WHERE gateway_order_id = $2 AND status != 'paid'",
            [now, entity.order_id]
          );
        }
      }
      return NextResponse.json({ received: true });
    } catch {
      return NextResponse.json({ error: "Malformed webhook JSON." }, { status: 400 });
    }
  }

  return NextResponse.json(
    { error: "Missing or unsupported webhook signature header." },
    { status: 401 }
  );
}
