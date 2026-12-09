"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Globe2, Mail, MessageSquare, Phone, ShieldCheck } from "lucide-react";
import { STUDIO_CONTACT, formatTelHref } from "@/lib/constants/contact";
import { GLOBAL_MARKETS } from "@/lib/constants/markets";
import { AGENCY_SERVICES } from "@/lib/constants/services";

function ContactFormInner() {
  const searchParams = useSearchParams();
  const [formStartedAt] = useState<number>(() => Date.now());

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("United States");
  const [phone, setPhone] = useState("");
  const [projectType, setProjectType] = useState("Website Development");
  const [currency, setCurrency] = useState("USD");
  const [budgetRange, setBudgetRange] = useState("10,000 – 25,000");
  const [timeline, setTimeline] = useState("6–10 weeks");
  const [requirements, setRequirements] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    inquiryCode: string;
    emailConfirmationSent: boolean;
    emailProvider: string;
  } | null>(null);

  useEffect(() => {
    const qType = searchParams.get("type");
    const qBudget = searchParams.get("budget");
    const qCurrency = searchParams.get("currency");
    const qTimeline = searchParams.get("timeline");

    if (qType) setProjectType(qType);
    if (qBudget) setBudgetRange(qBudget);
    if (qCurrency) setCurrency(qCurrency);
    if (qTimeline) setTimeline(qTimeline);
  }, [searchParams]);

  const activeMarket =
    GLOBAL_MARKETS.find((m) => m.name === country) || GLOBAL_MARKETS[0];

  const handleCountryChange = (newCountry: string) => {
    setCountry(newCountry);
    const m = GLOBAL_MARKETS.find((item) => item.name === newCountry);
    if (m) setCurrency(m.currency);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          businessName,
          email,
          country,
          phone,
          projectType,
          requirements,
          budgetRange,
          currency,
          timeline,
          additionalInfo,
          honeypot,
          formStartedAt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please check all required fields.");
      } else {
        setConfirmation({
          inquiryCode: data.inquiryCode,
          emailConfirmationSent: Boolean(data.emailConfirmationSent),
          emailProvider: data.emailProvider || "none",
        });
      }
    } catch {
      setError("Network error submitting inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="border border-sage/50 bg-charcoal-deep p-8 md:p-12">
        <div className="flex items-center gap-3 text-sage">
          <CheckCircle2 className="h-7 w-7" />
          <span className="font-mono text-xs uppercase tracking-[0.2em]">
            Inquiry Logged & Admin Notified
          </span>
        </div>
        <h2 className="mt-4 font-display text-3xl font-bold text-cream">
          Thank you, {fullName}. Your brief is in review.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-cream/80">
          Reference Code:{" "}
          <span className="border border-earth bg-charcoal px-2.5 py-1 font-mono text-sage">
            {confirmation.inquiryCode}
          </span>
        </p>
        <p className="mt-4 text-sm text-ash">
          {confirmation.emailConfirmationSent
            ? `An automated confirmation email was dispatched to ${email} via ${confirmation.emailProvider}.`
            : `Your inquiry has been securely saved to our studio database and flagged for immediate admin review. (Automated confirmation emails activate once Resend or Brevo API keys are configured.)`}
        </p>
        <button
          type="button"
          onClick={() => {
            setConfirmation(null);
            setFullName("");
            setRequirements("");
          }}
          className="mt-8 border border-cream/25 px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-cream hover:border-sage hover:text-sage"
        >
          Submit Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 border border-cream/15 bg-charcoal-deep p-6 md:p-10"
    >
      {/* Hidden Honeypot against automated bots */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="company_website_hp">Leave empty</label>
        <input
          id="company_website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Full Name *
          </label>
          <input
            required
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Jordan Vance"
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Business / Organization Name
          </label>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Meridian Ventures Ltd"
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Work Email *
          </label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="jordan@company.com"
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          />
        </div>
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Phone / WhatsApp (Optional)
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+1 415 555 0140"
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Country / Primary Market *
          </label>
          <select
            value={country}
            onChange={(e) => handleCountryChange(e.target.value)}
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          >
            {GLOBAL_MARKETS.map((m) => (
              <option key={m.code} value={m.name}>
                {m.name} ({m.currency})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Project Type *
          </label>
          <select
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          >
            {AGENCY_SERVICES.map((svc) => (
              <option key={svc.id} value={svc.title}>
                {svc.title}
              </option>
            ))}
            <option value="Custom Software Solution">Custom Software Solution</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Currency *
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 font-mono text-sm text-cream focus:border-sage focus:outline-none"
          >
            {["USD", "GBP", "EUR", "CAD", "AUD", "AED", "SGD"].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Estimated Budget ({currency}) *
          </label>
          <select
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          >
            <option value="3,500 – 8,000">3,500 – 8,000 {currency}</option>
            <option value="8,000 – 18,000">8,000 – 18,000 {currency}</option>
            <option value="18,000 – 35,000">18,000 – 35,000 {currency}</option>
            <option value="35,000 – 75,000+">35,000 – 75,000+ {currency}</option>
            {budgetRange.includes("–") &&
              ![
                "3,500 – 8,000",
                "8,000 – 18,000",
                "18,000 – 35,000",
                "35,000 – 75,000+",
              ].includes(budgetRange) && (
                <option value={budgetRange}>{budgetRange} (From Estimator)</option>
              )}
          </select>
        </div>

        <div>
          <label className="block font-mono text-xs uppercase tracking-wider text-ash">
            Expected Timeline *
          </label>
          <select
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          >
            <option value="3–5 weeks">3–5 weeks (Focused)</option>
            <option value="6–10 weeks">6–10 weeks (Core Build)</option>
            <option value="10–18 weeks">10–18 weeks (Platform)</option>
            <option value="Flexible / Phased">Flexible / Phased</option>
            {timeline.startsWith("~") && (
              <option value={timeline}>{timeline} (From Estimator)</option>
            )}
          </select>
        </div>
      </div>

      <div>
        <label className="block font-mono text-xs uppercase tracking-wider text-ash">
          Website or Application Requirements *
        </label>
        <textarea
          required
          rows={4}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Describe your business objectives, key user workflows, required integrations, or challenges with an existing site..."
          className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
        />
      </div>

      <div>
        <label className="block font-mono text-xs uppercase tracking-wider text-ash">
          Additional Information / Reference URLs
        </label>
        <textarea
          rows={2}
          value={additionalInfo}
          onChange={(e) => setAdditionalInfo(e.target.value)}
          placeholder="Current website URL, brand guidelines, or target launch date..."
          className="mt-2 w-full border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="border border-red-500/50 bg-red-950/30 px-4 py-3 text-xs text-red-200"
        >
          {error}
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 border-t border-cream/10 pt-6 sm:flex-row sm:items-center">
        <p className="flex items-center gap-2 font-mono text-[11px] text-ash">
          <ShieldCheck className="h-4 w-4 shrink-0 text-sage" /> Protected against spam · Local desk:{" "}
          {activeMarket.timezone}
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-sage px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-cream disabled:opacity-50 sm:w-auto"
        >
          {submitting ? "Logging Brief..." : "Submit Project Brief"}
        </button>
      </div>
    </form>
  );
}

export default function ContactPage() {
  const email = STUDIO_CONTACT.email;
  const whatsapp = STUDIO_CONTACT.whatsapp;
  const primaryPhone = STUDIO_CONTACT.phone;

  return (
    <div className="bg-charcoal pt-28 pb-20 text-cream sm:pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-sage">
          Start Your Project · Global Intake
        </p>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-editorial sm:text-4xl md:text-6xl">
          Tell Us What You Are{" "}
          <span className="font-serif font-normal italic text-earth-light">
            Building Next
          </span>
        </h1>

        <div className="mt-10 grid gap-8 sm:mt-12 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-8">
            <Suspense
              fallback={
                <div className="border border-cream/15 bg-charcoal-deep p-8 text-sm text-ash">
                  Loading intake form...
                </div>
              }
            >
              <ContactFormInner />
            </Suspense>
          </div>

          <aside className="min-w-0 space-y-6 lg:col-span-4">
            <div className="border border-cream/15 bg-charcoal-deep p-6">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
                <Mail className="h-3.5 w-3.5" /> Direct Studio Desk
              </p>
              <div className="mt-3 space-y-2.5 text-sm">
                <a
                  href={`mailto:${email}`}
                  className="block break-all text-cream/90 underline-offset-4 hover:text-sage hover:underline"
                >
                  {email}
                </a>
                <a
                  href={`tel:${primaryPhone.replace(/[^+\d]/g, "")}`}
                  className="inline-flex items-center gap-2 font-mono text-xs text-sage underline-offset-4 hover:text-cream hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" /> {primaryPhone}
                </a>
              </div>
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 border border-sage/40 px-4 py-2 font-mono text-xs text-sage hover:bg-sage hover:text-charcoal"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> WhatsApp Consultation
                </a>
              )}
            </div>

            <div className="border border-cream/15 bg-charcoal-deep p-6">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-earth-light">
                <Globe2 className="h-3.5 w-3.5" /> Regional Coverage
              </p>
              <ul className="mt-4 space-y-2.5 font-mono text-xs text-cream/80">
                {GLOBAL_MARKETS.slice(0, 9).map((m) => (
                  <li
                    key={m.code}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-cream/5 pb-2"
                  >
                    <span>{m.name}</span>
                    <a
                      href={`tel:${m.phoneDisplay.replace(/[^+\d]/g, "")}`}
                      className="text-sage underline-offset-4 hover:text-cream hover:underline"
                    >
                      {m.phoneDisplay}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
