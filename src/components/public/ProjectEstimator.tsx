"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Info } from "lucide-react";
import { GLOBAL_MARKETS } from "@/lib/constants/markets";

const CATEGORIES = [
  { id: "Custom Business Website", baseMin: 4500, baseMax: 9500, weeks: 4 },
  { id: "E-commerce Platform", baseMin: 8000, baseMax: 16500, weeks: 7 },
  { id: "Custom Web Application", baseMin: 12000, baseMax: 26000, weeks: 9 },
  { id: "Mobile App (iOS & Android)", baseMin: 15000, baseMax: 34000, weeks: 12 },
  { id: "SaaS Product", baseMin: 18000, baseMax: 42000, weeks: 14 },
  { id: "AI & Business Automation", baseMin: 7500, baseMax: 19000, weeks: 6 },
];

const FEATURE_OPTIONS = [
  { id: "3d-motion", label: "Interactive 3D & GSAP Choreography", costUsd: 2400, weeks: 1.5 },
  { id: "multi-currency", label: "Multi-Currency & International Tax", costUsd: 1800, weeks: 1 },
  { id: "auth-rbac", label: "User Accounts & Role Permissions", costUsd: 2200, weeks: 1.5 },
  { id: "ai-workflows", label: "AI Copilot / LLM Integration", costUsd: 3200, weeks: 2 },
  { id: "admin-portal", label: "Custom Admin & Analytics Portal", costUsd: 2800, weeks: 2 },
  { id: "crm-sync", label: "CRM / ERP / Payment Webhooks", costUsd: 1600, weeks: 1 },
];

const PAGE_SCALES = [
  { label: "1–5 Core Views", multiplier: 1 },
  { label: "6–15 Structured Views", multiplier: 1.25 },
  { label: "16–30 Application Screens", multiplier: 1.55 },
  { label: "30+ Multi-Role Modules", multiplier: 1.9 },
];

const DESIGN_LEVELS = [
  { label: "Editorial Standard", multiplier: 1 },
  { label: "Bespoke Interactive", multiplier: 1.22 },
  { label: "Flagship 3D / WebGL", multiplier: 1.45 },
];

const INTEGRATION_TIERS = [
  { label: "Standalone (0)", costUsd: 0 },
  { label: "Connected (1–2 APIs)", costUsd: 1500 },
  { label: "Orchestrated (3+ APIs)", costUsd: 3800 },
];

const TIMELINES = [
  { label: "Standard Cadence", multiplier: 1, weekFactor: 1 },
  { label: "Accelerated Sprint", multiplier: 1.2, weekFactor: 0.75 },
  { label: "Phased / Flexible", multiplier: 0.95, weekFactor: 1.25 },
];

