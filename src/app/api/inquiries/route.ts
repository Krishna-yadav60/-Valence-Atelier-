import { NextResponse, type NextRequest } from "next/server";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";
import { STUDIO_CONTACT } from "@/lib/constants/contact";
import { findCountryByAlpha2, findCountryByName } from "@/lib/constants/countries-195";
import { DEFAULT_CURRENCY } from "@/lib/constants/currency-config";
import { getDb } from "@/lib/db/client";
import { sendTransactionalEmail } from "@/lib/engines/outreach";
import { logApiCall } from "@/lib/integrations/registry";
import { isSameOriginRequest } from "@/lib/security/csrf";
import { checkRateLimit } from "@/lib/security/rate-limit";

const inquirySchema = z.object({
  fullName: z.string().trim().min(2, "Full Name must be at least 2 characters.").max(120),
  businessName: z.string().trim().max(150).optional().default(""),
  email: z.string().trim().email("Please provide a valid work email address.").max(180),
  country: z.string().trim().min(2, "Please select a country.").max(100),
  countryAlpha2: z.string().trim().max(3).optional().default("IN"),
  phone: z.string().trim().min(5, "Please provide a valid international phone number.").max(50),
  projectType: z.string().trim().min(2, "Please select a service required.").max(120),
  requirements: z
    .string()
    .trim()
    .min(3, "Please describe your project (at least 3 characters).")
    .max(5000),
  budgetRange: z.string().trim().min(1, "Please select an estimated budget.").max(100),
  currency: z.string().trim().min(3).max(8).default(DEFAULT_CURRENCY),
  timeline: z.string().trim().min(2, "Please select an expected timeline.").max(100),
  additionalInfo: z.string().trim().max(2500).optional().default(""),
  consultationRequested: z.boolean().optional().default(false),
  consultationWindow: z.string().trim().max(120).optional().default(""),
  estimatorData: z.record(z.unknown()).optional(),
  honeypot: z.string().optional().default(""),
  formStartedAt: z.number().optional(),
});

