"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Info, RotateCcw } from "lucide-react";
import { useLocaleCurrency } from "@/components/i18n/LocaleCurrencyContext";
import { SOVEREIGN_CURRENCIES } from "@/lib/constants/countries-195";
import { DEFAULT_CURRENCY, formatInr } from "@/lib/constants/currency-config";
import { formatCurrencyAmount, roundCurrencyAmount } from "@/lib/engines/fx";

// Permanent base prices stored in INR (₹)
// Local Indian small-business friendly ranges (indicative, scoped per project)
const CATEGORIES = [
  { id: "Website Development", baseInrMin: 25000, baseInrMax: 60000, weeks: 3 },
  { id: "E-commerce Development", baseInrMin: 45000, baseInrMax: 110000, weeks: 5 },
  { id: "Web Application Development", baseInrMin: 75000, baseInrMax: 180000, weeks: 7 },
  { id: "Mobile Application Development", baseInrMin: 95000, baseInrMax: 240000, weeks: 9 },
  { id: "SaaS Development", baseInrMin: 120000, baseInrMax: 300000, weeks: 11 },
  { id: "Business Automation", baseInrMin: 35000, baseInrMax: 95000, weeks: 4 },
];

const FEATURE_OPTIONS = [
  { id: "3d-motion", label: "Interactive 3D & GSAP Choreography", costInr: 12000, weeks: 1 },
  { id: "multi-currency", label: "Payments & Multi-Currency Support", costInr: 8000, weeks: 0.5 },
  { id: "auth-rbac", label: "User Accounts & Role Permissions", costInr: 10000, weeks: 1 },
  { id: "ai-workflows", label: "AI Copilot / LLM Integration", costInr: 18000, weeks: 1 },
  { id: "admin-portal", label: "Custom Admin & Analytics Portal", costInr: 15000, weeks: 1 },
  { id: "crm-sync", label: "CRM / WhatsApp / Payment Integrations", costInr: 8000, weeks: 0.5 },
];

const PAGE_SCALES = [
  { label: "1–5 Core Views", multiplier: 1 },
  { label: "6–15 Structured Views", multiplier: 1.2 },
  { label: "16–30 Application Screens", multiplier: 1.45 },
  { label: "30+ Multi-Role Modules", multiplier: 1.75 },
];

const DESIGN_LEVELS = [
  { label: "Editorial Standard", multiplier: 1 },
  { label: "Bespoke Interactive", multiplier: 1.15 },
  { label: "Flagship 3D / WebGL", multiplier: 1.3 },
];

const INTEGRATION_TIERS = [
  { label: "Standalone (0)", costInr: 0 },
  { label: "Connected (1–2 APIs)", costInr: 7000 },
  { label: "Orchestrated (3+ APIs)", costInr: 18000 },
];

const TIMELINES = [
  { label: "Standard Cadence", multiplier: 1, weekFactor: 1 },
  { label: "Accelerated Sprint", multiplier: 1.15, weekFactor: 0.75 },
  { label: "Phased / Flexible", multiplier: 0.95, weekFactor: 1.25 },
];