export function ProjectEstimator() {
  const [categoryIdx, setCategoryIdx] = useState(0);
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(["3d-motion"]);
  const [pageIdx, setPageIdx] = useState(1);
  const [designIdx, setDesignIdx] = useState(1);
  const [integrationIdx, setIntegrationIdx] = useState(1);
  const [timelineIdx, setTimelineIdx] = useState(0);
  const [currencyCode, setCurrencyCode] = useState("USD");

  const market =
    GLOBAL_MARKETS.find((m) => m.currency === currencyCode) || GLOBAL_MARKETS[0];

  const estimate = useMemo(() => {
    const cat = CATEGORIES[categoryIdx];
    const pageMult = PAGE_SCALES[pageIdx].multiplier;
    const designMult = DESIGN_LEVELS[designIdx].multiplier;
    const intCost = INTEGRATION_TIERS[integrationIdx].costUsd;
    const timeline = TIMELINES[timelineIdx];

    const featureCost = selectedFeatures.reduce((acc, id) => {
      const f = FEATURE_OPTIONS.find((item) => item.id === id);
      return acc + (f?.costUsd || 0);
    }, 0);

    const featureWeeks = selectedFeatures.reduce((acc, id) => {
      const f = FEATURE_OPTIONS.find((item) => item.id === id);
      return acc + (f?.weeks || 0);
    }, 0);

    const usdMin = Math.round(
      (cat.baseMin * pageMult * designMult + featureCost + intCost) *
        timeline.multiplier
    );
    const usdMax = Math.round(
      (cat.baseMax * pageMult * designMult + featureCost * 1.25 + intCost * 1.2) *
        timeline.multiplier
    );

    const localMin = Math.round((usdMin * market.fxFromUsd) / 100) * 100;
    const localMax = Math.round((usdMax * market.fxFromUsd) / 100) * 100;
    const estWeeks = Math.max(
      2,
      Math.round((cat.weeks * pageMult * 0.85 + featureWeeks) * timeline.weekFactor)
    );

    return {
      localMin,
      localMax,
      estWeeks,
      category: cat.id,
      formattedRange: `${market.currencySymbol}${localMin.toLocaleString()} – ${market.currencySymbol}${localMax.toLocaleString()}`,
    };
  }, [
    categoryIdx,
    selectedFeatures,
    pageIdx,
    designIdx,
    integrationIdx,
    timelineIdx,
    market,
  ]);

  const toggleFeature = (id: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventType: "estimator_calculated",
        path: "/estimator",
        metadata: { category: estimate.category, currency: currencyCode },
      }),
    }).catch(() => {});
  };

  const contactHref = `/contact?type=${encodeURIComponent(
    estimate.category
  )}&budget=${encodeURIComponent(estimate.formattedRange)}&currency=${encodeURIComponent(
    currencyCode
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
            Currency:
          </span>
          {["USD", "GBP", "EUR", "CAD", "AUD", "AED", "SGD"].map((curr) => (
            <button
              key={curr}
              type="button"
              onClick={() => setCurrencyCode(curr)}
              className={`px-2.5 py-1 font-mono text-xs transition-colors ${
                currencyCode === curr
                  ? "bg-sage text-charcoal font-medium"
                  : "border border-cream/15 text-cream/75 hover:border-cream/40"
              }`}
            >
              {curr}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="space-y-7 lg:col-span-7">
          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.16em] text-ash">
              01 · Project Category
            </label>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {CATEGORIES.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryIdx(idx)}
                  className={`border px-4 py-3 text-left text-sm transition-all ${
                    categoryIdx === idx
                      ? "border-sage bg-sage/10 text-cream"
                      : "border-cream/10 bg-charcoal text-cream/75 hover:border-cream/30"
                  }`}
                >
                  {cat.id}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase tracking-[0.16em] text-ash">
              02 · Required Capabilities
            </label>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {FEATURE_OPTIONS.map((feat) => {
                const active = selectedFeatures.includes(feat.id);
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => toggleFeature(feat.id)}
                    className={`border px-4 py-2.5 text-left text-xs transition-all ${
                      active
                        ? "border-earth-light bg-earth/25 text-cream"
                        : "border-cream/10 bg-charcoal text-ash hover:border-cream/25 hover:text-cream"
                    }`}
                  >
                    <span className="mr-2 font-mono text-sage">
                      {active ? "[✓]" : "[ ]"}
                    </span>
                    {feat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block font-mono text-xs uppercase tracking-[0.16em] text-ash">
                03 · Pages / Screens
              </label>
              <select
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
              <label className="block font-mono text-xs uppercase tracking-[0.16em] text-ash">
                04 · Design & Motion Tier
              </label>
              <select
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
              <label className="block font-mono text-xs uppercase tracking-[0.16em] text-ash">
                05 · External Integrations
              </label>
              <select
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
              <label className="block font-mono text-xs uppercase tracking-[0.16em] text-ash">
                06 · Delivery Cadence
              </label>
              <select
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
              Indicative Investment ({currencyCode})
            </p>
            <div className="mt-3 font-display text-3xl font-bold text-cream md:text-4xl">
              {estimate.formattedRange}
            </div>
            <div className="mt-2 font-mono text-xs text-sage">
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
                <span className="text-ash">Motion & UI</span>
                <span>{DESIGN_LEVELS[designIdx].label}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ash">Capabilities</span>
                <span>{selectedFeatures.length} selected</span>
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-2.5 border border-cream/10 bg-charcoal-deep p-3 text-xs leading-relaxed text-ash">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-earth-light" />
              <span>
                This estimate is preliminary and indicative only. Your final fixed or
                milestone quote depends on exact technical requirements, third-party
                integrations, and discovery scoping.
              </span>
            </div>

            <Link
              href={contactHref}
              className="flex w-full items-center justify-center gap-2 bg-sage px-6 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-charcoal transition-colors hover:bg-cream"
            >
              Carry Estimate to Project Brief <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