function hasConfiguredEmailTransport(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() ||
      process.env.BREVO_API_KEY?.trim() ||
      (process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim())
  );
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Cross-origin submission rejected." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`inquiry:${ip}`, 25, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions from this address. Please wait a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      const firstError =
        parsed.error.issues[0]?.message ||
        "Please review the required fields and try again.";
      return NextResponse.json(
        {
          error: firstError,
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    if (d.honeypot.trim().length > 0) {
      return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
    }
    if (
      typeof d.formStartedAt === "number" &&
      Date.now() >= d.formStartedAt &&
      Date.now() - d.formStartedAt < 250
    ) {
      return NextResponse.json(
        { error: "Please complete the brief form before submitting." },
        { status: 400 }
      );
    }

    // Validate country & international phone number cleanly via libphonenumber-js
    const countryRecord =
      findCountryByAlpha2(d.countryAlpha2) || findCountryByName(d.country);
    const defaultRegion = (countryRecord?.alpha2 || "IN") as never;
    const parsedPhone = parsePhoneNumberFromString(d.phone, defaultRegion);
    if (!parsedPhone || !parsedPhone.isValid()) {
      return NextResponse.json(
        {
          error: countryRecord
            ? `Please enter a valid international phone number for ${countryRecord.name} (starts with ${countryRecord.callingCode}).`
            : "Please enter a valid international phone number with country calling code.",
          issues: { phone: ["Invalid international phone number format."] },
        },
        { status: 400 }
      );
    }

    const db = await getDb();
    const normalizedEmail = d.email.toLowerCase();
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    // Duplicate submission prevention (same email + project_type + requirements within 5 minutes)
    const recentDuplicate = await db.queryOne<{
      id: string;
      inquiry_code: string;
      email_confirmation_sent: number;
    }>(
      `SELECT id, inquiry_code, email_confirmation_sent
       FROM inquiries
       WHERE email = $1 AND project_type = $2 AND requirements = $3 AND created_at >= $4
       ORDER BY created_at DESC LIMIT 1`,
      [normalizedEmail, d.projectType, d.requirements, fiveMinAgo]
    );

    if (recentDuplicate) {
      return NextResponse.json(
        {
          inquiryCode: recentDuplicate.inquiry_code,
          id: recentDuplicate.id,
          duplicatePrevented: true,
          adminEmailSent: false,
          adminEmailProvider: "none",
          emailConfirmationSent: Boolean(recentDuplicate.email_confirmation_sent),
          emailProvider: "none",
          message: "Your inquiry was already logged recently. Duplicate submission prevented.",
        },
        { status: 200 }
      );
    }

    const now = new Date().toISOString();
    const id = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const year = new Date().getUTCFullYear();
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const inquiryCode = `VA-${year}-${randomCode}`;
    const upperCurrency = d.currency.toUpperCase();
    const canonicalCountry = countryRecord ? countryRecord.name : d.country;
    const formattedPhone = parsedPhone.number;

    const fullAdditional = [
      d.consultationRequested
        ? `Free Consultation Requested (${d.consultationWindow || "Flexible schedule"})`
        : "",
      d.additionalInfo,
    ]
      .filter(Boolean)
      .join("\n");

    await db.execute(
      `INSERT INTO inquiries (
        id, inquiry_code, full_name, business_name, email, country, phone,
        project_type, requirements, budget_range, currency, timeline,
        additional_info, estimator_json, status, admin_notified, email_confirmation_sent,
        created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12,
        $13, $14, $15, $16, $17,
        $18, $19
      )`,
      [
        id,
        inquiryCode,
        d.fullName,
        d.businessName,
        normalizedEmail,
        canonicalCountry,
        formattedPhone,
        d.projectType,
        d.requirements,
        d.budgetRange,
        upperCurrency,
        d.timeline,
        fullAdditional,
        JSON.stringify({
          ...(d.estimatorData || {}),
          countryAlpha2: countryRecord?.alpha2 || d.countryAlpha2,
          baseCurrency: DEFAULT_CURRENCY,
          preferredDisplayCurrency: upperCurrency,
          consultationRequested: d.consultationRequested,
        }),
        "New",
        1,
        0,
        now,
        now,
      ]
    );

    await db.execute(
      `INSERT INTO admin_notifications (id, type, title, message, link, is_read, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        "new_inquiry",
        `${d.consultationRequested ? "Consultation + Inquiry" : "New Project Inquiry"} ${inquiryCode}`,
        `${d.fullName} (${d.businessName || canonicalCountry}) · ${d.projectType} · ${d.budgetRange} ${upperCurrency}`,
        "/admin/inquiries",
        0,
        now,
      ]
    );

    let adminEmailSent = false;
    let adminEmailProvider = "none";
    let emailConfirmationSent = false;
    let emailProvider = "none";

    if (hasConfiguredEmailTransport()) {
      const adminRecipient =
        process.env.ADMIN_EMAIL?.trim() ||
        process.env.NEXT_PUBLIC_AGENCY_EMAIL?.trim() ||
        STUDIO_CONTACT.email;

      const adminBriefBody = [
        `New Project Brief Submitted — ${inquiryCode}`,
        `==================================================`,
        `Client Name:     ${d.fullName}`,
        `Organization:    ${d.businessName || "—"}`,
        `Client Email:    ${d.email}`,
        `Phone/WhatsApp:  ${formattedPhone}`,
        `Country:         ${canonicalCountry} (${countryRecord?.alpha2 || d.countryAlpha2})`,
        `Service Type:    ${d.projectType}`,
        `Budget Estimate: ${d.budgetRange} ${upperCurrency} (Base Currency: INR)`,
        `Target Timeline: ${d.timeline}`,
        `Consultation:    ${d.consultationRequested ? `Requested (${d.consultationWindow || "Flexible"})` : "No"}`,
        ``,
        `Project Requirements:`,
        d.requirements,
        ``,
        `Additional Information:`,
        d.additionalInfo || "—",
        ``,
        `Logged At: ${now}`,
      ].join("\n");

      const [adminRes, clientRes] = await Promise.all([
        sendTransactionalEmail(db, {
          to: adminRecipient,
          replyTo: d.email,
          subject: `[New Brief ${inquiryCode}] ${d.projectType} — ${d.fullName} (${canonicalCountry})`,
          text: adminBriefBody,
        }),
        sendTransactionalEmail(db, {
          to: d.email,
          subject: `Project Brief Received — ${inquiryCode} | Valence Atelier`,
          text: `Dear ${d.fullName},\n\nThank you for sharing your vision with Valence Atelier.\n\nReference ID: ${inquiryCode}\nService Scope: ${d.projectType}\nEstimated Budget: ${d.budgetRange} (${upperCurrency})\nTarget Timeline: ${d.timeline}\n\nA senior digital architect will review your brief and respond within one business day across your local time zone (${canonicalCountry}).\n\nWarm regards,\nValence Atelier`,
        }),
      ]);

      if (adminRes.sent) {
        adminEmailSent = true;
        adminEmailProvider = adminRes.provider;
      } else if (adminRes.error) {
        await logApiCall(db, {
          provider: adminRes.provider || "email",
          operation: "inquiry_admin_alert",
          status: "error",
          message: adminRes.error,
        });
      }

      if (clientRes.sent) {
        emailConfirmationSent = true;
        emailProvider = clientRes.provider;
        await db.execute(
          "UPDATE inquiries SET email_confirmation_sent = 1 WHERE id = $1",
          [id]
        );
      }
    }

    return NextResponse.json(
      {
        inquiryCode,
        id,
        duplicatePrevented: false,
        adminEmailSent,
        adminEmailProvider,
        emailConfirmationSent,
        emailProvider,
        message: "Project brief received and logged.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Inquiry submission error:", err);
    return NextResponse.json(
      { error: "Unable to process inquiry right now. Please try again." },
      { status: 500 }
    );
  }
}
