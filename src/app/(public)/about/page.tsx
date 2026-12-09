import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us — Studio Philosophy & Global Engineering",
  description:
    "Why Valence Atelier rejects predefined templates in favor of tailored digital architecture built around your business, brand, and international markets.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="bg-charcoal pt-28 pb-20 text-cream sm:pb-24">
      <section className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-sage">
          Studio Manifesto · Global Digital Engineering
        </p>
        <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-editorial sm:text-4xl md:text-6xl">
          Every Business Deserves Technology{" "}
          <span className="font-serif font-normal italic text-earth-light">
            Designed Around Its Individual Needs.
          </span>
        </h1>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-cream/85">
          Most agencies sell speed by squeezing your company into recycled templates. At
          Valence Atelier, we unite creative studio taste with senior full-stack
          engineering—crafting bespoke websites, software platforms, mobile apps, and AI
          automation tailored to your market, currency, and commercial goals.
        </p>

        <div className="mt-16 grid gap-8 md:grid-cols-2">
          <div className="border border-cream/15 bg-charcoal-deep p-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-sage">
              01 · Our Vision
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold">
              Eliminate Generic Digital Mediocrity Worldwide
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/80">
              Whether a hospitality group in London, a healthcare practice in Toronto, or
              a SaaS startup in Singapore, ambitious businesses deserve software and web
              experiences that command instant authority and convert effortlessly.
            </p>
          </div>

          <div className="border border-cream/15 bg-charcoal-deep p-8">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-earth-light">
              02 · Our Mission
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold">
              Bridge Creative Craft, Engineering Rigor & Automation
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/80">
              We pair expressive 3D and editorial typography with clean relational
              databases, automated business workflows, and transparent international
              collaboration—delivering systems built to endure.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-20 border-y border-charcoal/15 bg-cream py-20 text-charcoal">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-earth">
            03 · Development Philosophy & Commitment to Quality
          </p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {[
              {
                title: "Zero Template Compromises",
                desc: "Every layout, interactive 3D moment, and backend workflow is designed specifically around your product requirements and brand identity.",
              },
              {
                title: "Measurable Performance & Security",
                desc: "Strict input validation, HTTPS hygiene, SSRF-safe server pipelines, and mobile Core Web Vitals optimization are standard—not paid add-ons.",
              },
              {
                title: "Transparent Global Partnership",
                desc: "Multi-currency proposals (USD, GBP, EUR, CAD, AUD, AED, SGD), clear sprint milestones, and honest technical guidance at every stage.",
              },
            ].map((item) => (
              <div key={item.title} className="border-t border-charcoal/20 pt-5">
                <h3 className="font-display text-xl font-bold">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/80">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-6xl px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 border border-earth/40 bg-charcoal-deep p-8 md:flex-row md:items-center md:p-10">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-sage">
              Your vision. Our creativity.
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold md:text-3xl">
              Ready to architect something unmistakable?
            </h2>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-3 bg-sage px-7 py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-cream"
          >
            Start Your Project <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
