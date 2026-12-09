import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { sendTransactionalEmail } from "@/lib/engines/outreach";
import { checkRateLimit } from "@/lib/security/rate-limit";

const inquirySchema = z.object({
  fullName: z.string().min(2).max(120),
  businessName: z.string().max(150).optional().default(""),
  email: z.string().email().max(180),
  country: z.string().min(2).max(100),
  phone: z.string().max(50).optional().default(""),
  projectType: z.string().min(2).max(120),
  requirements: z.string().min(10).max(4000),
  budgetRange: z.string().min(1).max(100),
  currency: z.string().min(3).max(8).default("USD"),
  timeline: z.string().min(2).max(100),
  additionalInfo: z.string().max(2500).optional().default(""),
  estimatorData: z.record(z.unknown()).optional(),
  // Spam protection fields
  honeypot: z.string().optional().default(""),
  formStartedAt: z.number().optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  const rl = checkRateLimit(`inquiry:${ip}`, 15, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait before submitting another inquiry." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Please review the required fields and try again.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const d = parsed.data;
    // Honeypot & speed check for automated spam bots
    if (d.honeypot.trim().length > 0) {
      return NextResponse.json({ error: "Submission rejected." }, { status: 400 });
    }
    if (d.formStartedAt && Date.now() - d.formStartedAt < 1200) {
      return NextResponse.json(
        { error: "Please take a moment to complete the project brief." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const now = new Date().toISOString();
    const id = `inq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const year = new Date().getUTCFullYear();
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const inquiryCode = `VA-${year}-${randomCode}`;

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
        d.fullName.trim(),
        d.businessName.trim(),
        d.email.trim().toLowerCase(),
        d.country.trim(),
        d.phone.trim(),
        d.projectType.trim(),
        d.requirements.trim(),
        d.budgetRange.trim(),
        d.currency.trim().toUpperCase(),
        d.timeline.trim(),
        d.additionalInfo.trim(),
        JSON.stringify(d.estimatorData || {}),
        "New",
        1,
        0,
        now,
        now,
      ]
    );

    // Create Admin Notification
    await db.execute(
      `INSERT INTO admin_notifications (id, type, title, message, link, is_read, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        "new_inquiry",
        `New Project Inquiry ${inquiryCode}`,
        `${d.fullName} (${d.businessName || d.country}) requested ${d.projectType} · ${d.budgetRange} ${d.currency}`,
        "/admin/inquiries",
        0,
        now,
      ]
    );

    // Optional automated email confirmation if Resend or Brevo is configured
    let emailConfirmationSent = false;
    let emailProvider = "none";
    if (process.env.RESEND_API_KEY?.trim() || process.env.BREVO_API_KEY?.trim()) {
      const emailRes = await sendTransactionalEmail(db, {
        to: d.email.trim(),
        subject: `Project Brief Received — ${inquiryCode} | Valence Atelier`,
        text: `Dear ${d.fullName},\n\nThank you for sharing your vision with Valence Atelier.\n\nReference ID: ${inquiryCode}\nProject Scope: ${d.projectType}\nEstimated Budget: ${d.budgetRange} (${d.currency})\nTarget Timeline: ${d.timeline}\n\nA senior digital architect will review your brief and respond within one business day across your local time zone (${d.country}).\n\nWarm regards,\nValence Atelier`,
      });
      if (emailRes.sent) {
        emailConfirmationSent = true;
        emailProvider = emailRes.provider;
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
        emailConfirmationSent,
        emailProvider,
        message: "Project brief received and logged.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Inquiry submission error:", err);
    return NextResponse.json(
      { error: "Unable to process inquiry right now." },
      { status: 500 }
    );
  }
}
