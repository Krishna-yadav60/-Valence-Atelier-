import type { DbClient } from "@/lib/db/client";
import { logApiCall } from "@/lib/integrations/registry";
import type {
  LeadRecord,
  OutreachDraftFormat,
  WebsiteAuditRecord,
} from "@/lib/types";

export type OutreachDraftType = OutreachDraftFormat | "email" | "linkedin";

export interface GeneratedDraft {
  subject: string;
  body: string;
  usedAi: boolean;
}

const COMPLIANCE_FOOTER = `
---
Valence Atelier · Custom Web, Mobile & Automation Engineering
This is an individualized business introduction—not an automated mailing list. If you prefer not to receive future notes from us, simply reply "Unsubscribe" and we will immediately opt your domain out.`;

function normalizeFormat(raw: OutreachDraftType): OutreachDraftFormat {
  if (raw === "email") return "cold_email";
  if (raw === "linkedin") return "linkedin_intro";
  return raw;
}

function buildDeterministicDraft(
  lead: LeadRecord,
  rawType: OutreachDraftType,
  audit: WebsiteAuditRecord | null
): GeneratedDraft {
  const format = normalizeFormat(rawType);
  const services: string[] = (() => {
    try {
      return JSON.parse(lead.potential_services_json || "[]");
    } catch {
      return ["Website Development"];
    }
  })();

  const issues: string[] = (() => {
    try {
      return audit ? JSON.parse(audit.outdated_indicators_json || "[]") : [];
    } catch {
      return [];
    }
  })();

  const improvements: string[] = (() => {
    try {
      return audit ? JSON.parse(audit.improvements_json || "[]") : [];
    } catch {
      return [];
    }
  })();

  const primaryService = services[0] || "Custom Website Development";
  const cityLabel = lead.city ? `${lead.city}, ${lead.country}` : lead.country;
  const observationText =
    lead.website_status === "no_website"
      ? `While researching ${lead.industry.toLowerCase()} businesses in ${cityLabel}, I noticed ${lead.business_name} does not currently list an independent flagship website.`
      : issues.length > 0
      ? `While reviewing ${lead.business_name}'s website (${lead.website_url}), we observed a few concrete areas where modernization could help: ${issues
          .slice(0, 3)
          .join("; ")}.`
      : `I came across ${lead.business_name} in ${cityLabel} and wanted to share a brief architectural perspective on elevating your digital customer experience.`;

  const recommendationText =
    improvements.length > 0
      ? improvements.slice(0, 2).join(" ")
      : `We specialize in bespoke ${primaryService.toLowerCase()} tailored around each client's operational workflows rather than rigid templates.`;

  switch (format) {
    case "linkedin_connect":
      return {
        subject: `LinkedIn Connection Note — ${lead.business_name}`,
        body: `Hi ${lead.business_name} team — admired your work in ${cityLabel}. I lead digital architecture at Valence Atelier (custom web, mobile & automation). Would love to connect here.`,
        usedAi: false,
      };

    case "linkedin_intro":
      return {
        subject: `LinkedIn Intro — ${lead.business_name}`,
        body: `Hi team at ${lead.business_name},\n\n${observationText}\n\nWe partner with ${lead.industry.toLowerCase()} teams in ${lead.country} on ${primaryService.toLowerCase()}. Happy to share a brief 3-point technical teardown if helpful—no pressure at all.`,
        usedAi: false,
      };

    case "follow_up":
      return {
        subject: `Quick follow-up for ${lead.business_name}`,
        body: `Hello ${lead.business_name} team,\n\nFollowing up briefly on my earlier note regarding ${primaryService.toLowerCase()} for your ${cityLabel} operation.\n\n${recommendationText}\n\nIf improving conversion or automating customer workflows is on your roadmap this quarter, I would welcome a short 15-minute conversation.${COMPLIANCE_FOOTER}`,
        usedAi: false,
      };

    case "proposal_intro":
      return {
        subject: `Digital Architecture Concept for ${lead.business_name}`,
        body: `Dear ${lead.business_name} Leadership,\n\nThank you for reviewing our initial observations.\n\n1. Observed Context:\n${observationText}\n\n2. Tailored Direction (${services.slice(0, 2).join(" & ")}):\n${recommendationText}\n\n3. Delivery Philosophy:\nEvery platform we build at Valence Atelier is engineered around your brand identity, ${lead.country} compliance standards, and measurable outcomes.\n\nShall we schedule a scoping session to map milestones and transparent pricing?${COMPLIANCE_FOOTER}`,
        usedAi: false,
      };

    case "redesign_proposal":
      return {
        subject: `Website Redesign & Conversion Proposal — ${lead.business_name}`,
        body: `Hello ${lead.business_name} Leadership,\n\nWe ran a technical review of ${lead.website_url || `your ${cityLabel} web presence`} and prepared a concise redesign scope:\n\n• Verified Observations: ${issues.length > 0 ? issues.slice(0, 3).join("; ") : "Opportunity to upgrade visual authority, speed, and mobile UX"}\n• Proposed Architecture: Bespoke Next.js rebuild preserving SEO equity, sub-second mobile performance, HTTPS/accessibility hygiene, and tailored conversion flows.\n\nWould you like us to send the milestone breakdown and multi-currency estimate for ${lead.business_name}?${COMPLIANCE_FOOTER}`,
        usedAi: false,
      };

    case "mobile_app_proposal":
      return {
        subject: `iOS & Android Companion App Concept for ${lead.business_name}`,
        body: `Hello ${lead.business_name} Team,\n\nAs ${lead.industry.toLowerCase()} brands across ${lead.country} expand mobile customer retention, a dedicated iOS & Android app unlocks push engagement, loyalty, and frictionless booking/ordering.\n\nWe architect cross-platform mobile applications integrated directly with your existing web systems and CRM.\n\nOpen to a brief 15-minute discovery call to explore scope and timeline for ${lead.business_name}?${COMPLIANCE_FOOTER}`,
        usedAi: false,
      };

    case "cold_email":
    default:
      return {
        subject: `A tailored digital idea for ${lead.business_name} (${cityLabel})`,
        body: `Hello ${lead.business_name} team,\n\n${observationText}\n\n${recommendationText}\n\nAt Valence Atelier, we build custom websites, web/mobile applications, and business automation tailored specifically to your workflows—never off-the-shelf templates.\n\nWould you be open to receiving a concise, zero-obligation concept brief tailored to ${lead.business_name}?${COMPLIANCE_FOOTER}`,
        usedAi: false,
      };
  }
}

