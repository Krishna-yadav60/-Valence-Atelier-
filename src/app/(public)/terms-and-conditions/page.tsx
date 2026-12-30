import type { Metadata } from "next";
import Link from "next/link";
import { STUDIO_CONTACT, formatTelHref } from "@/lib/constants/contact";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Commercial engagement terms, bespoke project scoping, INR base pricing, milestone payments, refunds, intellectual property, and dispute resolution for Valence Atelier.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsAndConditionsPage() {
  return (
    <div className="bg-charcoal pt-28 pb-20 text-cream sm:pb-24">
      <div className="mx-auto max-w-4xl px-5 sm:px-6 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-sage">
          Commercial Terms · Last Updated: December 30, 2026
        </p>
        <h1 className="mt-4 font-display text-3xl font-extrabold tracking-editorial sm:text-5xl">
          Terms &amp; Conditions
        </h1>

        <div className="mt-6 border border-earth/50 bg-charcoal-deep p-4 text-xs leading-relaxed text-cream/85">
          <strong className="text-earth-light">Review Notice:</strong> These Terms &amp;
          Conditions are drafted for an India-based digital engineering studio. Confirm
          registered entity details{" "}
          <span className="font-mono text-sage">
            [To Be Confirmed: Legal Entity Name, GSTIN (if applicable) &amp; Jurisdiction City]
          </span>{" "}
          with a qualified Indian legal professional prior to commercial launch.
        </div>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-cream/85">
          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              1. Website Usage
            </h2>
            <p>
              By accessing the Valence Atelier website, interactive architectural estimator,
              or sandbox checkout portal, you agree to use the platform lawfully without
              automated scraping, abusive traffic, unauthorized intrusion attempts, or
              retransmission of proprietary materials.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              2. Services Offered
            </h2>
            <p>
              Valence Atelier provides bespoke website development, e-commerce engineering,
              web application development, iOS &amp; Android application development, SaaS
              architecture, AI workflow integration, UI/UX design, website redesigns, and
              business automation tailored to individual client specifications.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              3. Project Enquiries &amp; Preliminary Estimates
            </h2>
            <p>
              Submitting a project brief or generating a preliminary range through our
              estimator initiates a technical discovery review and does not form a binding
              engineering contract. Formal deliverables, acceptance criteria, and commercial
              commitments take effect only upon execution of a signed Statement of Work (SOW).
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              4. Pricing &amp; International Currency Quoting
            </h2>
            <p>
              Valence Atelier accounts and prices all base packages in{" "}
              <strong className="text-cream">Indian Rupees (INR ₹)</strong>. For
              international convenience across 195 countries, indicative conversions may be
              displayed using live external exchange rates; unless a fixed foreign-currency
              invoice is expressly agreed in an executed SOW, INR base figures govern final
              accounting. Applicable Indian GST or international withholding rules are
              detailed on formal invoices{" "}
              <span className="font-mono text-sage">[To Be Confirmed: Tax Registration]</span>.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              5. Payments &amp; Milestones
            </h2>
            <p>
              Engagements are structured around verifiable engineering milestones (for
              example: Discovery Sprint, Architecture &amp; Staging Build, Production Launch)
              processed through authorized payment gateways (Razorpay or Stripe) or bank
              wire transfer. No live charges are executed from this portal while Sandbox
              verification mode is active.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              6. Refunds &amp; Cancellations
            </h2>
            <p>
              Clients may cancel upcoming unstarted milestones with written notice.
              Completed discovery sprints, delivered design specifications, third-party
              software licenses provisioned on the client&apos;s behalf, and engineering hours
              already rendered up to the date of written cancellation notice remain billable;
              any unearned advance balance above delivered milestone work will be refunded to
              the original payment instrument within 7–14 business days subject to gateway
              settlement timelines.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              7. Project Timelines &amp; Client Responsibilities
            </h2>
            <p>
              Delivery timelines depend on prompt access to brand assets, copy, third-party
              API credentials, domain DNS panels, and timely milestone sign-offs. Delays in
              client feedback or external vendor approvals extend delivery dates
              proportionally without penalty to the studio.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              8. Intellectual Property &amp; Website Content
            </h2>
            <p>
              Upon full settlement of applicable milestone invoices, bespoke client-specific
              source code, UI compositions, and deliverables specified in the SOW assign to
              the client, excluding Valence Atelier&apos;s preexisting utility libraries,
              open-source dependencies under their respective licenses, and site showcase
              content belonging solely to Valence Atelier.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              9. Third-Party Services &amp; Limitation of Liability
            </h2>
            <p>
              Where client projects integrate third-party APIs (cloud hosting, payment
              processors, analytics, email providers, or AI models), availability is governed
              by those providers&apos; terms and SLAs. To the maximum extent permitted under
              applicable Indian law, Valence Atelier&apos;s aggregate liability relating to a
              given engagement shall not exceed the fees actually paid by the client under the
              relevant SOW in the preceding three months.
            </p>
          </section>

          <section className="space-y-2 border-b border-cream/10 pb-6">
            <h2 className="font-display text-xl font-bold text-cream">
              10. Governing Law &amp; Dispute Resolution
            </h2>
            <p>
              These Terms are governed by the laws of India. Parties agree to attempt good-faith
              written resolution within 15 business days before referring unresolved disputes
              to competent courts in{" "}
              <span className="font-mono text-sage">
                [To Be Confirmed: Mumbai / Bengaluru / Jurisdiction City], India
              </span>
              .
            </p>
          </section>

          <section className="space-y-2 pb-4">
            <h2 className="font-display text-xl font-bold text-cream">
              11. Contact Information
            </h2>
            <p>
              Questions regarding commercial terms or active milestones may be addressed to{" "}
              <a
                href={`mailto:${STUDIO_CONTACT.email}`}
                className="text-sage underline underline-offset-4 hover:text-cream"
              >
                {STUDIO_CONTACT.email}
              </a>{" "}
              or{" "}
              <a
                href={formatTelHref(STUDIO_CONTACT.phone)}
                className="text-sage underline underline-offset-4 hover:text-cream"
              >
                {STUDIO_CONTACT.phone}
              </a>
              . Also review our{" "}
              <Link
                href="/privacy-policy"
                className="text-sage underline underline-offset-4 hover:text-cream"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
