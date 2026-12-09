"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe,
  Linkedin,
  Radar,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import { GLOBAL_MARKETS, INDUSTRY_CATALOG } from "@/lib/constants/markets";
import { buildLinkedInCompliantSearches } from "@/lib/engines/linkedin-compliance";
import type { ClientMatchProfile, OpportunityFilterId, ScoreFactor } from "@/lib/types";

interface DiscoveredResult {
  id: string | null;
  businessName: string;
  industry: string;
  category: string;
  country: string;
  stateRegion?: string;
  city: string;
  address: string;
  phone: string;
  websiteUrl: string;
  websiteStatus: string;
  companyStage?: string;
  sourceProvider: string;
  duplicate: boolean;
  score: number | null;
  tier: string | null;
  factors?: ScoreFactor[];
  recommendedServices?: string[];
  opportunityTags?: string[];
  matchProfile?: ClientMatchProfile;
  summary?: string;
  usedAi?: boolean;
}

const OPPORTUNITY_OPTIONS: Array<{ id: OpportunityFilterId; label: string }> = [
  { id: "all", label: "All Opportunities" },
  { id: "no_website", label: "No Website" },
  { id: "outdated_website", label: "Outdated Website" },
  { id: "poor_mobile", label: "Poor Mobile Experience" },
  { id: "slow_website", label: "Slow Website" },
  { id: "missing_ecommerce", label: "Missing E-commerce" },
  { id: "weak_seo", label: "Weak SEO Indicators" },
  { id: "missing_booking", label: "Missing Booking / Ordering" },
  { id: "needs_automation", label: "Needs Lead Automation" },
  { id: "needs_mobile_app", label: "Needs Mobile Application" },
];

