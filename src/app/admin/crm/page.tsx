"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Edit3, ExternalLink, Plus, Search, Trash2, Users, X } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import { GLOBAL_MARKETS, INDUSTRY_CATALOG } from "@/lib/constants/markets";
import type { LeadPriority, LeadRecord, LeadStatus } from "@/lib/types";

const STATUSES: LeadStatus[] = [
  "New",
  "Qualified",
  "Contacted",
  "Responded",
  "Meeting Scheduled",
  "Proposal Sent",
  "Negotiation",
  "Won",
  "Lost",
];

const PRIORITIES: LeadPriority[] = ["Low", "Medium", "High", "Urgent"];

export default function AdminCrmPage() {
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [countryFilter, setCountryFilter] = useState("All");
  const [stageFilter, setStageFilter] = useState("All");
  const [sortBy, setSortBy] = useState("score_desc");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<LeadRecord | null>(null);
  const [commHistory, setCommHistory] = useState<
    Array<{ id: string; channel: string; subject: string; content: string; created_at: string }>
  >([]);
  const [commText, setCommText] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [editingModal, setEditingModal] = useState(false);
  const [editDraft, setEditDraft] = useState<Partial<LeadRecord>>({});
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [newLead, setNewLead] = useState({
    businessName: "",
    industry: INDUSTRY_CATALOG[0].label,
    country: "United States",
    stateRegion: "",
    city: "",
    companyStage: "Established" as "Startup" | "Established",
    phone: "",
    email: "",
    websiteUrl: "",
  });

  const load = async () => {
    const params = new URLSearchParams();
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (countryFilter !== "All") params.set("country", countryFilter);
    if (stageFilter !== "All") params.set("stage", stageFilter);
    if (sortBy) params.set("sort", sortBy);
    if (search.trim()) params.set("search", search.trim());
    const res = await fetch(`/api/admin/leads?${params.toString()}`);
    if (res.ok) {
      const d = await res.json();
      setLeads(d.leads || []);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, countryFilter, stageFilter, sortBy]);

  useEffect(() => {
    if (!editingModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditingModal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editingModal]);

  const selectLead = async (lead: LeadRecord) => {
    setSelected(lead);
    const res = await fetch(`/api/admin/leads/${lead.id}`);
    if (res.ok) {
      const d = await res.json();
      setCommHistory(d.communications || []);
    }
  };

  const updateLead = async (id: string, patch: Record<string, unknown>) => {
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const d = await res.json();
        setSelected(d.lead);
        setLeads((prev) => prev.map((l) => (l.id === id ? d.lead : l)));
        setFeedback({ type: "success", message: "Lead record updated." });
        if (patch.communicationNote) {
          await selectLead(d.lead);
          setCommText("");
        }
      } else {
        const err = await res.json();
        setFeedback({ type: "error", message: err.error || "Failed to update lead." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error updating lead." });
    }
  };

  const saveEditModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    await updateLead(selected.id, editDraft);
    setEditingModal(false);
  };

  const deleteLead = async (id: string) => {
    try {
      const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
      if (res.ok) {
        setSelected(null);
        setSelectedIds((prev) => prev.filter((x) => x !== id));
        setFeedback({ type: "success", message: "Lead deleted from CRM." });
        await load();
      } else {
        setFeedback({ type: "error", message: "Could not delete lead." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error deleting lead." });
    }
  };

  const dedupe = async () => {
    try {
      const res = await fetch("/api/admin/leads/dedupe", { method: "POST" });
      if (res.ok) {
        const d = await res.json();
        setFeedback({
          type: "success",
          message: `Duplicate scan complete: removed ${d.removedCount} duplicate lead(s).`,
        });
        await load();
      } else {
        setFeedback({ type: "error", message: "Duplicate scan failed." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error scanning duplicates." });
    }
  };

  const createManualLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLead),
      });
      if (res.ok) {
        setShowCreate(false);
        setFeedback({
          type: "success",
          message: `Added "${newLead.businessName}" to CRM pipeline.`,
        });
        setNewLead({
          businessName: "",
          industry: INDUSTRY_CATALOG[0].label,
          country: "United States",
          stateRegion: "",
          city: "",
          companyStage: "Established",
          phone: "",
          email: "",
          websiteUrl: "",
        });
        await load();
      } else {
        const d = await res.json();
        setFeedback({ type: "error", message: d.error || "Could not create lead." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error creating lead." });
    }
  };

  const toggleSelectId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === leads.length) setSelectedIds([]);
    else setSelectedIds(leads.map((l) => l.id));
  };

  const exportSelectedHref =
    selectedIds.length > 0
      ? `/api/admin/leads/export?ids=${encodeURIComponent(selectedIds.join(","))}`
      : "/api/admin/leads/export";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-5">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
            <Users className="h-4 w-4" /> CRM Pipeline
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-cream">
            Lead Management & Deal Progression
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 bg-sage px-4 py-2 font-mono text-xs font-semibold text-charcoal hover:bg-cream"
          >
            <Plus className="h-3.5 w-3.5" /> Add Lead
          </button>
          <button
            type="button"
            onClick={dedupe}
            className="border border-cream/20 px-3.5 py-2 font-mono text-xs text-cream hover:border-earth-light"
          >
            Remove Duplicates
          </button>
          <a
            href={exportSelectedHref}
            className="inline-flex items-center gap-1.5 border border-sage/50 px-3.5 py-2 font-mono text-xs text-sage hover:bg-sage hover:text-charcoal"
          >
            <Download className="h-3.5 w-3.5" />
            {selectedIds.length > 0
              ? `Export Selected (${selectedIds.length})`
              : "Export Eligible CSV"}
          </a>
        </div>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {showCreate && (
        <form
          onSubmit={createManualLead}
          className="grid gap-3 border border-sage/40 bg-charcoal-deep p-5 sm:grid-cols-3"
        >
          <input
            required
            placeholder="Business Name *"
            value={newLead.businessName}
            onChange={(e) => setNewLead({ ...newLead, businessName: e.target.value })}
            className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
          />
          <select
            value={newLead.country}
            onChange={(e) => setNewLead({ ...newLead, country: e.target.value })}
            className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
          >
            {GLOBAL_MARKETS.map((m) => (
              <option key={m.code} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
          <input
            placeholder="City"
            value={newLead.city}
            onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
            className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
          />
          <select
            value={newLead.industry}
            onChange={(e) => setNewLead({ ...newLead, industry: e.target.value })}
            className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
          >
            {INDUSTRY_CATALOG.map((i) => (
              <option key={i.id} value={i.label}>
                {i.label}
              </option>
            ))}
          </select>
          <select
            value={newLead.companyStage}
            onChange={(e) =>
              setNewLead({
                ...newLead,
                companyStage: e.target.value as "Startup" | "Established",
              })
            }
            className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
          >
            <option value="Established">Established Business</option>
            <option value="Startup">Startup</option>
          </select>
          <input
            placeholder="Phone"
            value={newLead.phone}
            onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
            className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
          />
          <input
            placeholder="Email"
            type="email"
            value={newLead.email}
            onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
            className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream"
          />
          <input
            placeholder="Website URL (optional)"
            value={newLead.websiteUrl}
            onChange={(e) => setNewLead({ ...newLead, websiteUrl: e.target.value })}
            className="border border-cream/20 bg-charcoal px-3 py-2 text-xs text-cream sm:col-span-2"
          />
          <div className="sm:col-span-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="border border-cream/20 px-4 py-2 text-xs text-ash"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-sage px-5 py-2 font-mono text-xs font-semibold text-charcoal"
            >
              Save to CRM
            </button>
          </div>
        </form>
      )}

      {/* Search, Filters & Sort */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="flex items-center gap-2 border border-cream/20 bg-charcoal-deep px-3 sm:col-span-2">
          <Search className="h-3.5 w-3.5 text-ash" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
            placeholder="Search business, city, domain..."
            className="w-full bg-transparent py-2 text-xs text-cream focus:outline-none"
          />
          <button
            type="button"
            onClick={load}
            className="font-mono text-[11px] text-sage hover:underline"
          >
            Search
          </button>
        </div>

        <select
          aria-label="Filter by Status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-cream/20 bg-charcoal-deep px-3 py-2 text-xs text-cream"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Country"
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="border border-cream/20 bg-charcoal-deep px-3 py-2 text-xs text-cream"
        >
          <option value="All">All Countries</option>
          {GLOBAL_MARKETS.map((m) => (
            <option key={m.code} value={m.name}>
              {m.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by Stage"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="border border-cream/20 bg-charcoal-deep px-3 py-2 text-xs text-cream"
        >
          <option value="All">All Stages</option>
          <option value="Startup">Startups</option>
          <option value="Established">Established</option>
        </select>

        <select
          aria-label="Sort Leads"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="border border-cream/20 bg-charcoal-deep px-3 py-2 text-xs text-cream"
        >
          <option value="score_desc">Sort: Highest Score</option>
          <option value="score_asc">Sort: Lowest Score</option>
          <option value="newest">Sort: Date Discovered (New)</option>
          <option value="oldest">Sort: Date Discovered (Old)</option>
          <option value="name_asc">Sort: Business Name (A–Z)</option>
          <option value="followup_asc">Sort: Nearest Follow-Up</option>
        </select>
      </div>

      {/* Table + Side Editor */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-x-auto border border-cream/10 bg-charcoal-deep lg:col-span-7">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead className="border-b border-cream/10 bg-charcoal font-mono text-[10px] uppercase text-ash">
              <tr>
                <th className="p-3 w-8">
                  <input
                    type="checkbox"
                    aria-label="Select all leads"
                    checked={leads.length > 0 && selectedIds.length === leads.length}
                    onChange={toggleSelectAll}
                    className="accent-sage"
                  />
                </th>
                <th className="p-3">Business</th>
                <th className="p-3">Market</th>
                <th className="p-3">Score</th>
                <th className="p-3">Status</th>
                <th className="p-3">Priority</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream/10">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-ash">
                    No CRM leads matching filters.
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr
                    key={l.id}
                    onClick={() => selectLead(l)}
                    className={`cursor-pointer transition-colors ${
                      selected?.id === l.id ? "bg-sage/15" : "hover:bg-charcoal"
                    }`}
                  >
                    <td className="p-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${l.business_name}`}
                        checked={selectedIds.includes(l.id)}
                        onChange={() => toggleSelectId(l.id)}
                        className="accent-sage"
                      />
                    </td>
                    <td className="p-3 font-medium text-cream">
                      {l.business_name}
                      <span className="block text-[10px] text-ash">{l.industry}</span>
                    </td>
                    <td className="p-3 text-cream/80">
                      {l.city ? `${l.city}, ` : ""}
                      {l.country}
                    </td>
                    <td className="p-3 font-mono text-sage">{l.score}</td>
                    <td className="p-3">{l.status}</td>
                    <td className="p-3 text-earth-light">{l.priority}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5">
          {selected ? (
            <div className="space-y-4 border border-cream/15 bg-charcoal-deep p-5 text-xs">
              <div className="flex items-start justify-between gap-2 border-b border-cream/10 pb-3">
                <div>
                  <h2 className="font-display text-lg font-bold text-cream">
                    {selected.business_name}
                  </h2>
                  <p className="text-ash">
                    {selected.city}, {selected.country} · {selected.source_provider}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-3 font-mono text-[11px]">
                    {selected.phone && (
                      <a
                        href={`tel:${selected.phone.replace(/[^+\d]/g, "")}`}
                        className="text-sage hover:underline"
                      >
                        {selected.phone}
                      </a>
                    )}
                    {selected.email && (
                      <a
                        href={`mailto:${selected.email}`}
                        className="text-cream/85 hover:text-sage hover:underline"
                      >
                        {selected.email}
                      </a>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditDraft({
                        business_name: selected.business_name,
                        industry: selected.industry,
                        country: selected.country,
                        city: selected.city,
                        website_url: selected.website_url,
                        phone: selected.phone,
                        email: selected.email,
                      });
                      setEditingModal(true);
                    }}
                    className="border border-cream/20 p-1.5 text-cream hover:border-sage hover:text-sage"
                    title="Edit Lead Info"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteLead(selected.id)}
                    className="border border-cream/15 p-1.5 text-ash hover:text-red-400"
                    title="Delete Lead"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/admin/crm/${selected.id}`}
                  className="inline-flex items-center gap-1 border border-sage/50 bg-sage/10 px-3 py-1.5 font-mono text-[11px] text-sage hover:bg-sage hover:text-charcoal"
                >
                  Full Lead Profile <ExternalLink className="h-3 w-3" />
                </Link>
                <Link
                  href={`/admin/outreach?leadId=${selected.id}`}
                  className="inline-flex items-center gap-1 border border-cream/20 px-3 py-1.5 font-mono text-[11px] text-cream hover:border-sage"
                >
                  Generate Outreach →
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Pipeline Status
                  </label>
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      updateLead(selected.id, { status: e.target.value })
                    }
                    className="mt-1 w-full border border-cream/20 bg-charcoal px-2.5 py-2 text-xs text-cream"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Priority
                  </label>
                  <select
                    value={selected.priority}
                    onChange={(e) =>
                      updateLead(selected.id, { priority: e.target.value })
                    }
                    className="mt-1 w-full border border-cream/20 bg-charcoal px-2.5 py-2 text-xs text-cream"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    key={`email-${selected.id}`}
                    defaultValue={selected.email}
                    onBlur={(e) =>
                      e.target.value !== selected.email &&
                      updateLead(selected.id, { email: e.target.value })
                    }
                    placeholder="contact@business.com"
                    className="mt-1 w-full border border-cream/20 bg-charcoal px-2.5 py-2 text-xs text-cream"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-ash">
                    Follow-Up Date
                  </label>
                  <input
                    type="date"
                    value={selected.follow_up_date || ""}
                    onChange={(e) =>
                      updateLead(selected.id, { follow_up_date: e.target.value })
                    }
                    className="mt-1 w-full border border-cream/20 bg-charcoal px-2.5 py-2 text-xs text-cream"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-ash">
                  Internal Notes
                </label>
                <textarea
                  rows={3}
                  key={`notes-${selected.id}`}
                  defaultValue={selected.notes}
                  onBlur={(e) =>
                    e.target.value !== selected.notes &&
                    updateLead(selected.id, { notes: e.target.value })
                  }
                  placeholder="Meeting takeaways, decision maker details..."
                  className="mt-1 w-full border border-cream/20 bg-charcoal p-2.5 text-xs text-cream"
                />
              </div>

              <div className="border-t border-cream/10 pt-3">
                <label className="block font-mono text-[10px] uppercase text-sage">
                  Log Communication Event
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={commText}
                    onChange={(e) => setCommText(e.target.value)}
                    placeholder="e.g. Called owner, requested proposal..."
                    className="flex-1 border border-cream/20 bg-charcoal px-2.5 py-2 text-xs text-cream"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      commText.trim() &&
                      updateLead(selected.id, {
                        communicationNote: {
                          channel: "manual_log",
                          direction: "outbound",
                          content: commText.trim(),
                        },
                      })
                    }
                    className="bg-earth px-3 py-2 font-mono text-[11px] text-cream hover:bg-sage hover:text-charcoal"
                  >
                    Log
                  </button>
                </div>

                <div className="mt-3 max-h-40 space-y-2 overflow-y-auto">
                  {commHistory.map((c) => (
                    <div
                      key={c.id}
                      className="border border-cream/10 bg-charcoal p-2 text-[11px]"
                    >
                      <span className="font-mono text-sage">{c.channel}</span> ·{" "}
                      <span className="text-ash">{c.created_at.slice(0, 16)}</span>
                      <p className="mt-1 text-cream/85">{c.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-dashed border-cream/15 p-10 text-center text-xs text-ash">
              Select a lead row to manage status, follow-ups, notes, and communication logs.
            </div>
          )}
        </div>
      </div>

      {/* Edit Lead Modal (Escape + backdrop closeable) */}
      {editingModal && selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Lead Details"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setEditingModal(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={saveEditModal}
            className="w-full max-w-lg space-y-4 border border-cream/20 bg-charcoal-deep p-6 text-xs"
          >
            <div className="flex items-center justify-between border-b border-cream/10 pb-3">
              <h3 className="font-display text-lg font-bold text-cream">
                Edit Lead Profile
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditingModal(false)}
                className="p-1 text-ash hover:text-cream"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Business Name"
                value={editDraft.business_name || ""}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, business_name: e.target.value })
                }
                className="border border-cream/20 bg-charcoal px-3 py-2 text-cream"
              />
              <input
                placeholder="Industry"
                value={editDraft.industry || ""}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, industry: e.target.value })
                }
                className="border border-cream/20 bg-charcoal px-3 py-2 text-cream"
              />
              <input
                placeholder="Country"
                value={editDraft.country || ""}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, country: e.target.value })
                }
                className="border border-cream/20 bg-charcoal px-3 py-2 text-cream"
              />
              <input
                placeholder="City"
                value={editDraft.city || ""}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, city: e.target.value })
                }
                className="border border-cream/20 bg-charcoal px-3 py-2 text-cream"
              />
              <input
                placeholder="Phone"
                value={editDraft.phone || ""}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, phone: e.target.value })
                }
                className="border border-cream/20 bg-charcoal px-3 py-2 text-cream"
              />
              <input
                placeholder="Email"
                value={editDraft.email || ""}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, email: e.target.value })
                }
                className="border border-cream/20 bg-charcoal px-3 py-2 text-cream"
              />
              <input
                placeholder="Website URL"
                value={editDraft.website_url || ""}
                onChange={(e) =>
                  setEditDraft({ ...editDraft, website_url: e.target.value })
                }
                className="border border-cream/20 bg-charcoal px-3 py-2 text-cream sm:col-span-2"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingModal(false)}
                className="border border-cream/20 px-4 py-2 text-ash hover:text-cream"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-sage px-5 py-2 font-mono font-semibold text-charcoal hover:bg-cream"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
