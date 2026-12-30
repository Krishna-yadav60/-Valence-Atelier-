import { NextResponse, type NextRequest } from "next/server";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";
import { findCountryByAlpha2 } from "@/lib/constants/countries-195";
import { getDb } from "@/lib/db/client";
import { createPaymentOrder } from "@/lib/engines/payments";
import { isSameOriginRequest } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";

const createOrderSchema = z.object({
  packageId: z.string().trim().min(2).max(60),
  customerName: z.string().trim().min(2, "Full Name is required.").max(120),
  customerEmail: z.string().trim().email("Valid email address is required.").max(180),
  customerPhone: z.string().trim().min(5, "Phone number is required.").max(40),
  countryAlpha2: z.string().trim().length(2),
  requestedCurrency: z.string().trim().min(3).max(8).default("INR"),
  gateway: z.enum(["razorpay", "stripe"]).default("razorpay"),
  idempotencyKey: z.string().trim().min(8).max(120),
});

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`pay_order:${ip}`, 20, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid checkout input." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const country = findCountryByAlpha2(d.countryAlpha2);
    if (!country) {
      return NextResponse.json(
        { error: "Unsupported country selection." },
        { status: 400 }
      );
    }

    const phoneCheck = parsePhoneNumberFromString(d.customerPhone, country.alpha2 as never);
    if (!phoneCheck || !phoneCheck.isValid()) {
      return NextResponse.json(
        {
          error: `Please enter a valid international phone number for ${country.name} (e.g. ${country.callingCode} ...).`,
        },
        { status: 400 }
      );
    }

    const db = await getDb();
    const order = await createPaymentOrder(db, {
      ...d,
      customerPhone: phoneCheck.number,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Create payment order error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create order." },
      { status: 400 }
    );
  }
}