export default function GlobalLeadIntelligencePage() {
  const [country, setCountry] = useState("United States");
  const [stateRegion, setStateRegion] = useState("");
  const [city, setCity] = useState("Austin");
  const [industry, setIndustry] = useState("restaurants");
  const [category, setCategory] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companySize, setCompanySize] = useState("Small / Local");
  const [companyStage, setCompanyStage] = useState<"All" | "Startup" | "Established">("All");
  const [websiteFilter, setWebsiteFilter] = useState<"all" | "no_website" | "has_website">("all");
  const [opportunityFilter, setOpportunityFilter] = useState<OpportunityFilterId>("all");
  const [provider, setProvider] = useState("auto");
  const [limit, setLimit] = useState(12);
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [saveAll, setSaveAll] = useState(true);

  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<DiscoveredResult[]>([]);
  const [meta, setMeta] = useState<{
    totalDiscovered: number;
    savedCount: number;
    duplicatesSkipped: number;
    providersSucceeded: string[];
    configuredProviders: string[];
    warnings: string[];
  } | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // LinkedIn Compliant Workbench state
  const [showLinkedIn, setShowLinkedIn] = useState(false);
  const [roleTitle, setRoleTitle] = useState("Founder OR CEO OR Owner");
  const [csvText, setCsvText] = useState("");
  const [importingCsv, setImportingCsv] = useState(false);

  const linkedInLinks = useMemo(
    () =>
      buildLinkedInCompliantSearches({
        country,
        city,
        industry,
        roleTitle,
        companyStage,
      }),
    [country, city, industry, roleTitle, companyStage]
  );

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/intelligence/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          country,
          stateRegion,
          city,
          industry,
          category,
          companyName,
          companySize,
          companyStage,
          websiteFilter,
          opportunityFilter,
          provider,
          limit,
          autoAnalyze,
          saveAll,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Discovery request failed." });
      } else {
        setResults(data.results || []);
        setMeta(data.meta || null);
        if (data.results?.length > 0) {
          setFeedback({
            type: "success",
            message: `Discovery completed: ${data.meta.totalDiscovered} candidate(s) evaluated, ${data.meta.savedCount} saved to CRM.`,
          });
        }
      }
    } catch {
      setFeedback({ type: "error", message: "Network failure during discovery." });
    } finally {
      setRunning(false);
    }
  };

  const handleCsvFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  };

  const handleImportCsv = async () => {
    if (!csvText.trim()) return;
    setImportingCsv(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/leads/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          csvText,
          defaultCountry: country,
          defaultIndustry:
            INDUSTRY_CATALOG.find((i) => i.id === industry)?.label ||
            "Technology Startups & SaaS Ventures",
          analyzeWebsites: autoAnalyze,
        }),
      });
      const d = await res.json();
      if (res.ok) {
        setFeedback({
          type: "success",
          message: `Imported ${d.importedCount} lead(s) to CRM (${d.duplicatesSkipped} duplicates skipped).`,
        });
        setCsvText("");
      } else {
        setFeedback({ type: "error", message: d.error || "CSV import failed." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error importing CSV." });
    } finally {
      setImportingCsv(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-5">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
            <Radar className="h-4 w-4" /> Global Lead Intelligence Engine
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-cream">
            Multi-Source Business Discovery & AI Client Matching
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowLinkedIn((v) => !v)}
            className="inline-flex items-center gap-2 border border-earth/60 bg-earth/20 px-4 py-2 font-mono text-xs text-cream hover:border-sage"
          >
            <Linkedin className="h-3.5 w-3.5 text-sage" />
            {showLinkedIn ? "Hide LinkedIn Workbench" : "LinkedIn & CSV Import"}
          </button>
          <Link
            href="/admin/integrations"
            className="border border-cream/20 px-4 py-2 font-mono text-xs text-cream hover:border-sage hover:text-sage"
          >
            Configure APIs →
          </Link>
        </div>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Compliant LinkedIn Prospecting & CSV Import Workbench */}
      {showLinkedIn && (
        <section className="space-y-5 border border-earth/50 bg-charcoal-deep p-6 text-xs">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cream/10 pb-4">
            <div>
              <h2 className="font-display text-lg font-bold text-cream">
                LinkedIn Terms-Compliant Prospecting & CSV Importer
              </h2>
              <p className="mt-1 max-w-3xl text-ash">{linkedInLinks.complianceNote}</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="block font-mono text-[10px] uppercase text-ash">
                Decision-Maker Role Filter
              </label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
              />
            </div>
            <div className="md:col-span-2 flex flex-wrap items-end gap-2">
              <a
                href={linkedInLinks.companySearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-sage/50 bg-sage/10 px-4 py-2 font-mono text-xs text-sage hover:bg-sage hover:text-charcoal"
              >
                Open LinkedIn Company Search <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={linkedInLinks.peopleDecisionMakersUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-cream/25 px-4 py-2 font-mono text-xs text-cream hover:border-sage"
              >
                Decision Makers Search <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={linkedInLinks.googleXrayCompanyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border border-cream/25 px-4 py-2 font-mono text-xs text-cream hover:border-earth-light"
              >
                Google Public X-Ray <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="border-t border-cream/10 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="font-mono text-[10px] uppercase text-sage">
                Import Permitted CSV Leads (Headers: business_name,country,city,industry,website,email,phone,notes)
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1.5 border border-cream/20 px-3 py-1.5 font-mono text-[11px] text-cream hover:border-sage">
                <Upload className="h-3.5 w-3.5" /> Load .csv File
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvFile}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={4}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder={"business_name,country,city,industry,website,email,phone,notes\nNorthstar Studio,United Kingdom,London,Architecture,https://example.org,hello@example.org,,LinkedIn Founder"}
              className="mt-2 w-full border border-cream/20 bg-charcoal p-3 font-mono text-[11px] text-cream"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                disabled={importingCsv || !csvText.trim()}
                onClick={handleImportCsv}
                className="bg-sage px-5 py-2 font-mono text-xs font-semibold uppercase text-charcoal hover:bg-cream disabled:opacity-50"
              >
                {importingCsv ? "Importing & Scoring..." : "Import CSV Leads to CRM"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Intelligent Multi-Filter Discovery Form */}
      <form
        onSubmit={handleDiscover}
        className="space-y-5 border border-cream/15 bg-charcoal-deep p-5 sm:p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Target Country / Market
            </label>
            <select
              value={country}
              onChange={(e) => {
                setCountry(e.target.value);
                const m = GLOBAL_MARKETS.find((x) => x.name === e.target.value);
                if (m) setCity(m.cityHub);
              }}
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            >
              {GLOBAL_MARKETS.map((m) => (
                <option key={m.code} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              State / Region (Optional)
            </label>
            <input
              type="text"
              value={stateRegion}
              onChange={(e) => setStateRegion(e.target.value)}
              placeholder="Texas, California, Bavaria..."
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              City / Metro
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="London, Austin, Dubai..."
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Industry
            </label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            >
              {INDUSTRY_CATALOG.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  {ind.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Business Category / Keyword
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g. boutique hotel, fintech..."
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Company Name Filter (Optional)
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Specific company keyword..."
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Company Stage
            </label>
            <select
              value={companyStage}
              onChange={(e) =>
                setCompanyStage(e.target.value as "All" | "Startup" | "Established")
              }
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            >
              <option value="All">All Stages</option>
              <option value="Startup">Startups & New Ventures</option>
              <option value="Established">Established Businesses</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Website Availability
            </label>
            <select
              value={websiteFilter}
              onChange={(e) =>
                setWebsiteFilter(e.target.value as "all" | "no_website" | "has_website")
              }
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            >
              <option value="all">All Businesses</option>
              <option value="no_website">No Website (New Build Target)</option>
              <option value="has_website">Existing Website (Redesign Target)</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Opportunity Filter
            </label>
            <select
              value={opportunityFilter}
              onChange={(e) => setOpportunityFilter(e.target.value as OpportunityFilterId)}
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            >
              {OPPORTUNITY_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Discovery Source / API
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            >
              <option value="auto">Auto (All Keyed Providers)</option>
              <option value="wikidata">Wikidata Directory (Free, No Key)</option>
              <option value="geoapify">Geoapify Places (Free 3k/day)</option>
              <option value="tomtom">TomTom Search (Freemium)</option>
              <option value="companies_house">UK Companies House (Free)</option>
              <option value="google_cse">Google Custom Search (100/day)</option>
              <option value="brave_search">Brave Search API</option>
              <option value="serper">Serper Google Search</option>
              <option value="google_places">Google Places (New)</option>
              <option value="foursquare">Foursquare Places (500/mo)</option>
              <option value="overpass">OSM Overpass (Self-Hosted)</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Business Size
            </label>
            <select
              value={companySize}
              onChange={(e) => setCompanySize(e.target.value)}
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            >
              <option>Small / Local</option>
              <option>Growth / Mid-Market</option>
              <option>Enterprise</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-ash">
              Max Results
            </label>
            <input
              type="number"
              min={1}
              max={40}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream focus:border-sage focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-4">
          <div className="flex flex-wrap items-center gap-6 text-xs text-cream/85">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={autoAnalyze}
                onChange={(e) => setAutoAnalyze(e.target.checked)}
                className="accent-sage"
              />
              Run Website Opportunity Scanner automatically
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={saveAll}
                onChange={(e) => setSaveAll(e.target.checked)}
                className="accent-sage"
              />
              Auto-save qualified leads to CRM (deduplicated)
            </label>
          </div>

          <button
            type="submit"
            disabled={running}
            className="inline-flex w-full items-center justify-center gap-2 bg-sage px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-charcoal hover:bg-cream disabled:opacity-50 sm:w-auto"
          >
            <Search className="h-3.5 w-3.5" />
            {running ? "Discovering & Matching..." : "Run Global Discovery"}
          </button>
        </div>
      </form>

      {meta && (
        <div className="space-y-3">
          {meta.warnings.length > 0 && (
            <div className="border border-earth bg-earth/15 p-4 text-xs text-cream">
              <div className="flex items-center gap-2 font-mono uppercase tracking-wider text-earth-light">
                <AlertTriangle className="h-4 w-4" /> Provider Diagnostics
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-cream/85">
                {meta.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-4">
            <div className="border border-cream/10 bg-charcoal-deep p-4">
              <span className="font-mono text-[10px] uppercase text-ash">Found</span>
              <p className="mt-1 font-display text-2xl font-bold">{meta.totalDiscovered}</p>
            </div>
            <div className="border border-cream/10 bg-charcoal-deep p-4">
              <span className="font-mono text-[10px] uppercase text-ash">Saved New</span>
              <p className="mt-1 font-display text-2xl font-bold text-sage">{meta.savedCount}</p>
            </div>
            <div className="border border-cream/10 bg-charcoal-deep p-4">
              <span className="font-mono text-[10px] uppercase text-ash">Duplicates Skipped</span>
              <p className="mt-1 font-display text-2xl font-bold">{meta.duplicatesSkipped}</p>
            </div>
            <div className="border border-cream/10 bg-charcoal-deep p-4">
              <span className="font-mono text-[10px] uppercase text-ash">Sources Succeeded</span>
              <p className="mt-1 font-mono text-xs text-cream">
                {meta.providersSucceeded.length > 0 ? meta.providersSucceeded.join(", ") : "None"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Results List with AI Client Matching Card */}
      <div className="space-y-4">
        {results.map((item, idx) => (
          <div
            key={`${item.businessName}-${idx}`}
            className="border border-cream/15 bg-charcoal-deep p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-display text-lg font-bold text-cream">
                    {item.businessName}
                  </h3>
                  <span className="border border-cream/15 px-2 py-0.5 font-mono text-[10px] uppercase text-ash">
                    {item.sourceProvider}
                  </span>
                  {item.duplicate && (
                    <span className="border border-earth bg-earth/20 px-2 py-0.5 font-mono text-[10px] uppercase text-earth-light">
                      Already in CRM
                    </span>
                  )}
                  {item.usedAi && (
                    <span className="inline-flex items-center gap-1 border border-sage/40 px-2 py-0.5 font-mono text-[10px] text-sage">
                      <Sparkles className="h-3 w-3" /> Gemini Matched
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-ash">
                  {item.industry} · {item.city}
                  {item.stateRegion ? `, ${item.stateRegion}` : ""}, {item.country}
                </p>
                <div className="mt-2 flex flex-wrap gap-4 font-mono text-xs">
                  {item.websiteUrl ? (
                    <a
                      href={item.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sage hover:underline"
                    >
                      <Globe className="h-3.5 w-3.5" /> {item.websiteUrl}
                    </a>
                  ) : (
                    <span className="text-earth-light">No Website Listed (High Opportunity)</span>
                  )}
                  {item.phone && (
                    <a
                      href={`tel:${item.phone.replace(/[^+\d]/g, "")}`}
                      className="text-cream/80 underline-offset-4 hover:text-sage hover:underline"
                    >
                      {item.phone}
                    </a>
                  )}
                </div>
              </div>

              {item.score !== null && (
                <div className="text-right">
                  <div className="font-display text-2xl font-bold text-sage">
                    {item.score}/100
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-wider text-cream">
                    {item.tier}
                  </div>
                </div>
              )}
            </div>

            {item.matchProfile && (
              <div className="mt-4 grid gap-3 border-t border-cream/10 pt-3 text-xs md:grid-cols-2">
                <div className="border border-cream/10 bg-charcoal p-3">
                  <span className="font-mono text-[10px] uppercase text-earth-light">
                    Verified Problem & Recommendation
                  </span>
                  <p className="mt-1 font-semibold text-cream">
                    {item.matchProfile.recommendedService}
                  </p>
                  <p className="mt-1 text-ash">{item.matchProfile.potentialProblem}</p>
                </div>
                <div className="border border-cream/10 bg-charcoal p-3">
                  <span className="font-mono text-[10px] uppercase text-sage">
                    Business Opportunity & Outreach Angle
                  </span>
                  <p className="mt-1 text-cream/90">{item.matchProfile.businessOpportunity}</p>
                  <p className="mt-1 text-ash">{item.matchProfile.suggestedOutreachApproach}</p>
                </div>
              </div>
            )}

            {item.recommendedServices && item.recommendedServices.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {item.recommendedServices.map((svc) => (
                    <span
                      key={svc}
                      className="border border-sage/30 bg-sage/5 px-2 py-0.5 font-mono text-[10px] text-sage"
                    >
                      {svc}
                    </span>
                  ))}
                </div>
                {item.id && (
                  <Link
                    href={`/admin/crm/${item.id}`}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-cream hover:text-sage"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-sage" /> Open Full Lead Profile →
                  </Link>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
