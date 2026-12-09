"use client";

import { useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import type { InquiryRecord } from "@/lib/types";

const INQUIRY_STATUSES: InquiryRecord["status"][] = [
  "New",
  "Reviewing",
  "Responded",
  "Meeting Scheduled",
  "Active Project",
  "Archived",
];

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [selected, setSelected] = useState<InquiryRecord | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const load = async () => {
    try {
      const res = await fetch("/api/admin/inquiries");
      if (res.ok) {
        const d = await res.json();
        setInquiries(d.inquiries || []);
      } else {
        setFeedback({ type: "error", message: "Failed to load inquiries." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error loading inquiries." });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateInquiry = async (
    id: string,
    patch: { status?: InquiryRecord["status"]; notes?: string }
  ) => {
    try {
      const res = await fetch("/api/admin/inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (res.ok) {
        const d = await res.json();
        setSelected(d.inquiry);
        setInquiries((prev) => prev.map((i) => (i.id === id ? d.inquiry : i)));
        setFeedback({ type: "success", message: `Updated inquiry ${d.inquiry.inquiry_code}.` });
      } else {
        setFeedback({ type: "error", message: "Unable to update inquiry." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error updating inquiry." });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-cream/10 pb-5">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
          <Inbox className="h-4 w-4" /> Inbound Client Briefs
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-cream">
          Project Inquiries
        </h1>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-6">
          {inquiries.length === 0 ? (
            <div className="border border-dashed border-cream/15 p-8 text-center text-xs text-ash">
              No inbound project inquiries submitted yet. Test via{" "}
              <a href="/contact" className="text-sage underline">
                /contact
              </a>
              .
            </div>
          ) : (
            inquiries.map((inq) => (
              <button
                key={inq.id}
                type="button"
                onClick={() => setSelected(inq)}
                className={`block w-full border p-4 text-left text-xs ${
                  selected?.id === inq.id
                    ? "border-sage bg-sage/10"
                    : "border-cream/10 bg-charcoal-deep hover:border-cream/30"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sage">{inq.inquiry_code}</span>
                  <span className="border border-cream/20 px-2 py-0.5 font-mono text-[10px]">
                    {inq.status}
                  </span>
                </div>
                <p className="mt-2 font-display text-base font-bold text-cream">
                  {inq.full_name} {inq.business_name ? `· ${inq.business_name}` : ""}
                </p>
                <p className="mt-1 text-ash">
                  {inq.project_type} · {inq.budget_range} {inq.currency} · {inq.country}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-6">
          {selected ? (
            <div className="space-y-4 border border-cream/15 bg-charcoal-deep p-6 text-xs">
              <div className="flex items-center justify-between border-b border-cream/10 pb-3">
                <div>
                  <span className="font-mono text-sage">{selected.inquiry_code}</span>
                  <h2 className="mt-1 font-display text-xl font-bold">
                    {selected.full_name}
                  </h2>
                </div>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    updateInquiry(selected.id, {
                      status: e.target.value as InquiryRecord["status"],
                    })
                  }
                  className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
                >
                  {INQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 text-cream/85 sm:grid-cols-2">
                <div>
                  <span className="block text-[10px] text-ash">Email</span>
                  <a
                    href={`mailto:${selected.email}`}
                    className="break-all text-sage underline-offset-4 hover:underline"
                  >
                    {selected.email}
                  </a>
                </div>
                <div>
                  <span className="block text-[10px] text-ash">Phone</span>
                  {selected.phone ? (
                    <a
                      href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}
                      className="text-sage underline-offset-4 hover:underline"
                    >
                      {selected.phone}
                    </a>
                  ) : (
                    "—"
                  )}
                </div>
                <div>
                  <span className="block text-[10px] text-ash">Market</span>
                  {selected.country}
                </div>
                <div>
                  <span className="block text-[10px] text-ash">Budget & Timeline</span>
                  {selected.budget_range} {selected.currency} · {selected.timeline}
                </div>
              </div>

              <div>
                <span className="block font-mono text-[10px] uppercase text-ash">
                  Requirements
                </span>
                <p className="mt-1.5 border border-cream/10 bg-charcoal p-3 leading-relaxed text-cream/90">
                  {selected.requirements}
                </p>
              </div>

              {selected.additional_info && (
                <div>
                  <span className="block font-mono text-[10px] uppercase text-ash">
                    Additional Notes
                  </span>
                  <p className="mt-1 text-cream/80">{selected.additional_info}</p>
                </div>
              )}

              <div>
                <label className="block font-mono text-[10px] uppercase text-sage">
                  Admin Scoping Notes
                </label>
                <textarea
                  rows={3}
                  defaultValue={selected.notes}
                  onBlur={(e) =>
                    updateInquiry(selected.id, { notes: e.target.value })
                  }
                  placeholder="Proposal pricing, call scheduling notes..."
                  className="mt-1.5 w-full border border-cream/20 bg-charcoal p-3 text-xs text-cream"
                />
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-cream/15 p-10 text-center text-xs text-ash">
              Select an inquiry to inspect full requirements and update its workflow state.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
