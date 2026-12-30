"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import {
  Calendar,
  CheckCircle2,
  Copy,
  Globe2,
  Mail,
  MessageSquare,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { CountrySelector } from "@/components/i18n/CountrySelector";
import { useLocaleCurrency } from "@/components/i18n/LocaleCurrencyContext";
import { trackGa4Event } from "@/lib/analytics/ga4";
import {
  STUDIO_CONTACT,
  formatPhoneDisplay,
  formatTelHref,
  formatWhatsAppHref,
} from "@/lib/constants/contact";
import {
  SOVEREIGN_CURRENCIES,
  findCountryByAlpha2,
  type Country195Record,
} from "@/lib/constants/countries-195";
import { DEFAULT_COUNTRY, DEFAULT_CURRENCY } from "@/lib/constants/currency-config";
import { AGENCY_SERVICES } from "@/lib/constants/services";

const STANDARD_SERVICE_TITLES = [
  ...AGENCY_SERVICES.map((s) => s.title),
  "Custom Software Solution",
];

function ContactFormInner() {
  const searchParams = useSearchParams();
  const {
    country: globalCountry,
    currencyCode: globalCurrency,
    setCountryAndCurrency,
    setCurrencyCodeOnly,
  } = useLocaleCurrency();

  const [formStartedAt, setFormStartedAt] = useState<number>(0);

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [countryAlpha2, setCountryAlpha2] = useState<string>(DEFAULT_COUNTRY);
  const [callingCode, setCallingCode] = useState("+91");
  const [phoneLocal, setPhoneLocal] = useState("");
  const [projectType, setProjectType] = useState("Website Development");
  const [currency, setCurrency] = useState<string>(DEFAULT_CURRENCY);
  const [budgetRange, setBudgetRange] = useState("25,000 – 60,000");
  const [timeline, setTimeline] = useState("2–3 weeks");
  const [requirements, setRequirements] = useState("");
  const [additionalInfo, setAdditionalInfo] = useState("");
  const [consultationRequested, setConsultationRequested] = useState(false);
  const [consultationWindow, setConsultationWindow] = useState(
    "Morning (Your Local Timezone)"
  );
  const [honeypot, setHoneypot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copiedBrief, setCopiedBrief] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    inquiryCode: string;
    duplicatePrevented?: boolean;
    adminEmailSent: boolean;
    adminEmailProvider: string;
    emailConfirmationSent: boolean;
    emailProvider: string;
    summaryText: string;
  } | null>(null);

  useEffect(() => {
    setFormStartedAt(Date.now());
  }, []);

  // Keep synced with user's global selector unless explicitly overridden by URL query
  useEffect(() => {
    setCountryAlpha2(globalCountry.alpha2);
    setCallingCode(globalCountry.callingCode);
    setCurrency(globalCurrency);
  }, [globalCountry, globalCurrency]);

  useEffect(() => {
    const qType = searchParams.get("type");
    const qBudget = searchParams.get("budget");
    const qCurrency = searchParams.get("currency");
    const qTimeline = searchParams.get("timeline");
    const qConsult = searchParams.get("consultation");

    if (qType) setProjectType(qType);
    if (qBudget) setBudgetRange(qBudget);
    if (qCurrency) setCurrency(qCurrency.toUpperCase());
    if (qTimeline) setTimeline(qTimeline);
    if (qConsult === "true") setConsultationRequested(true);
  }, [searchParams]);

  const selectedCountry =
    findCountryByAlpha2(countryAlpha2) || findCountryByAlpha2(DEFAULT_COUNTRY)!;

  const handleCountrySelect = (c: Country195Record) => {
    setCountryAlpha2(c.alpha2);
    setCallingCode(c.callingCode);
    setCurrency(c.currencyCode);
    setCountryAndCurrency(c.alpha2, c.currencyCode);
  };

  const fullPhoneString = phoneLocal.trim().startsWith("+")
    ? phoneLocal.trim()
    : `${callingCode.trim()} ${phoneLocal.trim()}`.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedPhone = parsePhoneNumberFromString(
      fullPhoneString,
      selectedCountry.alpha2 as never
    );
    if (!parsedPhone || !parsedPhone.isValid()) {
      setError(
        `Please enter a valid international phone number for ${selectedCountry.name} (calling code ${selectedCountry.callingCode}).`
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          businessName,
          email,
          country: selectedCountry.name,
          countryAlpha2: selectedCountry.alpha2,
          phone: parsedPhone.number,
          projectType,
          requirements,
          budgetRange,
          currency,
          timeline,
          additionalInfo,
          consultationRequested,
          consultationWindow,
          honeypot,
          formStartedAt: formStartedAt || Date.now() - 2000,
        }),
      });

      let data: {
        error?: string;
        inquiryCode?: string;
        duplicatePrevented?: boolean;
        adminEmailSent?: boolean;
        adminEmailProvider?: string;
        emailConfirmationSent?: boolean;
        emailProvider?: string;
      } = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (!res.ok) {
        setError(data.error || "Please review your details and try again.");
      } else {
        const code = data.inquiryCode || `VA-${new Date().getUTCFullYear()}-0000`;
        const summaryText = [
          `Project Brief ${code}`,
          `Client: ${fullName}${businessName ? ` (${businessName})` : ""}`,
          `Email: ${email}`,
          `Phone/WhatsApp: ${parsedPhone.number}`,
          `Country: ${selectedCountry.name} (${selectedCountry.alpha2})`,
          `Service Required: ${projectType}`,
          `Estimated Budget: ${budgetRange} ${currency}`,
          `Timeline: ${timeline}`,
          consultationRequested
            ? `Consultation Requested: Yes (${consultationWindow})`
            : "",
          ``,
          `Project Description:`,
          requirements,
          additionalInfo ? `\nAdditional Notes:\n${additionalInfo}` : "",
        ]
          .filter(Boolean)
          .join("\n");

        trackGa4Event(
          "contact_form_submit",
          {
            currency,
            country: selectedCountry.alpha2,
            service: projectType,
            consultation: consultationRequested,
          },
          code
        );
        trackGa4Event(
          consultationRequested ? "book_consultation" : "generate_lead",
          { currency, country: selectedCountry.alpha2 },
          code
        );

        setConfirmation({
          inquiryCode: code,
          duplicatePrevented: Boolean(data.duplicatePrevented),
          adminEmailSent: Boolean(data.adminEmailSent),
          adminEmailProvider: data.adminEmailProvider || "none",
          emailConfirmationSent: Boolean(data.emailConfirmationSent),
          emailProvider: data.emailProvider || "none",
          summaryText,
        });
      }
    } catch {
      setError("Network error submitting inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const mailtoSubject = encodeURIComponent(
      `[${confirmation.inquiryCode}] Project Brief: ${projectType} — ${fullName}`
    );
    const mailtoBody = encodeURIComponent(confirmation.summaryText);

    return (
      <div className="border border-sage/50 bg-charcoal-deep p-8 md:p-12">
        <div className="flex items-center gap-3 text-sage">
          <CheckCircle2 className="h-7 w-7" />
          <span className="font-mono text-xs uppercase tracking-[0.2em]">
            {confirmation.duplicatePrevented
              ? "Existing Inquiry Already Logged"
              : "Inquiry Logged & Admin Notified"}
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

        <div className="mt-4 space-y-2 text-sm text-ash">
          <p>
            {confirmation.adminEmailSent
              ? `Your complete project brief was emailed directly to our developer desk (${STUDIO_CONTACT.email}) via ${confirmation.adminEmailProvider}.`
              : `Your brief has been securely stored in the studio database and flagged for our studio team (${STUDIO_CONTACT.email}).`}
          </p>
          {confirmation.emailConfirmationSent && (
            <p className="text-sage">
              A confirmation copy was also dispatched to {email}.
            </p>
          )}
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          {!confirmation.adminEmailSent && (
            <a
              href={`mailto:${STUDIO_CONTACT.email}?subject=${mailtoSubject}&body=${mailtoBody}`}
              className="inline-flex min-h-[44px] items-center gap-2 bg-sage px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-charcoal hover:bg-cream"
            >
              <Mail className="h-3.5 w-3.5" /> Send Copy Directly to Studio Email
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(confirmation.summaryText).catch(() => {});
              setCopiedBrief(true);
              setTimeout(() => setCopiedBrief(false), 2500);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 border border-cream/25 px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-cream hover:border-sage hover:text-sage"
          >
            <Copy className="h-3.5 w-3.5" />
            {copiedBrief ? "Brief Copied" : "Copy Brief Summary"}
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmation(null);
              setFullName("");
              setRequirements("");
              setAdditionalInfo("");
              setFormStartedAt(Date.now());
            }}
            className="min-h-[44px] border border-cream/25 px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-cream hover:border-sage hover:text-sage"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 border border-cream/15 bg-charcoal-deep p-6 md:p-10"
    >
      {/* Hidden Honeypot */}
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
          <label
            htmlFor="brief-fullname"
            className="block font-mono text-xs uppercase tracking-wider text-ash"
          >
            Full Name *
          </label>
          <input
            id="brief-fullname"
            required
            minLength={2}
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="brief-business"
            className="block font-mono text-xs uppercase tracking-wider text-ash"
          >
            Company / Business Name *
          </label>
          <input
            id="brief-business"
            required
            minLength={2}
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Your company or startup"
            className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="brief-email"
            className="block font-mono text-xs uppercase tracking-wider text-ash"
          >
            Email Address *
          </label>
          <input
            id="brief-email"
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          />
        </div>

        <CountrySelector
          id="brief-country-selector"
          label="Country *"
          valueAlpha2={selectedCountry.alpha2}
          onSelect={handleCountrySelect}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="brief-phone"
            className="block font-mono text-xs uppercase tracking-wider text-ash"
          >
            Phone Number ({selectedCountry.flag} {selectedCountry.callingCode}) *
          </label>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              aria-label="International calling code"
              value={callingCode}
              onChange={(e) => setCallingCode(e.target.value)}
              className="w-24 shrink-0 border border-cream/20 bg-charcoal px-3 py-3 text-center font-mono text-sm text-sage focus:border-sage focus:outline-none"
            />
            <input
              id="brief-phone"
              required
              type="tel"
              value={phoneLocal}
              onChange={(e) => setPhoneLocal(e.target.value)}
              placeholder="Phone number"
              className="min-w-0 flex-1 border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
            />
          </div>
          <p className="mt-1 font-mono text-[10px] text-ash">
            Calling code auto-suggested for {selectedCountry.name}; editable manually.
          </p>
        </div>

        <div>
          <label
            htmlFor="brief-project-type"
            className="block font-mono text-xs uppercase tracking-wider text-ash"
          >
            Service Required *
          </label>
          <select
            id="brief-project-type"
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
            className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          >
            {STANDARD_SERVICE_TITLES.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
            {!STANDARD_SERVICE_TITLES.includes(projectType) && (
              <option value={projectType}>{projectType}</option>
            )}
          </select>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div>
          <label
            htmlFor="brief-currency"
            className="block font-mono text-xs uppercase tracking-wider text-ash"
          >
            Preferred Currency *
          </label>
          <select
            id="brief-currency"
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value);
              setCurrencyCodeOnly(e.target.value);
            }}
            className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 font-mono text-sm text-cream focus:border-sage focus:outline-none"
          >
            {SOVEREIGN_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="brief-budget"
            className="block font-mono text-xs uppercase tracking-wider text-ash"
          >
            Budget ({currency}) *
          </label>
          <select
            id="brief-budget"
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          >
            {currency === "INR" ? (
              <>
                <option value="Under 25,000">Under ₹25,000 INR</option>
                <option value="25,000 – 60,000">₹25,000 – ₹60,000 INR</option>
                <option value="60,000 – 1,20,000">₹60,000 – ₹1,20,000 INR</option>
                <option value="1,20,000 – 3,00,000">₹1,20,000 – ₹3,00,000 INR</option>
                <option value="3,00,000+">₹3,00,000+ INR</option>
              </>
            ) : (
              <>
                <option value="Under 300">Under 300 {currency}</option>
                <option value="300 – 750">300 – 750 {currency}</option>
                <option value="750 – 1,500">750 – 1,500 {currency}</option>
                <option value="1,500 – 3,600">1,500 – 3,600 {currency}</option>
                <option value="3,600+">3,600+ {currency}</option>
              </>
            )}
            {![
              "Under 25,000",
              "25,000 – 60,000",
              "60,000 – 1,20,000",
              "1,20,000 – 3,00,000",
              "3,00,000+",
              "Under 300",
              "300 – 750",
              "750 – 1,500",
              "1,500 – 3,600",
              "3,600+",
            ].includes(budgetRange) && (
              <option value={budgetRange}>{budgetRange} (From Estimator)</option>
            )}
          </select>
        </div>

        <div>
          <label
            htmlFor="brief-timeline"
            className="block font-mono text-xs uppercase tracking-wider text-ash"
          >
            Expected Timeline *
          </label>
          <select
            id="brief-timeline"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
          >
            <option value="2–3 weeks">2–3 weeks (Website)</option>
            <option value="4–6 weeks">4–6 weeks (Store / App)</option>
            <option value="7–12 weeks">7–12 weeks (Platform)</option>
            <option value="Flexible / Phased">Flexible / Phased</option>
            {timeline.startsWith("~") && (
              <option value={timeline}>{timeline} (From Estimator)</option>
            )}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="brief-requirements"
          className="block font-mono text-xs uppercase tracking-wider text-ash"
        >
          Project Description &amp; Requirements *
        </label>
        <textarea
          id="brief-requirements"
          required
          minLength={3}
          rows={4}
          value={requirements}
          onChange={(e) => setRequirements(e.target.value)}
          placeholder="Describe your business objectives, key workflows, required integrations, or challenges with an existing site..."
          className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
        />
      </div>

      {/* Free Consultation Booking Toggle */}
      <div className="border border-cream/10 bg-charcoal p-4">
        <label className="flex cursor-pointer items-center gap-3 text-xs text-cream">
          <input
            type="checkbox"
            checked={consultationRequested}
            onChange={(e) => setConsultationRequested(e.target.checked)}
            className="h-4 w-4 accent-sage"
          />
          <Calendar className="h-4 w-4 text-sage" />
          <span className="font-mono uppercase tracking-wider">
            Book a Free 30-Minute Architecture Consultation alongside this brief
          </span>
        </label>
        {consultationRequested && (
          <div className="mt-3 pl-7">
            <label
              htmlFor="consult-window"
              className="block font-mono text-[10px] uppercase text-ash"
            >
              Preferred Time Window
            </label>
            <select
              id="consult-window"
              value={consultationWindow}
              onChange={(e) => setConsultationWindow(e.target.value)}
              className="mt-1.5 w-full border border-cream/20 bg-charcoal-deep px-3 py-2 text-xs text-cream sm:w-80"
            >
              <option value="Morning (Your Local Timezone)">
                Morning (Your Local Timezone)
              </option>
              <option value="Afternoon (Your Local Timezone)">
                Afternoon (Your Local Timezone)
              </option>
              <option value="Evening (IST)">
                Evening (IST)
              </option>
            </select>
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="brief-additional"
          className="block font-mono text-xs uppercase tracking-wider text-ash"
        >
          Additional Information / Reference URLs (Optional)
        </label>
        <textarea
          id="brief-additional"
          rows={2}
          value={additionalInfo}
          onChange={(e) => setAdditionalInfo(e.target.value)}
          placeholder="Current website URL, brand guidelines, or target launch date..."
          className="mt-2 w-full min-w-0 truncate border border-cream/20 bg-charcoal px-4 py-3 text-sm text-cream focus:border-sage focus:outline-none"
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
          <ShieldCheck className="h-4 w-4 shrink-0 text-sage" /> Base currency: INR (₹) ·
          Protected against spam &amp; duplicates ·{" "}
          <Link href="/privacy-policy" className="text-sage hover:underline">
            Privacy Policy
          </Link>
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="min-h-[46px] w-full bg-sage px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-cream disabled:opacity-50 sm:w-auto"
        >
          {submitting
            ? "Sending Brief..."
            : consultationRequested
            ? "Book a Free Consultation"
            : "Start Your Project"}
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
          Start Your Project · Book a Free Consultation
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
                <Mail className="h-3.5 w-3.5" /> Direct Studio Contact (India)
              </p>
              <div className="mt-3 space-y-2.5 text-sm">
                <a
                  href={`mailto:${email}`}
                  className="block break-all text-cream/90 underline-offset-4 hover:text-sage hover:underline"
                >
                  {email}
                </a>
                <a
                  href={formatTelHref(primaryPhone)}
                  className="inline-flex items-center gap-2 font-mono text-xs text-sage underline-offset-4 hover:text-cream hover:underline"
                >
                  <Phone className="h-3.5 w-3.5" /> {formatPhoneDisplay(primaryPhone)}
                </a>
              </div>
              {whatsapp && (
                <a
                  href={formatWhatsAppHref(whatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 border border-sage/40 px-4 py-2 font-mono text-xs text-sage hover:bg-sage hover:text-charcoal"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> WhatsApp Consultation
                </a>
              )}
              {STUDIO_CONTACT.instagram && (
                <a
                  href={STUDIO_CONTACT.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 border border-earth/50 px-4 py-2 font-mono text-xs text-earth-light transition-colors hover:border-sage hover:text-sage"
                >
                  Instagram · @valence.digital_
                </a>
              )}
            </div>

            <div className="border border-cream/15 bg-charcoal-deep p-6">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-earth-light">
                <Globe2 className="h-3.5 w-3.5" /> How We Work
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-cream/85">
                <li>India-based studio, working with clients remotely</li>
                <li>Websites from ₹25,000, quoted in INR after a free consultation</li>
                <li>Most business websites ready in about 2–3 weeks</li>
                <li>
                  Call or WhatsApp:{" "}
                  <a
                    href={formatTelHref(primaryPhone)}
                    className="text-sage underline-offset-4 hover:text-cream hover:underline"
                  >
                    {formatPhoneDisplay(primaryPhone)}
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
