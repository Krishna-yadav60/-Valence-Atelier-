"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Copy, RefreshCw, Send, ShieldCheck, Sparkles } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import type { LeadRecord, OutreachDraftFormat, OutreachDraftRecord } from "@/lib/types";

interface DraftWithLead extends OutreachDraftRecord {
  business_name?: string;
  country?: string;
  industry?: string;
  unsubscribed?: number;
}

const FORMAT_OPTIONS: Array<{ id: OutreachDraftFormat; label: string }> = [
  { id: "cold_email", label: "1. Professional Cold Email" },
  { id: "linkedin_connect", label: "2. LinkedIn Connection Request" },
  { id: "linkedin_intro", label: "3. LinkedIn Introduction Message" },
  { id: "follow_up", label: "4. Follow-Up Email" },
  { id: "proposal_intro", label: "5. Business Proposal Introduction" },
  { id: "redesign_proposal", label: "6. Website Redesign Proposal" },
  { id: "mobile_app_proposal", label: "7. Mobile App Development Proposal" },
];

function OutreachInner() {
  const sp = useSearchParams();
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [drafts, setDrafts] = useState<DraftWithLead[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [draftType, setDraftType] = useState<OutreachDraftFormat>("cold_email");
  const [activeDraft, setActiveDraft] = useState<DraftWithLead | null>(null);
  const [generating, setGenerating] = useState(false);
  const [sending, setSending] = useState(false);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadAll = async () => {
    const [lRes, dRes] = await Promise.all([
      fetch("/api/admin/leads"),
      fetch("/api/admin/outreach"),
    ]);
    if (lRes.ok) {
      const ld = await lRes.json();
      setLeads(ld.leads || []);
      const qLead = sp.get("leadId");
      if (qLead) setSelectedLeadId(qLead);
      else if (ld.leads?.[0]?.id && !selectedLeadId) setSelectedLeadId(ld.leads[0].id);
    }
    if (dRes.ok) {
      const dd = await dRes.json();
      setDrafts(dd.drafts || []);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async (overrideType?: OutreachDraftFormat, overrideLeadId?: string) => {
    const targetLead = overrideLeadId || selectedLeadId;
    const targetType = overrideType || draftType;
    if (!targetLead) return;
    setGenerating(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          leadId: targetLead,
          draftType: targetType,
        }),
      });
      const data = await res.json();
      if (res.ok && data.draft) {
        await loadAll();
        setActiveDraft(data.draft);
        setFeedback({
          type: "success",
          message: data.usedAi
            ? "Personalized draft generated via Gemini AI. Review and approve before sending."
            : "Draft synthesized from verified audit observations. Review and approve before sending.",
        });
      } else {
        setFeedback({ type: "error", message: data.error || "Could not generate draft." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error generating draft." });
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveDraft = async (approve = false) => {
    if (!activeDraft) return;
    const res = await fetch("/api/admin/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update",
        draftId: activeDraft.id,
        subject: activeDraft.subject,
        body: activeDraft.body,
        targetEmail: activeDraft.target_email,
        complianceChecked: Boolean(activeDraft.compliance_checked),
        humanApproved: approve ? true : Boolean(activeDraft.human_approved),
      }),
    });
    const d = await res.json();
    if (res.ok && d.draft) {
      setActiveDraft({ ...activeDraft, ...d.draft });
      await loadAll();
      setFeedback({
        type: "success",
        message: approve ? "Draft approved by human operator." : "Draft saved.",
      });
    } else {
      setFeedback({ type: "error", message: d.error || "Could not save draft." });
    }
  };

  const handleCopy = async () => {
    if (!activeDraft) return;
    try {
      await navigator.clipboard.writeText(
        activeDraft.draft_type === "linkedin_connect"
          ? activeDraft.body
          : `Subject: ${activeDraft.subject}\n\n${activeDraft.body}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFeedback({ type: "error", message: "Clipboard permission unavailable in browser." });
    }
  };

  const handleSend = async () => {
    if (!activeDraft) return;
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/outreach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", draftId: activeDraft.id }),
      });
      const d = await res.json();
      if (res.ok && d.sent) {
        setFeedback({
          type: "success",
          message: `Email dispatched via ${d.provider} (ID: ${d.messageId || "ok"}).`,
        });
        await loadAll();
      } else {
        setFeedback({
          type: "error",
          message: d.error || "Unable to send email.",
        });
        await loadAll();
      }
    } catch {
      setFeedback({ type: "error", message: "Network error sending email." });
    } finally {
      setSending(false);
    }
  };

  const isLinkedInOnly =
    activeDraft?.draft_type === "linkedin_connect" ||
    activeDraft?.draft_type === "linkedin_intro" ||
    activeDraft?.draft_type === "linkedin";

  return (
    <div className="space-y-6">
      <div className="border-b border-cream/10 pb-5">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
          <Send className="h-4 w-4" /> Smart Client Outreach Generator
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-cream">
          Consultative 7-Format Message Studio (Human-Approved)
        </h1>
        <p className="mt-1 text-xs text-ash">
          Generates natural, non-generic messages grounded in verified website audit
          observations. Automated bulk sending is strictly disabled.
        </p>
      </div>

      {/* Generator Bar */}
      <div className="flex flex-wrap items-end gap-4 border border-cream/15 bg-charcoal-deep p-5">
        <div className="min-w-[240px] flex-1">
          <label className="block font-mono text-[10px] uppercase text-ash">
            Target CRM Lead
          </label>
          <select
            value={selectedLeadId}
            onChange={(e) => setSelectedLeadId(e.target.value)}
            className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream"
          >
            {leads.length === 0 && <option value="">No leads in CRM yet</option>}
            {leads.map((l) => (
              <option key={l.id} value={l.id}>
                {l.business_name} ({l.country}) — {l.score}/100
              </option>
            ))}
          </select>
        </div>

        <div className="w-full sm:w-64">
          <label className="block font-mono text-[10px] uppercase text-ash">
            Outreach Format (7 Supported)
          </label>
          <select
            value={draftType}
            onChange={(e) => setDraftType(e.target.value as OutreachDraftFormat)}
            className="mt-1.5 w-full border border-cream/20 bg-charcoal px-3 py-2.5 text-xs text-cream"
          >
            {FORMAT_OPTIONS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          disabled={generating || !selectedLeadId}
          onClick={() => handleGenerate()}
          className="inline-flex w-full items-center justify-center gap-2 bg-sage px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-charcoal hover:bg-cream disabled:opacity-50 sm:w-auto"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {generating ? "Drafting..." : "Generate Draft"}
        </button>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          <h2 className="font-mono text-xs uppercase tracking-wider text-ash">
            Previous Drafts & Sent Log ({drafts.length})
          </h2>
          {drafts.length === 0 ? (
            <div className="border border-dashed border-cream/15 p-8 text-center text-xs text-ash">
              No drafts generated yet.
            </div>
          ) : (
            <div className="max-h-[540px] space-y-2 overflow-y-auto">
              {drafts.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setActiveDraft(d)}
                  className={`block w-full border p-3.5 text-left text-xs ${
                    activeDraft?.id === d.id
                      ? "border-sage bg-sage/10"
                      : "border-cream/10 bg-charcoal-deep hover:border-cream/25"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-cream">
                      {d.business_name || d.lead_id}
                    </span>
                    <span className="font-mono text-[10px] uppercase text-sage">
                      {d.status}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-ash">{d.subject || d.draft_type}</p>
                  <span className="mt-1 block font-mono text-[10px] text-earth-light">
                    {d.draft_type.replace(/_/g, " ")} · {d.created_at.slice(0, 10)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          {activeDraft ? (
            <div className="space-y-4 border border-cream/15 bg-charcoal-deep p-6 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream/10 pb-3">
                <span className="font-mono uppercase text-sage">
                  {activeDraft.draft_type.replace(/_/g, " ")} · Status: {activeDraft.status}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 border border-cream/20 px-2.5 py-1 font-mono text-[11px] text-cream hover:border-sage"
                  >
                    <Copy className="h-3 w-3" /> {copied ? "Copied!" : "Copy"}
                  </button>
                  <button
                    type="button"
                    disabled={generating}
                    onClick={() =>
                      handleGenerate(
                        activeDraft.draft_type as OutreachDraftFormat,
                        activeDraft.lead_id
                      )
                    }
                    className="inline-flex items-center gap-1 border border-cream/20 px-2.5 py-1 font-mono text-[11px] text-cream hover:border-earth-light"
                  >
                    <RefreshCw className="h-3 w-3" /> Regenerate
                  </button>
                  {activeDraft.human_approved ? (
                    <span className="inline-flex items-center gap-1 text-sage">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approved
                    </span>
                  ) : (
                    <span className="text-earth-light">Pending Approval</span>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Recipient Email
                  </label>
                  <input
                    type="email"
                    value={activeDraft.target_email}
                    onChange={(e) =>
                      setActiveDraft({ ...activeDraft, target_email: e.target.value })
                    }
                    placeholder="owner@business.com"
                    className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    value={activeDraft.subject}
                    onChange={(e) =>
                      setActiveDraft({ ...activeDraft, subject: e.target.value })
                    }
                    className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between">
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Message Body
                  </label>
                  {activeDraft.draft_type === "linkedin_connect" && (
                    <span
                      className={`font-mono text-[10px] ${
                        activeDraft.body.length > 300 ? "text-red-300" : "text-sage"
                      }`}
                    >
                      {activeDraft.body.length} / 300 chars
                    </span>
                  )}
                </div>
                <textarea
                  rows={10}
                  value={activeDraft.body}
                  onChange={(e) =>
                    setActiveDraft({ ...activeDraft, body: e.target.value })
                  }
                  className="mt-1 w-full border border-cream/20 bg-charcoal p-3 font-sans text-xs leading-relaxed text-cream"
                />
              </div>

              <label className="flex items-start gap-2.5 border border-cream/10 bg-charcoal p-3 text-xs text-cream/85">
                <input
                  type="checkbox"
                  checked={Boolean(activeDraft.compliance_checked)}
                  onChange={(e) =>
                    setActiveDraft({
                      ...activeDraft,
                      compliance_checked: e.target.checked ? 1 : 0,
                    })
                  }
                  className="mt-0.5 accent-sage"
                />
                <span>
                  <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-sage" />
                  I confirm this is an individualized business message compliant with GDPR,
                  CAN-SPAM, LinkedIn policy, and opt-out rules (not bulk spam).
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-cream/10 pt-4">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveDraft(false)}
                    className="border border-cream/20 px-4 py-2 font-mono text-xs text-cream hover:border-sage"
                  >
                    Save Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveDraft(true)}
                    className="border border-earth bg-earth/25 px-4 py-2 font-mono text-xs text-cream hover:bg-earth"
                  >
                    Approve Draft
                  </button>
                </div>

                {!isLinkedInOnly && (
                  <button
                    type="button"
                    disabled={
                      sending ||
                      !activeDraft.human_approved ||
                      !activeDraft.compliance_checked
                    }
                    onClick={handleSend}
                    className="inline-flex items-center gap-2 bg-sage px-5 py-2.5 font-mono text-xs font-semibold uppercase text-charcoal hover:bg-cream disabled:opacity-40"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {sending ? "Sending..." : "Send Approved Email"}
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-cream/15 p-10 text-center text-xs text-ash">
              Select a previous draft on the left or generate a tailored message above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdminOutreachPage() {
  return (
    <Suspense fallback={<div className="text-xs text-ash">Loading outreach console...</div>}>
      <OutreachInner />
    </Suspense>
  );
}
