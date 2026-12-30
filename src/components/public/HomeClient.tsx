"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight, Globe2, Layers, Sparkles } from "lucide-react";
import { GLOBAL_MARKETS } from "@/lib/constants/markets";
import { AGENCY_SERVICES } from "@/lib/constants/services";
import { resolveWork3DTheme } from "@/components/three/WorkShowcase3D";
import type { PortfolioProjectRecord } from "@/lib/types";

const HeroScene = dynamic(
  () => import("@/components/three/HeroScene").then((m) => m.HeroScene),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-charcoal via-charcoal to-charcoal-deep"
      />
    ),
  }
);

const WorkShowcase3D = dynamic(
  () => import("@/components/three/WorkShowcase3D").then((m) => m.WorkShowcase3D),
  {
    ssr: false,
    loading: () => (
      <div className="h-52 border border-cream/10 bg-charcoal-deep" />
    ),
  }
);

const ProjectEstimator = dynamic(
  () => import("./ProjectEstimator").then((m) => m.ProjectEstimator),
  {
    loading: () => (
      <div className="border border-cream/15 bg-charcoal-deep p-10 font-mono text-xs text-ash">
        Loading Interactive Project Estimator...
      </div>
    ),
  }
);

gsap.registerPlugin(ScrollTrigger);

interface HomeClientProps {
  featuredProjects: PortfolioProjectRecord[];
}

const PROCESS_STAGES = [
  {
    step: "01",
    title: "Discovery & Commercial Strategy",
    detail:
      "We dissect your market positioning, target buyers across regions, conversion bottlenecks, and operational workflows before writing a single line of code.",
  },
  {
    step: "02",
    title: "Experience Architecture & Wireframes",
    detail:
      "Information hierarchy, user flows, and database schemas designed around your business logic—never squeezed into a prebuilt template.",
  },
  {
    step: "03",
    title: "Visual Direction & 3D Prototyping",
    detail:
      "Editorial typography, tactile depth lighting, Three.js interactive moments, and GSAP motion choreography verified at 60fps.",
  },
  {
    step: "04",
    title: "Full-Stack Engineering & Integrations",
    detail:
      "TypeScript, Next.js, secure APIs, multi-currency commerce, AI automation, and resilient database persistence with thorough automated testing.",
  },
  {
    step: "05",
    title: "Global Launch & Telemetry",
    detail:
      "International SEO structured data, Core Web Vitals verification, analytics instrumentation, and ongoing optimization.",
  },
];