export function ProjectEstimator() {
  const { currencyCode, setCurrencyCodeOnly, resetToInr, fx } = useLocaleCurrency();

  const [categoryIdx, setCategoryIdx] = useState(0);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([]);
  const [pageIdx, setPageIdx] = useState(0);
  const [designIdx, setDesignIdx] = useState(0);
  const [integrationIdx, setIntegrationIdx] = useState(0);
  const [timelineIdx, setTimelineIdx] = useState(0);

  const estimate = useMemo(() => {
    const cat = CATEGORIES[categoryIdx];
    const pageMult = PAGE_SCALES[pageIdx].multiplier;
    const designMult = DESIGN_LEVELS[designIdx].multiplier;
    const intCost = INTEGRATION_TIERS[integrationIdx].costInr;
    const timeline = TIMELINES[timelineIdx];

    const featureCost = selectedFeatures.reduce((acc, id) => {
      const f = FEATURE_OPTIONS.find((item) => item.id === id);
      return acc + (f?.costInr || 0);
    }, 0);

    const featureWeeks = selectedFeatures.reduce((acc, id) => {
      const f = FEATURE_OPTIONS.find((item) => item.id === id);
      return acc + (f?.weeks || 0);
    }, 0);

    const inrMin =
      Math.round(
        ((cat.baseInrMin * pageMult * designMult + featureCost + intCost) *
          timeline.multiplier) /
          5000
      ) * 5000;
    const inrMax =
      Math.round(
        ((cat.baseInrMax * pageMult * designMult + featureCost * 1.25 + intCost * 1.2) *
          timeline.multiplier) /
          5000
      ) * 5000;

    const estWeeks = Math.max(
      2,
      Math.round((cat.weeks * pageMult * 0.85 + featureWeeks) * timeline.weekFactor)
    );

    const baseInrFormatted = `${formatInr(inrMin)} – ${formatInr(inrMax)}`;
    let displayRange = baseInrFormatted;
    let convertedRange: string | null = null;

    if (currencyCode !== DEFAULT_CURRENCY) {
      const rate = fx.rates[currencyCode];
      if (fx.available && typeof rate === "number" && rate > 0) {
        const cMin = roundCurrencyAmount(inrMin * rate, 0);
        const cMax = roundCurrencyAmount(inrMax * rate, 0);
        convertedRange = `${formatCurrencyAmount(
          cMin,
          currencyCode,
          0
        )} – ${formatCurrencyAmount(cMax, currencyCode, 0)}`;
        displayRange = convertedRange;
      }
    }

    return {
      inrMin,
      inrMax,
      estWeeks,
      category: cat.id,
      baseInrFormatted,
      convertedRange,
      displayRange,
    };
  }, [
    categoryIdx,
    selectedFeatures,
    pageIdx,
    designIdx,
    integrationIdx,
    timelineIdx,
    currencyCode,
    fx,
  ]);

  const toggleFeature = (id: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const contactHref = `/contact?type=${encodeURIComponent(
    estimate.category
  )}&budget=${encodeURIComponent(estimate.displayRange)}&currency=${encodeURIComponent(
    estimate.convertedRange ? currencyCode : DEFAULT_CURRENCY
  )}&timeline=${encodeURIComponent(`~${estimate.estWeeks} weeks`)}`;

  return (
    <div className="border border-cream/15 bg-charcoal-deep p-5 sm:p-6 md:p-10">
      <div className="flex flex-col justify-between gap-4 border-b border-cream/10 pb-6 md:flex-row md:items-end">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-sage">
            <Calculator className="h-3.5 w-3.5" /> Interactive Architectural Estimator
          </p>
          <h3 className="mt-2 font-display text-2xl font-bold text-cream md:text-3xl">
            Scope Your Custom Build
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-wider text-ash">
            Display Currency:
          </span>
          {["INR", "USD", "GBP", "EUR", "AED", "CAD", "AUD", "SGD"].map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => setCurrencyCodeOnly(curr)}
              className={`min-h-[34px] px-2.5 py-1 font-mono text-xs transition-colors ${
                currencyCode === curr
                  ? "bg-sage text-charcoal font-medium"
                  : "border border-cream/15 text-cream/75 hover:border-cream/40"
              }`}
            >
              {curr}
            </button>
          ))}
          <select
            aria-label="All currencies"
            value={currencyCode}
            onChange={(e) => setCurrencyCodeOnly(e.target.value)}
            className="min-h-[34px] w-full max-w-full border border-cream/20 bg-charcoal px-2.5 py-1 font-mono text-xs text-cream focus:border-sage focus:outline-none sm:w-auto"
          >
            {SOVEREIGN_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.name} ({c.symbol})
              </option>
            ))}
          </select>
          {currencyCode !== DEFAULT_CURRENCY && (
            <button
              type="button"
              onClick={resetToInr}
              title="Reset to INR (₹)"
              className="inline-flex min-h-[34px] items-center gap-1 border border-earth/50 px-2.5 py-1 font-mono text-[11px] text-earth-light hover:border-sage hover:text-sage"
            >
              <RotateCcw className="h-3 w-3" /> INR
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-ash">
              01 · Project Category
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {CATEGORIES.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategoryIdx(idx)}
                  className={`min-h-[44px] border px-4 py-3 text-left text-sm transition-colors ${
                    categoryIdx === idx
                      ? "border-sage bg-sage/10 text-cream font-medium"
                      : "border-cream/15 bg-charcoal text-cream/70 hover:border-cream/35"
                  }`}
                >
                  {c.id}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-ash">
              02 · Required Capabilities
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {FEATURE_OPTIONS.map((feat) => {
                const active = selectedFeatures.includes(feat.id);
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => toggleFeature(feat.id)}
                    className={`flex min-h-[44px] items-center justify-between border px-3.5 py-2.5 text-left text-xs transition-colors ${
                      active
                        ? "border-earth-light bg-earth/20 text-cream"
                        : "border-cream/10 bg-charcoal text-ash hover:border-cream/30 hover:text-cream"
                    }`}
                  >
                    <span>{feat.label}</span>
                    <span className="ml-2 font-mono text-[10px] text-sage">
                      {active ? "ADDED" : "+"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="est-scale"
                className="block font-mono text-xs uppercase tracking-[0.16em] text-ash"
              >
                03 · Pages / Module Scale
              </label>
              <select
                id="est-scale"
                value={pageIdx}
                onChange={(e) => setPageIdx(Number(e.target.value))}
                className="mt-2 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-sm text-cream focus:border-sage focus:outline-none"
              >
                {PAGE_SCALES.map((p, i) => (
                  <option key={p.label} value={i}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="est-design"
                className="block font-mono text-xs uppercase tracking-[0.16em] text-ash"
              >
                04 · Design &amp; Motion Complexity
              </label>
              <select
                id="est-design"
                value={designIdx}
                onChange={(e) => setDesignIdx(Number(e.target.value))}
                className="mt-2 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-sm text-cream focus:border-sage focus:outline-none"
              >
                {DESIGN_LEVELS.map((d, i) => (
                  <option key={d.label} value={i}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="est-integrations"
                className="block font-mono text-xs uppercase tracking-[0.16em] text-ash"
              >
                05 · External Integrations
              </label>
              <select
                id="est-integrations"
                value={integrationIdx}
                onChange={(e) => setIntegrationIdx(Number(e.target.value))}
                className="mt-2 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-sm text-cream focus:border-sage focus:outline-none"
              >
                {INTEGRATION_TIERS.map((t, i) => (
                  <option key={t.label} value={i}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="est-timeline"
                className="block font-mono text-xs uppercase tracking-[0.16em] text-ash"
              >
                06 · Delivery Cadence
              </label>
              <select
                id="est-timeline"
                value={timelineIdx}
                onChange={(e) => setTimelineIdx(Number(e.target.value))}
                className="mt-2 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-sm text-cream focus:border-sage focus:outline-none"
              >
                {TIMELINES.map((t, i) => (
                  <option key={t.label} value={i}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between border border-earth/40 bg-charcoal p-6 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-earth-light">
              Indicative Investment (Base: INR ₹)
            </p>
            <div className="mt-3 font-display text-2xl font-bold text-cream sm:text-3xl">
              {estimate.baseInrFormatted}
            </div>

            {currencyCode !== DEFAULT_CURRENCY && (
              <div className="mt-2 border-l-2 border-sage pl-3 text-xs">
                {estimate.convertedRange ? (
                  <>
                    <span className="font-mono font-semibold text-sage">
                      Converted ({currencyCode}): {estimate.convertedRange}
                    </span>
                    {fx.rateDate && (
                      <span className="block font-mono text-[10px] text-ash">
                        Live FX rate updated: {fx.rateDate}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="font-mono text-[11px] text-ash">
                    Live {currencyCode} rate currently unavailable — showing permanent INR base.
                  </span>
                )}
              </div>
            )}

            <div className="mt-3 font-mono text-xs text-sage">
              Estimated Delivery: ~{estimate.estWeeks} weeks
            </div>

            <div className="mt-6 space-y-2 border-t border-cream/10 pt-5 text-xs text-cream/80">
              <div className="flex justify-between">
                <span className="text-ash">Architecture</span>
                <span>{estimate.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ash">Scale</span>
                <span>{PAGE_SCALES[pageIdx].label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ash">Motion &amp; UI</span>
                <span>{DESIGN_LEVELS[designIdx].label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ash">Capabilities</span>
                <span>{selectedFeatures.length} selected</span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <div className="flex items-start gap-2.5 border border-cream/10 bg-charcoal-deep p-3 text-xs leading-relaxed text-ash">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-earth-light" />
              <span>
                Preliminary estimate only. Final fixed or milestone quotes are accounted in
                INR (₹) based on discovery scoping.
              </span>
            </div>

            <Link
              href={contactHref}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-sage px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:bg-cream"
            >
              Start Your Project <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`${contactHref}&consultation=true`}
              className="flex min-h-[42px] w-full items-center justify-center gap-2 border border-cream/25 px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-cream transition-colors hover:border-sage hover:text-sage"
            >
              Book a Free Consultation
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