export async function generateOutreachDraft(
  db: DbClient,
  lead: LeadRecord,
  draftType: OutreachDraftType,
  audit: WebsiteAuditRecord | null
): Promise<GeneratedDraft> {
  const format = normalizeFormat(draftType);
  const fallback = buildDeterministicDraft(lead, format, audit);
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!geminiKey) return fallback;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(geminiKey)}`;

  const lengthRule =
    format === "linkedin_connect"
      ? "Keep body strictly under 290 characters."
      : "Keep concise (120-180 words), natural, and consultative.";

  const prompt = `Write a respectful, consultative, human-sounding "${format}" outreach message from Valence Atelier (a bespoke global digital agency) to "${lead.business_name}" (${lead.industry} in ${lead.city}, ${lead.country}).
Website: ${lead.website_url || "None"}
Observed Audit Signals: ${audit ? audit.outdated_indicators_json : "No website listed"}
Recommended Improvements: ${audit ? audit.improvements_json : "First-time custom digital presence"}
Recommended Services: ${lead.potential_services_json}

Rules:
- Avoid generic AI buzzwords, fake urgency, or fabricated claims.
- Only cite website issues actually listed in Observed Audit Signals.
- ${lengthRule}
- Return JSON: {"subject": "...", "body": "..."}`;

  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      }),
    });
    const latency = Date.now() - started;
    if (!res.ok) {
      await logApiCall(db, {
        provider: "gemini",
        operation: "generateOutreachDraft",
        status: "error",
        statusCode: res.status,
        latencyMs: latency,
        message: `Gemini HTTP ${res.status}`,
      });
      return fallback;
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText) as { subject?: string; body?: string };

    await logApiCall(db, {
      provider: "gemini",
      operation: "generateOutreachDraft",
      status: "success",
      statusCode: res.status,
      latencyMs: latency,
      message: `Drafted ${format} for ${lead.business_name}`,
    });

    const isLinkedIn = format === "linkedin_connect" || format === "linkedin_intro";
    const bodyText =
      (parsed.body?.trim() || fallback.body) + (!isLinkedIn ? COMPLIANCE_FOOTER : "");
    return {
      subject: parsed.subject?.trim() || fallback.subject,
      body: format === "linkedin_connect" ? bodyText.slice(0, 295) : bodyText,
      usedAi: true,
    };
  } catch {
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export async function sendTransactionalEmail(
  db: DbClient,
  params: {
    to: string;
    subject: string;
    text: string;
    replyTo?: string;
  }
): Promise<{
  sent: boolean;
  provider: string;
  messageId?: string;
  error?: string;
}> {
  const from = process.env.EMAIL_FROM?.trim() || "Valence Atelier <onboarding@resend.dev>";
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const brevoKey = process.env.BREVO_API_KEY?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpHost =
    process.env.SMTP_HOST?.trim() ||
    (smtpUser?.toLowerCase().endsWith("@gmail.com") ? "smtp.gmail.com" : "");
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  if (resendKey) {
    const started = Date.now();
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: [params.to],
          subject: params.subject,
          text: params.text,
          ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        }),
      });
      const latency = Date.now() - started;
      const payload = (await res.json()) as { id?: string; message?: string };
      if (!res.ok) {
        await logApiCall(db, {
          provider: "resend",
          operation: "sendEmail",
          status: "error",
          statusCode: res.status,
          latencyMs: latency,
          message: payload.message || `Resend HTTP ${res.status}`,
        });
        return {
          sent: false,
          provider: "resend",
          error: payload.message || `Resend returned HTTP ${res.status}`,
        };
      }
      await logApiCall(db, {
        provider: "resend",
        operation: "sendEmail",
        status: "success",
        statusCode: res.status,
        latencyMs: latency,
        message: `Sent message ${payload.id || ""} to ${params.to}`,
      });
      return { sent: true, provider: "resend", messageId: payload.id || "" };
    } catch (err) {
      return {
        sent: false,
        provider: "resend",
        error: err instanceof Error ? err.message : "Resend request failed",
      };
    }
  }

  if (brevoKey) {
    const started = Date.now();
    try {
      const senderEmail = from.includes("<")
        ? from.match(/<([^>]+)>/)?.[1] || process.env.NEXT_PUBLIC_AGENCY_EMAIL || "krishna9151a@gmail.com"
        : from;
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sender: { name: "Valence Atelier", email: senderEmail },
          to: [{ email: params.to }],
          subject: params.subject,
          textContent: params.text,
          ...(params.replyTo ? { replyTo: { email: params.replyTo } } : {}),
        }),
      });
      const latency = Date.now() - started;
      const payload = (await res.json()) as { messageId?: string; message?: string };
      if (!res.ok) {
        await logApiCall(db, {
          provider: "brevo",
          operation: "sendEmail",
          status: "error",
          statusCode: res.status,
          latencyMs: latency,
          message: payload.message || `Brevo HTTP ${res.status}`,
        });
        return {
          sent: false,
          provider: "brevo",
          error: payload.message || `Brevo returned HTTP ${res.status}`,
        };
      }
      await logApiCall(db, {
        provider: "brevo",
        operation: "sendEmail",
        status: "success",
        statusCode: res.status,
        latencyMs: latency,
        message: `Sent message ${payload.messageId || ""} to ${params.to}`,
      });
      return { sent: true, provider: "brevo", messageId: payload.messageId || "" };
    } catch (err) {
      return {
        sent: false,
        provider: "brevo",
        error: err instanceof Error ? err.message : "Brevo request failed",
      };
    }
  }

  if (smtpUser && smtpPass && smtpHost) {
    const started = Date.now();
    try {
      const nodemailer = (await import("nodemailer")).default;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
      const smtpFrom = process.env.EMAIL_FROM?.trim() || `Valence Atelier <${smtpUser}>`;
      const info = await transporter.sendMail({
        from: smtpFrom,
        to: params.to,
        subject: params.subject,
        text: params.text,
        ...(params.replyTo ? { replyTo: params.replyTo } : {}),
      });
      const latency = Date.now() - started;
      await logApiCall(db, {
        provider: "smtp",
        operation: "sendEmail",
        status: "success",
        statusCode: 250,
        latencyMs: latency,
        message: `Sent message ${info.messageId || ""} to ${params.to}`,
      });
      return { sent: true, provider: "smtp", messageId: info.messageId || "" };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "SMTP delivery failed";
      await logApiCall(db, {
        provider: "smtp",
        operation: "sendEmail",
        status: "error",
        latencyMs: Date.now() - started,
        message: msg,
      });
      return {
        sent: false,
        provider: "smtp",
        error: msg,
      };
    }
  }

  return {
    sent: false,
    provider: "none",
    error:
      "No email provider API key configured. Add SMTP_USER/SMTP_PASS (e.g. Gmail App Password), RESEND_API_KEY, or BREVO_API_KEY in .env.local to dispatch live emails.",
  };
}
