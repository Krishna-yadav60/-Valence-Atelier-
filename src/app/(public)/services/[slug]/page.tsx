import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PriceRangeDisplay } from "@/components/public/PriceRangeDisplay";
import { AGENCY_SERVICES, SEO_LANDING_PAGES } from "@/lib/constants/services";

export async function generateStaticParams() {
  return [
    ...AGENCY_SERVICES.map((s) => ({ slug: s.slug })),
    ...SEO_LANDING_PAGES.map((p) => ({ slug: p.slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = AGENCY_SERVICES.find((s) => s.slug === slug);
  if (service) {
    return {
      title: `${service.title} — Custom Engineering`,
      description: service.description,
      alternates: { canonical: `/services/${service.slug}` },
    };
  }
  const market = SEO_LANDING_PAGES.find((p) => p.slug === slug);
  if (market) {
    return {
      title: market.metaTitle,
      description: market.metaDescription,
      alternates: { canonical: `/services/${market.slug}` },
    };
  }
  return {};
}

export default async function ServiceOrMarketDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = AGENCY_SERVICES.find((s) => s.slug === slug);
  const market = SEO_LANDING_PAGES.find((p) => p.slug === slug);

  if (!service && !market) {
    notFound();
  }

  if (market) {
    const related = AGENCY_SERVICES.filter((s) =>
      market.recommendedServices.includes(s.id)
    );
    return (
      <div className="bg-charcoal pt-28 pb-24 text-cream">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <Link
            href="/services"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-ash hover:text-sage"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Services
          </Link>

          <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] text-sage">
            {market.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight tracking-editorial md:text-6xl">
            {market.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/80">
            {market.intro}
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {market.highlights.map((h) => (
              <div
                key={h.title}
                className="border border-cream/15 bg-charcoal-deep p-6"
              >
                <h2 className="font-display text-lg font-bold text-cream">
                  {h.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ash">
                  {h.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-14 border-t border-cream/10 pt-10">
            <h2 className="font-display text-2xl font-bold">
              Recommended Disciplines for This Market
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {related.map((svc) => (
                <div
                  key={svc.id}
                  className="border border-earth/40 bg-charcoal-deep p-6"
                >
                  <span className="font-mono text-xs text-sage">
                    {svc.indexNumber}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-bold">
                    {svc.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ash">
                    {svc.description}
                  </p>
                  <Link
                    href={`/contact?type=${encodeURIComponent(svc.title)}&currency=${market.currency}`}
                    className="mt-5 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-sage hover:text-cream"
                  >
                    Start Project ({market.currency}) <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render individual Service Landing Page
  return (
    <div className="bg-charcoal pt-28 pb-24 text-cream">
      <div className="mx-auto max-w-5xl px-6 lg:px-10">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-ash hover:text-sage"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> All Disciplines
        </Link>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-sage">
            Discipline {service!.indexNumber}
          </span>
          <span className="border border-earth/50 px-3 py-1 font-mono text-xs text-cream/85">
            {service!.complexity}
          </span>
        </div>

        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-editorial md:text-6xl">
          {service!.title}
        </h1>
        <p className="mt-3 font-serif text-2xl italic text-earth-light">
          {service!.tagline}
        </p>
        <p className="mt-6 text-base leading-relaxed text-cream/85">
          {service!.description}
        </p>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          <div className="border border-cream/15 bg-charcoal-deep p-7">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-sage">
              Commercial Advantages
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-cream/85">
              {service!.businessBenefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-sage" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-cream/15 bg-charcoal-deep p-7">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-earth-light">
              Included Deliverables
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-cream/85">
              {service!.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-earth-light" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 border border-cream/10 p-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-ash">
            Engineering Stack
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {service!.technologies.map((tech) => (
              <span
                key={tech}
                className="border border-cream/20 px-3 py-1.5 font-mono text-xs text-cream"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border border-sage/40 bg-charcoal-deep p-8">
          <div>
            <PriceRangeDisplay
              minInr={service!.baseInrMin}
              maxInr={service!.baseInrMax}
              label="Preliminary Range"
            />
            <p className="mt-1 text-xs text-ash">
              Valence Atelier quotes in INR (₹). Final price is confirmed in writing after a free consultation.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/contact?type=${encodeURIComponent(service!.title)}`}
              className="inline-flex min-h-[44px] items-center gap-3 bg-sage px-7 py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-cream"
            >
              Start Your Project <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact?consultation=1"
              className="inline-flex min-h-[44px] items-center border border-earth/50 px-5 py-4 font-mono text-xs uppercase tracking-[0.16em] text-cream transition-colors hover:border-sage hover:text-sage"
            >
              Book a Free Consultation
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
