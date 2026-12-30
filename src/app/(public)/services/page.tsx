import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PriceRangeDisplay } from "@/components/public/PriceRangeDisplay";
import { AGENCY_SERVICES, SEO_LANDING_PAGES } from "@/lib/constants/services";

export const metadata: Metadata = {
  title: "Services — Custom Web, Mobile, SaaS & AI Automation",
  description:
    "Explore nine bespoke digital engineering disciplines—custom websites, e-commerce, web & mobile applications, SaaS platforms, AI integration, UI/UX, redesigns, and business automation.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <div className="bg-charcoal pt-28 pb-20 text-cream sm:pb-24">
      <section className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.22em] text-sage">
          Capabilities & Engineering Scope
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-3xl font-extrabold leading-tight tracking-editorial sm:text-4xl md:text-6xl">
          Technology Built Around{" "}
          <span className="font-serif font-normal italic text-earth-light">
            Your Individual Objectives
          </span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/80">
          Every engagement is architected from scratch around your industry, brand
          positioning, target markets, and commercial metrics. No rigid templates.
        </p>

        {/* International Market Entry Links */}
        <div className="mt-10 flex flex-wrap gap-3 border-y border-cream/10 py-5">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-ash self-center mr-2">
            Regional Specialties:
          </span>
          {SEO_LANDING_PAGES.map((p) => (
            <Link
              key={p.slug}
              href={`/services/${p.slug}`}
              className="inline-flex items-center gap-2 border border-earth/50 bg-charcoal-deep px-4 py-2 font-mono text-xs text-cream transition-colors hover:border-sage hover:text-sage"
            >
              {p.marketFocus} <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>

        <div className="mt-16 space-y-10">
          {AGENCY_SERVICES.map((svc, idx) => {
            const isAlt = idx % 2 === 1;
            return (
              <article
                key={svc.id}
                className={`border p-8 md:p-10 ${
                  isAlt
                    ? "border-charcoal/15 bg-cream text-charcoal"
                    : "border-cream/15 bg-charcoal-deep text-cream"
                }`}
              >
                <div className="grid gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          isAlt ? "text-earth" : "text-sage"
                        }`}
                      >
                        {svc.indexNumber}
                      </span>
                      <span
                        className={`border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          isAlt
                            ? "border-charcoal/25 text-charcoal/80"
                            : "border-cream/20 text-ash"
                        }`}
                      >
                        {svc.complexity}
                      </span>
                    </div>

                    <h2 className="mt-4 font-display text-3xl font-bold">
                      {svc.title}
                    </h2>
                    <p
                      className={`mt-2 font-serif text-lg italic ${
                        isAlt ? "text-earth" : "text-earth-light"
                      }`}
                    >
                      {svc.tagline}
                    </p>
                    <p
                      className={`mt-4 text-sm leading-relaxed ${
                        isAlt ? "text-charcoal/80" : "text-cream/80"
                      }`}
                    >
                      {svc.description}
                    </p>

                    <div className="mt-5 border-t border-current/10 pt-4">
                      <PriceRangeDisplay
                        minInr={svc.baseInrMin}
                        maxInr={svc.baseInrMax}
                        compact
                        variant={isAlt ? "light" : "dark"}
                      />
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link
                        href={`/contact?type=${encodeURIComponent(svc.title)}`}
                        className={`inline-flex min-h-[44px] items-center gap-2 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                          isAlt
                            ? "bg-charcoal text-cream hover:bg-earth"
                            : "bg-sage text-charcoal hover:bg-cream"
                        }`}
                      >
                        Start Your Project <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/services/${svc.slug}`}
                        className={`inline-flex min-h-[44px] items-center gap-2 border px-4 py-3 font-mono text-xs uppercase tracking-[0.16em] ${
                          isAlt
                            ? "border-charcoal/30 text-charcoal hover:border-charcoal"
                            : "border-cream/25 text-cream hover:border-sage"
                        }`}
                      >
                        Detailed Brief
                      </Link>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
                    <div>
                      <h3
                        className={`font-mono text-[11px] uppercase tracking-[0.18em] ${
                          isAlt ? "text-earth" : "text-sage"
                        }`}
                      >
                        Business Benefits
                      </h3>
                      <ul className="mt-3 space-y-2.5 text-sm">
                        {svc.businessBenefits.map((b) => (
                          <li key={b} className="flex items-start gap-2.5">
                            <span
                              className={`mt-1.5 h-1.5 w-1.5 shrink-0 ${
                                isAlt ? "bg-earth" : "bg-sage"
                              }`}
                            />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3
                        className={`font-mono text-[11px] uppercase tracking-[0.18em] ${
                          isAlt ? "text-earth" : "text-sage"
                        }`}
                      >
                        Core Deliverables
                      </h3>
                      <ul className="mt-3 space-y-2.5 text-sm">
                        {svc.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2.5">
                            <span
                              className={`mt-1.5 h-1.5 w-1.5 shrink-0 ${
                                isAlt ? "bg-charcoal" : "bg-earth-light"
                              }`}
                            />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-6">
                        <p
                          className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                            isAlt ? "text-charcoal/65" : "text-ash"
                          }`}
                        >
                          Technologies
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {svc.technologies.map((tech) => (
                            <span
                              key={tech}
                              className={`border px-2 py-0.5 font-mono text-[11px] ${
                                isAlt
                                  ? "border-charcoal/20 text-charcoal/85"
                                  : "border-cream/15 text-cream/80"
                              }`}
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
