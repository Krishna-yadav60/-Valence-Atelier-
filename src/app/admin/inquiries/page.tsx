"use client";

import { useEffect, useState } from "react";
import { Inbox, Receipt, RefreshCw } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import type { InquiryRecord } from "@/lib/types";

interface AdminPaymentOrder {
  id: string;
  order_code: string;
  package_name: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  country_alpha2: string;
  base_amount_inr: number;
  transaction_currency: string;
  transaction_amount: number;
  gateway: string;
  gateway_mode: string;
  status: string;
  latest_receipt_code?: string | null;
  created_at: string;
}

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
  const [paymentOrders, setPaymentOrders] = useState<AdminPaymentOrder[]>([]);
  const [activeTab, setActiveTab] = useState<"inquiries" | "orders">("inquiries");
  const [selected, setSelected] = useState<InquiryRecord | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const load = async () => {
    try {
      const res = await fetch("/api/admin/inquiries");
      if (res.ok) {
        const d = await res.json();
        setInquiries(d.inquiries || []);
        setPaymentOrders(d.paymentOrders || []);
      } else {
        setFeedback({ type: "error", message: "Failed to load inquiries and orders." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error loading inquiries and orders." });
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
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-5">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
            <Inbox className="h-4 w-4" /> Inbound Client Briefs &amp; Orders
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-cream">
            Project Inquiries &amp; Orders
          </h1>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex min-h-[40px] items-center gap-2 border border-cream/20 px-4 py-2 font-mono text-xs uppercase tracking-wider text-cream hover:border-sage hover:text-sage"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("inquiries")}
          className={`inline-flex min-h-[42px] items-center gap-2 border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
            activeTab === "inquiries"
              ? "border-sage bg-sage text-charcoal font-semibold"
              : "border-cream/20 text-cream/80 hover:border-sage"
          }`}
        >
          <Inbox className="h-3.5 w-3.5" /> Project Briefs ({inquiries.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex min-h-[42px] items-center gap-2 border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
            activeTab === "orders"
              ? "border-sage bg-sage text-charcoal font-semibold"
              : "border-cream/20 text-cream/80 hover:border-sage"
          }`}
        >
          <Receipt className="h-3.5 w-3.5" /> Payment Orders ({paymentOrders.length})
        </button>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {activeTab === "orders" ? (
        <div className="space-y-3">
          {paymentOrders.length === 0 ? (
            <div className="border border-dashed border-cream/15 p-8 text-center text-xs text-ash">
              No milestone or audit orders have been placed yet. Test checkout at{" "}
              <a href="/checkout" className="text-sage underline">
                /checkout
              </a>
              .
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {paymentOrders.map((ord) => (
                <article
                  key={ord.id}
                  className="space-y-3 border border-cream/15 bg-charcoal-deep p-5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream/10 pb-3">
                    <span className="font-mono font-semibold text-sage">{ord.order_code}</span>
                    <span
                      className={`border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                        ord.status === "paid"
                          ? "border-sage/50 text-sage"
                          : ord.status === "failed"
                            ? "border-red-500/40 text-red-300"
                            : "border-cream/20 text-ash"
                      }`}
                    >
                      {ord.status} · {ord.gateway_mode}
                    </span>
                  </div>
                  <div>
                    <p className="font-display text-base font-bold text-cream">
                      {ord.customer_name}{" "}
                      <span className="font-mono text-xs font-normal text-ash">
                        ({ord.country_alpha2})
                      </span>
                    </p>
                    <p className="mt-0.5 text-cream/80">{ord.package_name}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 border-y border-cream/10 py-3 font-mono">
                    <div>
                      <span className="block text-[10px] uppercase text-ash">INR Base</span>
                      <span className="text-sage">
                        ₹{Number(ord.base_amount_inr).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-ash">
                        Order Amount ({ord.transaction_currency})
                      </span>
                      <span className="text-cream">
                        {ord.transaction_currency} {Number(ord.transaction_amount).toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px]">
                    <div className="flex flex-wrap gap-3">
                      <a
                        href={`mailto:${ord.customer_email}`}
                        className="break-all text-sage underline-offset-4 hover:underline"
                      >
                        {ord.customer_email}
                      </a>
                      {ord.customer_phone && (
                        <a
                          href={`tel:${ord.customer_phone.replace(/[^+\d]/g, "")}`}
                          className="text-cream/85 underline-offset-4 hover:text-sage hover:underline"
                        >
                          {ord.customer_phone}
                        </a>
                      )}
                    </div>
                    {ord.latest_receipt_code && (
                      <span className="text-earth-light">
                        Receipt: {ord.latest_receipt_code}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : (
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
      )}
    </div>
  );
}
