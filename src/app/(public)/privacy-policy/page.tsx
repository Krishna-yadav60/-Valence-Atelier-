import type { Metadata } from "next";
import Link from "next/link";
import { STUDIO_CONTACT, formatTelHref } from "@/lib/constants/contact";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Valence Atelier collects, uses, protects, and retains personal data, inquiry submissions, cookies, analytics, and payment records under Indian and international privacy standards.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-charcoal pt-28 pb-20 text-cream sm:pb-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-sage">
          Legal & Data Governance · Last Updated: December 30, 2026
        </p>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-editorial sm:text-5xl">
          Privacy Policy
        </h1>

        <div className="mt-6 border border-earth/50 bg-charcoal-deep p-4 text-xs leading-relaxed text-cream/85">
          <strong className="text-earth-light">Review Notice:</strong> This policy is
          drafted for an India-based digital engineering studio. Before commercial
          publication, confirm legal entity details{" "}
          <span className="font-mono text-sage">
            [To Be Confirmed: Legal Entity Name &amp; Registered Office Address]
          </span>{" "}
          with a qualified Indian legal professional.
        </div>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-cream/85">
          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              1. Information Collected &amp; Personal Data
            </h2>
            <p>
              When you browse Valence Atelier or interact with our website, we may collect
              details you voluntarily submit—including your full name, company or business
              name, email address, international phone or WhatsApp number, country,
              preferred currency, and project scope description.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              2. Contact Form Data &amp; Consultation Enquiries
            </h2>
            <p>
              Submissions made through our Start Your Project or Consultation forms are
              validated server-side and recorded in our studio database alongside a unique
              reference code to respond to your request, prepare tailored proposals, and
              coordinate calls across your local time zone.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              3. Cookies &amp; Consent Controls
            </h2>
            <p>
              Essential cookies and browser storage maintain your selected country and
              display currency preference (defaulting to India / INR ₹), CSRF/anti-spam
              protections, and authenticated administrative sessions. Optional analytics
              and marketing categories remain disabled unless you explicitly choose{" "}
              <strong className="text-cream">Accept All</strong> or enable them in{" "}
              <strong className="text-cream">Customise Preferences</strong>.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              4. Google Analytics 4 &amp; Usage Telemetry
            </h2>
            <p>
              If enabled via your cookie consent preferences and configured by the studio
              operator, Google Analytics 4 measures anonymised page views, navigation
              paths, CTA engagement, and enquiry funnel steps. You may revoke analytics
              consent at any time via the Cookie Preferences link in the website footer.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              5. Payment Processing
            </h2>
            <p>
              Project deposits or milestone payments initiated via our Checkout page are
              processed through integrated payment gateways (Razorpay or Stripe when
              configured). Valence Atelier does not store raw credit/debit card numbers,
              CVVs, or banking PINs on its servers; only verified order codes, INR base
              amounts, transaction currency, and gateway receipt identifiers are recorded
              for accounting and invoicing.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              6. Third-Party Services &amp; Data Transfers
            </h2>
            <p>
              Where configured, we use trusted infrastructure providers strictly as needed
              to deliver requested services—including transactional email providers (SMTP /
              Resend / Brevo), cloud databases (PostgreSQL / SQLite), exchange-rate feeds,
              and payment processors—subject to confidentiality and security safeguards. We
              do not sell your personal information.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              7. Data Usage, Storage, Protection &amp; Retention
            </h2>
            <p>
              Enquiry and project records are used solely to evaluate, quote, deliver, and
              support contracted digital engineering services and comply with Indian tax and
              accounting obligations. We protect data with HTTPS transport encryption,
              parameterized SQL queries, strict server-side secret isolation, and regular
              access-restricted backups. Enquiry records are retained only as long as
              necessary for active communication, legal compliance, or until deletion is
              requested.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              8. Your Rights &amp; Policy Updates
            </h2>
            <p>
              Under applicable data protection laws—including India&apos;s Digital Personal
              Data Protection (DPDP) Act and international equivalents (UK/EU GDPR,
              CCPA)—you may request access, correction, export, or deletion of your
              personal information, or withdraw consent at any time. Material updates to
              this policy will be posted on this page with a revised update date.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-xl font-bold text-cream">
              9. Privacy Contact Information
            </h2>
            <p>
              For data access, correction, or privacy requests, contact{" "}
              <a
                href={`mailto:${STUDIO_CONTACT.email}`}
                className="text-sage underline underline-offset-4 hover:text-cream"
              >
                {STUDIO_CONTACT.email}
              </a>{" "}
              or call{" "}
              <a
                href={formatTelHref(STUDIO_CONTACT.phone)}
                className="text-sage underline underline-offset-4 hover:text-cream"
              >
                {STUDIO_CONTACT.phone}
              </a>
              . Also review our{" "}
              <Link
                href="/terms-and-conditions"
                className="text-sage underline underline-offset-4 hover:text-cream"
              >
                Terms &amp; Conditions
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
