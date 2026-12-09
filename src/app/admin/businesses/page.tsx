"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Globe, Play, ShieldAlert, ShieldCheck } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import type { LeadRecord, WebsiteAuditRecord } from "@/lib/types";

export default function DiscoveredBusinessesPage() {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [audits, setAudits] = useState<WebsiteAuditRecord[]>([]);
  const [customUrl, setCustomUrl] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [standaloneReport, setStandaloneReport] = useState<Record<string, unknown> | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadLeads = async () => {
    const res = await fetch("/api/admin/leads");
    if (res.ok) {
      const d = await res.json();
      setLeads(d.leads || []);
    }
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const inspectLead = async (lead: LeadRecord) => {
    setSelectedLead(lead);
    setStandaloneReport(null);
    const res = await fetch(`/api/admin/leads/${lead.id}`);
    if (res.ok) {
      const d = await res.json();
      setAudits(d.audits || []);
    }
  };

  const runLeadAudit = async (url: string, leadId?: string) => {
    setAnalyzing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, leadId, includePageSpeed: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: "error", message: data.error || "Website audit failed." });
        return;
      }
      if (leadId && selectedLead) {
        await inspectLead(selectedLead);
        await loadLeads();
        setFeedback({ type: "success", message: `Audit completed for ${url}.` });
      } else {
        setStandaloneReport(data.report || null);
        setFeedback({ type: "success", message: `Deep website analysis finished for ${url}.` });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error running website audit." });
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-cream/10 pb-5">
        <h1 className="font-display text-2xl font-bold text-cream">
          Discovered Businesses & Website Analysis Engine
        </h1>
        <p className="mt-1 text-xs text-ash">
          Inspect discovered businesses, run live HTTPS/mobile/SEO/PageSpeed audits, and
          launch tailored outreach drafts.
        </p>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Standalone URL Analyzer */}
      <div className="border border-cream/15 bg-charcoal-deep p-5">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-sage">
          Quick Website Audit (Any Public Domain)
        </p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="url"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="https://example-business.com"
            className="flex-1 border border-cream/20 bg-charcoal px-4 py-2.5 text-sm text-cream focus:border-sage focus:outline-none"
          />
          <button
            type="button"
            disabled={analyzing || !customUrl.trim()}
            onClick={() => runLeadAudit(customUrl)}
            className="inline-flex items-center justify-center gap-2 bg-sage px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-charcoal hover:bg-cream disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {analyzing ? "Auditing..." : "Run Deep Audit"}
          </button>
        </div>

        {standaloneReport && (
          <div className="mt-4 border border-earth/40 bg-charcoal p-4 text-xs">
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <span className="text-ash">Reachable:</span>{" "}
                <span className="text-cream">
                  {standaloneReport.reachable ? "Yes" : "No"} (HTTP{" "}
                  {String(standaloneReport.statusCode ?? "-")})
                </span>
              </div>
              <div>
                <span className="text-ash">HTTPS:</span>{" "}
                <span className="text-cream">
                  {standaloneReport.httpsEnabled ? "Enabled" : "Missing"}
                </span>
              </div>
              <div>
                <span className="text-ash">Mobile Viewport:</span>{" "}
                <span className="text-cream">
                  {standaloneReport.hasViewport ? "Present" : "Missing"}
                </span>
              </div>
              <div>
                <span className="text-ash">PSI Mobile Perf:</span>{" "}
                <span className="text-sage">
                  {standaloneReport.psiPerformance !== null
                    ? `${standaloneReport.psiPerformance}/100`
                    : "N/A"}
                </span>
              </div>
            </div>
            <div className="mt-3">
              <span className="font-mono text-[10px] uppercase text-earth-light">
                Recommended Improvements:
              </span>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-cream/85">
                {((standaloneReport.improvements as string[]) || []).map((imp) => (
                  <li key={imp}>{imp}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Directory + Detail Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          {leads.length === 0 ? (
            <div className="border border-dashed border-cream/15 p-8 text-center text-xs text-ash">
              No businesses discovered yet. Use{" "}
              <Link href="/admin/intelligence" className="text-sage underline">
                Global Lead Intelligence
              </Link>{" "}
              or add manually in{" "}
              <Link href="/admin/crm" className="text-sage underline">
                CRM
              </Link>
              .
            </div>
          ) : (
            leads.map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => inspectLead(lead)}
                className={`block w-full border p-4 text-left transition-colors ${
                  selectedLead?.id === lead.id
                    ? "border-sage bg-sage/10"
                    : "border-cream/10 bg-charcoal-deep hover:border-cream/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-cream">
                    {lead.business_name}
                  </span>
                  <span className="font-mono text-xs font-semibold text-sage">
                    {lead.score}/100
                  </span>
                </div>
                <p className="mt-1 text-xs text-ash">
                  {lead.industry} · {lead.city}, {lead.country}
                </p>
                <p className="mt-1 font-mono text-[11px] text-cream/70">
                  {lead.website_url || "No Website Listed"}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-6">
          {selectedLead ? (
            <div className="border border-cream/15 bg-charcoal-deep p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 border-b border-cream/10 pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold">
                    {selectedLead.business_name}
                  </h2>
                  <p className="text-xs text-ash">
                    {selectedLead.address || `${selectedLead.city}, ${selectedLead.country}`}
                  </p>
                </div>
                <span className="border border-sage/40 px-2.5 py-1 font-mono text-xs text-sage">
                  {selectedLead.score}/100 · {selectedLead.score_tier}
                </span>
              </div>

              <div className="text-xs leading-relaxed text-cream/85">
                {selectedLead.ai_summary}
              </div>

              {(selectedLead.phone || selectedLead.email) && (
                <div className="flex flex-wrap gap-4 font-mono text-xs">
                  {selectedLead.phone && (
                    <a
                      href={`tel:${selectedLead.phone.replace(/[^+\d]/g, "")}`}
                      className="text-sage underline-offset-4 hover:underline"
                    >
                      {selectedLead.phone}
                    </a>
                  )}
                  {selectedLead.email && (
                    <a
                      href={`mailto:${selectedLead.email}`}
                      className="text-cream/85 underline-offset-4 hover:text-sage hover:underline"
                    >
                      {selectedLead.email}
                    </a>
                  )}
                </div>
              )}

              {selectedLead.website_url && (
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={selectedLead.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-sage hover:underline"
                  >
                    <Globe className="h-3.5 w-3.5" /> {selectedLead.website_url}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    disabled={analyzing}
                    onClick={() => runLeadAudit(selectedLead.website_url, selectedLead.id)}
                    className="border border-sage/50 px-3 py-1.5 font-mono text-[11px] text-sage hover:bg-sage hover:text-charcoal"
                  >
                    {analyzing ? "Running Audit..." : "Re-Run Full PSI + HTML Audit"}
                  </button>
                </div>
              )}

              {audits.length > 0 && (
                <div className="space-y-3 border-t border-cream/10 pt-4">
                  <h3 className="font-mono text-xs uppercase tracking-wider text-earth-light">
                    Latest Website Analysis Report
                  </h3>
                  {(() => {
                    const a = audits[0];
                    const indicators: string[] = JSON.parse(a.outdated_indicators_json || "[]");
                    const improvements: string[] = JSON.parse(a.improvements_json || "[]");
                    return (
                      <div className="space-y-3 text-xs">
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          <div className="border border-cream/10 bg-charcoal p-2.5">
                            <span className="block text-[10px] text-ash">HTTPS</span>
                            <span className="mt-1 inline-flex items-center gap-1 text-cream">
                              {a.https_enabled ? (
                                <ShieldCheck className="h-3.5 w-3.5 text-sage" />
                              ) : (
                                <ShieldAlert className="h-3.5 w-3.5 text-red-400" />
                              )}
                              {a.https_enabled ? "Yes" : "No"}
                            </span>
                          </div>
                          <div className="border border-cream/10 bg-charcoal p-2.5">
                            <span className="block text-[10px] text-ash">Mobile Tag</span>
                            <span className="mt-1 block text-cream">
                              {a.has_viewport ? "Responsive" : "Missing"}
                            </span>
                          </div>
                          <div className="border border-cream/10 bg-charcoal p-2.5">
                            <span className="block text-[10px] text-ash">PSI Perf</span>
                            <span className="mt-1 block text-sage">
                              {a.psi_performance ?? "—"}
                            </span>
                          </div>
                          <div className="border border-cream/10 bg-charcoal p-2.5">
                            <span className="block text-[10px] text-ash">Broken Links</span>
                            <span className="mt-1 block text-cream">
                              {a.broken_links_count}
                            </span>
                          </div>
                        </div>

                        {indicators.length > 0 && (
                          <div>
                            <span className="font-mono text-[10px] uppercase text-ash">
                              Observed Issues:
                            </span>
                            <ul className="mt-1 list-disc pl-5 text-cream/80">
                              {indicators.map((ind) => (
                                <li key={ind}>{ind}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div>
                          <span className="font-mono text-[10px] uppercase text-sage">
                            Pitch Opportunities:
                          </span>
                          <ul className="mt-1 list-disc pl-5 text-cream/85">
                            {improvements.map((imp) => (
                              <li key={imp}>{imp}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              <div className="flex gap-3 border-t border-cream/10 pt-4">
                <Link
                  href={`/admin/outreach?leadId=${selectedLead.id}`}
                  className="bg-sage px-4 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-charcoal hover:bg-cream"
                >
                  Draft Outreach →
                </Link>
                <Link
                  href="/admin/crm"
                  className="border border-cream/20 px-4 py-2 font-mono text-xs uppercase tracking-wider text-cream hover:border-sage"
                >
                  Open in CRM
                </Link>
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-cream/15 p-10 text-center text-xs text-ash">
              Select a business on the left to inspect its score breakdown and technical
              website report.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
