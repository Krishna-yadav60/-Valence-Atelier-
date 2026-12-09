"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, ExternalLink, Globe, Mail, Phone, Play } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import type { ClientMatchProfile, LeadRecord, ScoreFactor, WebsiteAuditRecord } from "@/lib/types";

export default function LeadProfilePage() {
  const params = useParams<{ id: string }>();
  const leadId = params?.id || "";

  const [lead, setLead] = useState<LeadRecord | null>(null);
  const [audits, setAudits] = useState<WebsiteAuditRecord[]>([]);
  const [communications, setCommunications] = useState<
    Array<{ id: string; channel: string; subject: string; content: string; created_at: string }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [auditing, setAuditing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`);
      if (res.ok) {
        const d = await res.json();
        setLead(d.lead);
        setAudits(d.audits || []);
        setCommunications(d.communications || []);
      } else {
        setFeedback({ type: "error", message: "Lead profile not found." });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (leadId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadId]);

  const runAudit = async () => {
    if (!lead?.website_url) return;
    setAuditing(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: lead.website_url,
          leadId: lead.id,
          includePageSpeed: true,
        }),
      });
      if (res.ok) {
        setFeedback({ type: "success", message: "Website opportunity audit completed." });
        await load();
      } else {
        setFeedback({ type: "error", message: "Failed to run website audit." });
      }
    } finally {
      setAuditing(false);
    }
  };

  if (loading) {
    return <div className="font-mono text-xs text-ash">Loading lead profile...</div>;
  }

  if (!lead) {
    return (
      <div className="space-y-4">
        <Link href="/admin/crm" className="inline-flex items-center gap-2 font-mono text-xs text-sage">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to CRM
        </Link>
        <FeedbackBanner type="error" message="Lead record not found." />
      </div>
    );
  }

  const factors: ScoreFactor[] = (() => {
    try {
      return JSON.parse(lead.score_breakdown_json || "[]");
    } catch {
      return [];
    }
  })();

  const services: string[] = (() => {
    try {
      return JSON.parse(lead.potential_services_json || "[]");
    } catch {
      return [];
    }
  })();

  const matchProfile: ClientMatchProfile | null = (() => {
    try {
      const p = JSON.parse(lead.match_profile_json || "{}");
      return p.recommendedService ? p : null;
    } catch {
      return null;
    }
  })();

  const latestAudit = audits[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-5">
        <div>
          <Link
            href="/admin/crm"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-ash hover:text-sage"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to CRM Pipeline
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-cream">
            {lead.business_name}
          </h1>
          <p className="mt-1 text-xs text-ash">
            {lead.industry} · {lead.company_stage || "Established"} · {lead.city}
            {lead.state_region ? `, ${lead.state_region}` : ""}, {lead.country}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/admin/outreach?leadId=${lead.id}`}
            className="bg-sage px-4 py-2 font-mono text-xs font-semibold uppercase text-charcoal hover:bg-cream"
          >
            Generate Outreach
          </Link>
          {lead.website_url && (
            <button
              type="button"
              disabled={auditing}
              onClick={runAudit}
              className="inline-flex items-center gap-1.5 border border-cream/25 px-4 py-2 font-mono text-xs text-cream hover:border-sage disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {auditing ? "Auditing..." : "Re-Run Website Audit"}
            </button>
          )}
        </div>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Core Metadata Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Lead Score</span>
          <p className="mt-1 font-display text-2xl font-bold text-sage">
            {lead.score}/100
          </p>
          <span className="text-cream/80">{lead.score_tier}</span>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">CRM Status & Priority</span>
          <p className="mt-1 font-display text-lg font-bold text-cream">{lead.status}</p>
          <span className="text-earth-light">
            Priority: {lead.priority} · Follow-up: {lead.follow_up_date || "Unscheduled"}
          </span>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Discovery Source</span>
          <p className="mt-1 font-mono text-sm text-cream">{lead.source_provider}</p>
          <span className="text-ash">Discovered: {lead.created_at.slice(0, 10)}</span>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4 space-y-1.5">
          <span className="font-mono text-[10px] uppercase text-ash">Public Contacts</span>
          {lead.website_url ? (
            <a
              href={lead.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 truncate text-sage hover:underline"
            >
              <Globe className="h-3 w-3 shrink-0" /> {lead.website_url}
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          ) : (
            <p className="text-earth-light">No website listed</p>
          )}
          {lead.phone && (
            <a
              href={`tel:${lead.phone.replace(/[^+\d]/g, "")}`}
              className="flex items-center gap-1 text-cream hover:text-sage"
            >
              <Phone className="h-3 w-3" /> {lead.phone}
            </a>
          )}
          {lead.email && (
            <a
              href={`mailto:${lead.email}`}
              className="flex items-center gap-1 text-cream hover:text-sage"
            >
              <Mail className="h-3 w-3" /> {lead.email}
            </a>
          )}
        </div>
      </div>

      {/* Client Matching & Opportunity */}
      <div className="grid gap-6 lg:grid-cols-2 text-xs">
        <div className="border border-cream/15 bg-charcoal-deep p-6 space-y-3">
          <h2 className="font-mono uppercase tracking-wider text-sage">
            Client Match & Opportunity Intelligence
          </h2>
          <p className="text-cream/90 leading-relaxed">{lead.ai_summary}</p>
          {matchProfile && (
            <div className="space-y-2 border-t border-cream/10 pt-3">
              <p>
                <span className="text-ash">Potential Problem:</span>{" "}
                <span className="text-cream">{matchProfile.potentialProblem}</span>
              </p>
              <p>
                <span className="text-ash">Recommended Service:</span>{" "}
                <span className="text-sage font-semibold">{matchProfile.recommendedService}</span>
              </p>
              <p>
                <span className="text-ash">Opportunity:</span>{" "}
                <span className="text-cream">{matchProfile.businessOpportunity}</span>
              </p>
              <p>
                <span className="text-ash">Suggested Approach:</span>{" "}
                <span className="text-cream/85">{matchProfile.suggestedOutreachApproach}</span>
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 pt-2">
            {services.map((s) => (
              <span
                key={s}
                className="border border-sage/40 bg-sage/10 px-2.5 py-0.5 font-mono text-[10px] text-sage"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="border border-cream/15 bg-charcoal-deep p-6 space-y-3">
          <h2 className="font-mono uppercase tracking-wider text-earth-light">
            Score Breakdown & Website Audit
          </h2>
          {factors.map((f) => (
            <div key={f.criterion} className="border-b border-cream/5 pb-2">
              <div className="flex justify-between font-mono">
                <span className="text-cream">{f.criterion}</span>
                <span className="text-sage">
                  +{f.points}/{f.maxPoints}
                </span>
              </div>
              <p className="mt-0.5 text-ash">{f.reason}</p>
            </div>
          ))}
          {latestAudit && (
            <div className="border border-cream/10 bg-charcoal p-3">
              <p className="font-mono text-[10px] uppercase text-sage">
                Latest Audit ({latestAudit.analyzed_at.slice(0, 10)})
              </p>
              <p className="mt-1 text-cream/85">
                HTTPS: {latestAudit.https_enabled ? "Yes" : "No"} · Viewport:{" "}
                {latestAudit.has_viewport ? "Yes" : "No"} · PSI Perf:{" "}
                {latestAudit.psi_performance ?? "—"} · Broken Links:{" "}
                {latestAudit.broken_links_count}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Notes & Communication History */}
      <div className="grid gap-6 lg:grid-cols-2 text-xs">
        <div className="border border-cream/15 bg-charcoal-deep p-6">
          <h2 className="font-mono uppercase tracking-wider text-cream">Notes</h2>
          <p className="mt-3 whitespace-pre-wrap text-cream/85">
            {lead.notes || "No notes recorded yet."}
          </p>
        </div>
        <div className="border border-cream/15 bg-charcoal-deep p-6">
          <h2 className="font-mono uppercase tracking-wider text-cream">
            Contact History ({communications.length})
          </h2>
          <div className="mt-3 space-y-2">
            {communications.length === 0 ? (
              <p className="text-ash">No communication history logged yet.</p>
            ) : (
              communications.map((c) => (
                <div key={c.id} className="border border-cream/10 bg-charcoal p-2.5">
                  <span className="font-mono text-sage">{c.channel}</span> ·{" "}
                  <span className="text-ash">{c.created_at.slice(0, 16)}</span>
                  <p className="mt-1 text-cream/85">{c.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
