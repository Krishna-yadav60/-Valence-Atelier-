import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { verifyAndRecordPayment } from "@/lib/engines/payments";
import { isSameOriginRequest } from "@/lib/security/csrf";

const verifySchema = z.object({
  orderId: z.string().trim().min(5).max(100),
  outcome: z.enum(["authorize", "fail", "cancel"]),
  gatewayPaymentId: z.string().trim().max(120).optional(),
  signature: z.string().trim().max(256).optional(),
  failureReason: z.string().trim().max(300).optional(),
});

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification payload." }, { status: 400 });
    }

    const db = await getDb();
    const res = await verifyAndRecordPayment(db, parsed.data);
    if (!res.ok) {
      return NextResponse.json(
        { error: res.error },
        { status: res.statusCode || 400 }
      );
    }

    return NextResponse.json(res);
  } catch (err) {
    console.error("Payment verification error:", err);
    return NextResponse.json(
      { error: "Unable to verify payment right now." },
      { status: 500 }
    );
  }
}