export function HomeClient({ featuredProjects }: HomeClientProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const horizontalWrapperRef = useRef<HTMLElement>(null);
  const horizontalTrackRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  const [activeMarketCode, setActiveMarketCode] = useState("US");
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);
  const [liveClock, setLiveClock] = useState<string>("");

  const activeMarket =
    GLOBAL_MARKETS.find((m) => m.code === activeMarketCode) || GLOBAL_MARKETS[0];
  const activeService = AGENCY_SERVICES[activeServiceIdx];

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: activeMarket.timezone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setLiveClock(formatted);
      } catch {
        setLiveClock("UTC");
      }
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, [activeMarket.timezone]);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Hero remains visible at opacity: 1 from SSR first paint for optimal LCP; subtle GPU translate only
      gsap.from(".hero-stagger", {
        y: 12,
        duration: 0.4,
        stagger: 0.05,
        ease: "power2.out",
      });

      // Synchronize 3D Hero camera/sculpture transform with scroll
      if (heroRef.current) {
        ScrollTrigger.create({
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
          },
        });
      }

      // Reveal blocks on scroll with responsive pacing
      gsap.utils.toArray<HTMLElement>(".reveal-band").forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Desktop pinned horizontal showcase for Selected Projects
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const wrapper = horizontalWrapperRef.current;
        const track = horizontalTrackRef.current;
        if (!wrapper || !track) return;
        const totalScroll = Math.max(0, track.scrollWidth - wrapper.clientWidth + 80);
        if (totalScroll <= 0) return;

        gsap.to(track, {
          x: -totalScroll,
          ease: "none",
          scrollTrigger: {
            trigger: wrapper,
            pin: true,
            scrub: 1,
            end: () => `+=${totalScroll}`,
            invalidateOnRefresh: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [featuredProjects.length]);

  return (
    <div ref={rootRef} className="relative overflow-x-clip bg-charcoal text-cream">
      {/* 1. INTERACTIVE 3D HERO */}
      <section
        ref={heroRef}
        className="studio-spotlight relative flex min-h-screen items-center overflow-hidden border-b border-cream/10 pt-24 pb-16"
      >
        <div className="studio-grain pointer-events-none absolute inset-0 z-0" />
        <HeroScene scrollProgressRef={scrollProgressRef} />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 lg:px-10">
          <div className="max-w-3xl">
            <p className="hero-stagger inline-flex items-center gap-2.5 border border-earth/50 bg-charcoal-deep/90 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-sage">
              <span className="h-1.5 w-1.5 rounded-full bg-sage" />
              Bespoke Digital Engineering · Worldwide
            </p>

            <h1 className="hero-stagger mt-7 font-display text-3xl font-extrabold leading-[1.02] tracking-editorial text-cream sm:text-6xl lg:text-[4.35rem]">
              WE BUILD DIGITAL EXPERIENCES THAT{" "}
              <span className="font-serif font-normal italic text-sage">
                MOVE BUSINESSES
              </span>{" "}
              FORWARD.
            </h1>

            <p className="hero-stagger mt-6 max-w-xl text-base leading-relaxed text-cream/80 md:text-lg">
              From ambitious ideas to fully realized digital products, we design and
              develop websites and applications built entirely around your vision.
            </p>

            <div className="hero-stagger mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center gap-3 bg-sage px-7 py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-all hover:bg-cream sm:w-auto"
              >
                Start Your Project <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/work"
                className="inline-flex w-full items-center justify-center gap-3 border border-cream/25 bg-charcoal/70 px-7 py-4 font-mono text-xs uppercase tracking-[0.18em] text-cream transition-all hover:border-earth-light hover:bg-earth/20 sm:w-auto"
              >
                Explore Our Work <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="hero-stagger mt-14 grid max-w-2xl grid-cols-1 gap-4 border-t border-cream/15 pt-6 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
                  Studio Manifesto
                </p>
                <p className="mt-1 text-xs text-cream/90">
                  Zero templates. Every architecture tailored.
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
                  Global Reach
                </p>
                <p className="mt-1 text-xs text-cream/90">
                  US · UK · CA · AU · EU · UAE · SG
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
                  Full Spectrum
                </p>
                <p className="mt-1 text-xs text-cream/90">
                  Web · Mobile · SaaS · AI · Automation
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ANIMATED GLOBAL PRESENCE */}
      <section className="reveal-band border-b border-cream/10 bg-charcoal-deep py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-sage">
                <Globe2 className="h-3.5 w-3.5" /> International Studio Operations
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-editorial md:text-5xl">
                Engineered for{" "}
                <span className="font-serif font-normal italic text-earth-light">
                  Global Markets
                </span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-ash">
              We operate across time zones, international currencies, and regional data
              compliance standards—partnering with organizations far beyond borders.
            </p>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:col-span-7">
              {GLOBAL_MARKETS.map((market) => {
                const active = market.code === activeMarketCode;
                return (
                  <button
                    key={market.code}
                    type="button"
                    onClick={() => setActiveMarketCode(market.code)}
                    className={`border p-3.5 text-left transition-all ${
                      active
                        ? "border-sage bg-sage/10 text-cream"
                        : "border-cream/10 bg-charcoal text-ash hover:border-cream/25 hover:text-cream"
                    }`}
                  >
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-earth-light">
                      {market.code} · {market.currency}
                    </span>
                    <span className="mt-1 block text-xs font-semibold text-cream">
                      {market.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between border border-earth/40 bg-charcoal p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-cream/10 pb-4">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-sage">
                    {activeMarket.region} · {activeMarket.cityHub}
                  </span>
                  <span className="font-mono text-sm text-cream">
                    {liveClock || "00:00:00"}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold text-cream">
                  {activeMarket.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/80">
                  {activeMarket.complianceNote}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-cream/10 pt-5 font-mono text-xs">
                <div>
                  <span className="block text-[10px] uppercase text-ash">
                    Billing Currency
                  </span>
                  <span className="mt-1 block text-cream">
                    {activeMarket.currency} ({activeMarket.currencySymbol})
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-ash">
                    Regional Desk
                  </span>
                  <a
                    href={`tel:${activeMarket.phoneDisplay.replace(/[^+\d]/g, "")}`}
                    className="mt-1 inline-block text-sage underline-offset-4 hover:text-cream hover:underline"
                  >
                    {activeMarket.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SERVICES PREVIEW — EDITORIAL ARCHITECTURAL INDEX */}
      <section className="reveal-band border-b border-cream/10 bg-charcoal py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 border-b border-cream/15 pb-8 md:flex-row md:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-sage">
                01 · Capabilities Index
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-editorial md:text-5xl">
                Nine Disciplines,{" "}
                <span className="font-serif font-normal italic text-earth-light">
                  Zero Predefined Templates
                </span>
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage hover:text-cream"
            >
              Explore Full Specifications <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <div className="divide-y divide-cream/10 lg:col-span-6">
              {AGENCY_SERVICES.map((svc, idx) => {
                const active = idx === activeServiceIdx;
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onMouseEnter={() => setActiveServiceIdx(idx)}
                    onClick={() => setActiveServiceIdx(idx)}
                    className={`flex w-full items-center justify-between py-4 text-left transition-all ${
                      active ? "pl-3 text-cream" : "text-ash hover:text-cream"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`font-mono text-xs ${
                          active ? "text-sage" : "text-earth-light"
                        }`}
                      >
                        {svc.indexNumber}
                      </span>
                      <span className="font-display text-lg font-semibold md:text-xl">
                        {svc.title}
                      </span>
                    </div>
                    <ArrowRight
                      className={`h-4 w-4 transition-transform ${
                        active ? "translate-x-1 text-sage" : "opacity-30"
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between border border-cream/15 bg-charcoal-deep p-8 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-sage">
                    Discipline {activeService.indexNumber}
                  </span>
                  <span className="border border-earth/50 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-cream/80">
                    {activeService.complexity}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-3xl font-bold text-cream">
                  {activeService.title}
                </h3>
                <p className="mt-2 font-serif text-lg italic text-earth-light">
                  {activeService.tagline}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-cream/80">
                  {activeService.description}
                </p>

                <div className="mt-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ash">
                    Key Deliverables
                  </p>
                  <ul className="mt-2.5 space-y-2 text-sm text-cream/85">
                    {activeService.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-sage" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {activeService.technologies.map((t) => (
                    <span
                      key={t}
                      className="border border-cream/15 px-2.5 py-1 font-mono text-[11px] text-cream/80"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-6">
                <Link
                  href={`/services/${activeService.slug}`}
                  className="font-mono text-xs uppercase tracking-[0.16em] text-cream hover:text-sage"
                >
                  View Discipline Brief →
                </Link>
                <Link
                  href={`/contact?type=${encodeURIComponent(activeService.title)}`}
                  className="bg-earth px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-cream transition-colors hover:bg-sage hover:text-charcoal"
                >
                  Request Custom Quote
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SELECTED PROJECTS — HORIZONTAL SCROLL SHOWCASE */}
      <section
        ref={horizontalWrapperRef}
        className="overflow-hidden border-b border-cream/10 bg-charcoal-deep py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-sage">
                <Layers className="h-3.5 w-3.5" /> 02 · Architectural Case Concepts
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-editorial md:text-5xl">
                Selected{" "}
                <span className="font-serif font-normal italic text-earth-light">
                  Studio Showcases
                </span>
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-ash">
              Initial showcases below are transparently labeled Demo Studio Concepts
              demonstrating our engineering depth. Real client case studies are published
              from our admin portfolio portal as engagements conclude.
            </p>
          </div>
        </div>

        <div
          ref={horizontalTrackRef}
          className="mt-12 flex flex-col gap-6 px-6 lg:flex-row lg:gap-8 lg:px-10"
        >
          {featuredProjects.map((proj, index) => {
            const techStack: string[] = (() => {
              try {
                return JSON.parse(proj.tech_stack_json || "[]");
              } catch {
                return [];
              }
            })();

            return (
              <article
                key={proj.id}
                className="flex w-full shrink-0 flex-col justify-between border border-cream/15 bg-charcoal p-8 lg:w-[540px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-cream/10 pb-4">
                    <span className="font-mono text-xs text-earth-light">
                      0{index + 1} · {proj.industry}
                    </span>
                    <span className="border border-sage/40 bg-sage/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-sage">
                      {proj.is_demo ? "Demo Studio Concept" : "Client Production"}
                    </span>
                  </div>

                  {/* Interactive Three.js 3D Preview Plate */}
                  <div className="mt-6">
                    <WorkShowcase3D
                      theme={resolveWork3DTheme(proj.preview_theme)}
                      accentColor={proj.accent_color || "#899D73"}
                      compact
                      heightClass="h-52"
                    />
                    <div className="mt-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ash">
                        {proj.category}
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold text-cream">
                        {proj.title}
                      </h3>
                      <p className="mt-0.5 font-serif text-base italic text-cream/80">
                        {proj.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-relaxed text-cream/80">
                    {proj.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-cream/10 pt-5">
                  <div className="flex flex-wrap gap-2">
                    {techStack.map((tech) => (
                      <span
                        key={tech}
                        className="border border-cream/15 px-2.5 py-1 font-mono text-[11px] text-ash"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <Link
                      href="/work"
                      className="font-mono text-xs uppercase tracking-[0.16em] text-sage hover:text-cream"
                    >
                      Inspect Full Concept →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. OUR DEVELOPMENT PROCESS — HIGH-CONTRAST WARM STONE BAND (#E9E5DC) */}
      <section className="reveal-band border-b border-charcoal/15 bg-cream py-24 text-charcoal">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-earth">
                03 · Delivery Methodology
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-editorial text-charcoal md:text-5xl">
                Crafted with{" "}
                <span className="font-serif font-normal italic text-earth">
                  Engineering Discipline
                </span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/75">
                Every engagement follows a transparent five-stage workflow—combining
                creative direction with verifiable performance and security standards.
              </p>
              <Link
                href="/about"
                className="mt-6 inline-flex items-center gap-2 border border-charcoal px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-charcoal transition-colors hover:bg-charcoal hover:text-cream"
              >
                Read Our Philosophy <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="divide-y divide-charcoal/15 lg:col-span-8">
              {PROCESS_STAGES.map((stage) => (
                <div
                  key={stage.step}
                  className="grid gap-4 py-6 sm:grid-cols-12 sm:items-baseline"
                >
                  <span className="font-mono text-xs font-medium text-earth sm:col-span-2">
                    STAGE {stage.step}
                  </span>
                  <h3 className="font-display text-xl font-bold text-charcoal sm:col-span-4">
                    {stage.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-charcoal/80 sm:col-span-6">
                    {stage.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE US + CLIENT PERSPECTIVES (HONEST FRAMING) */}
      <section className="reveal-band border-b border-cream/10 bg-charcoal py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-sage">
                04 · Why Valence Atelier
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-editorial md:text-4xl">
                Built Around Your Business—Not a Recycled Theme.
              </h2>
              <div className="mt-8 space-y-5">
                {[
                  {
                    title: "Bespoke Architecture Over Predefined Templates",
                    desc: "Template agencies force your brand into someone else's layout. We design every component, database schema, and interaction around your buyer journey.",
                  },
                  {
                    title: "Creative Studio Taste + Senior Full-Stack Rigor",
                    desc: "Three.js and GSAP motion are paired with Zod validation, clean SQL/PostgreSQL models, SEO schema, and automated testing.",
                  },
                  {
                    title: "International Readiness from Day One",
                    desc: "Quoted in INR (₹) permanent base currency with live FX previews across 195 countries, time-zone overlap, and regional privacy compliance.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="border-l-2 border-earth pl-5"
                  >
                    <h3 className="font-display text-lg font-bold text-cream">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ash">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-cream/15 bg-charcoal-deep p-8 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-cream/10 pb-4">
                <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
                  <Sparkles className="h-3.5 w-3.5" /> Client Perspectives & Standards
                </p>
                <span className="font-mono text-[10px] uppercase tracking-wider text-ash">
                  Zero Fabricated Quotes
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-cream/80">
                We never invent fake client testimonials or awards. Below are the
                measurable engagement outcomes we structure every international project
                around—verified client reviews will appear here as live engagements ship:
              </p>

              <div className="mt-6 space-y-4">
                {[
                  {
                    scenario: "Illustrative Scenario · Hospitality & Retail",
                    quote:
                      "Replace slow brochure sites with direct booking, local SEO hygiene, and mobile-first speed under 1.5s.",
                  },
                  {
                    scenario: "Illustrative Scenario · B2B SaaS & FinTech",
                    quote:
                      "Unify complex multi-currency dashboards with role-based permissions, clean audit trails, and refined typography.",
                  },
                  {
                    scenario: "Illustrative Scenario · Growth Automation",
                    quote:
                      "Connect CRM intake, AI qualification, and human-approved outreach without brittle no-code spaghetti.",
                  },
                ].map((card) => (
                  <div
                    key={card.scenario}
                    className="border border-cream/10 bg-charcoal p-4"
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-earth-light">
                      {card.scenario}
                    </p>
                    <p className="mt-2 font-serif text-lg italic text-cream/90">
                      “{card.quote}”
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. INTERACTIVE PROJECT ESTIMATOR */}
      <section className="reveal-band border-b border-cream/10 bg-charcoal py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <ProjectEstimator />
        </div>
      </section>

      {/* 8. GLOBAL CLIENT INQUIRY CTA */}
      <section className="studio-spotlight py-24">
        <div className="mx-auto max-w-5xl px-6 text-center lg:px-10">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-sage">
            Ready When You Are
          </p>
          <h2 className="mt-4 font-display text-4xl font-extrabold tracking-editorial text-cream md:text-6xl">
            LET’S ENGINEER YOUR{" "}
            <span className="font-serif font-normal italic text-earth-light">
              Next Flagship
            </span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base text-cream/80">
            Share your objectives, target market, and timeline. Receive a tailored
            architectural roadmap and transparent scope within one business day.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex min-h-[44px] items-center gap-3 bg-sage px-8 py-4 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-cream"
            >
              Start Your Project <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact?consultation=1"
              className="inline-flex min-h-[44px] items-center gap-3 border border-cream/25 px-8 py-4 font-mono text-xs uppercase tracking-[0.18em] text-cream transition-colors hover:border-sage hover:text-sage"
            >
              Book a Free Consultation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
