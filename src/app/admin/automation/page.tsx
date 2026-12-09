"use client";

import { useEffect, useState } from "react";
import { Clock, Pause, Play, Square, Trash2 } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import { GLOBAL_MARKETS, INDUSTRY_CATALOG } from "@/lib/constants/markets";
import type { AutomationScheduleRecord } from "@/lib/types";

export default function AdminAutomationPage() {
  const [schedules, setSchedules] = useState<AutomationScheduleRecord[]>([]);
  const [runs, setRuns] = useState<
    Array<{
      id: string;
      schedule_id: string;
      trigger_type: string;
      status: string;
      discovered_count: number;
      duplicates_skipped: number;
      qualified_count: number;
      sources_searched_json?: string;
      failed_requests?: number;
      error_message: string;
      started_at: string;
    }>
  >([]);
  const [telemetry, setTelemetry] = useState<{
    totalDiscovered: number;
    totalQualified: number;
    totalDuplicatesRemoved: number;
    totalFailedRequests: number;
    apiUsage: Array<{ provider: string; calls: number; errors: number }>;
  } | null>(null);

  const [runningId, setRunningId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [form, setForm] = useState({
    name: "UK Real Estate Modernization Scan",
    country: "United Kingdom",
    stateRegion: "",
    city: "London",
    industry: "real_estate",
    companyStage: "All" as "All" | "Startup" | "Established",
    websiteFilter: "has_website" as "all" | "no_website" | "has_website",
    opportunityFilter: "all",
    frequency: "daily" as "daily" | "weekly" | "custom",
    intervalMinutes: 1440,
    minScore: 60,
    autoAnalyze: true,
  });

  const load = async () => {
    const res = await fetch("/api/admin/automation");
    if (res.ok) {
      const d = await res.json();
      setSchedules(d.schedules || []);
      setRuns(d.runs || []);
      setTelemetry(d.telemetry || null);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "create", ...form }),
      });
      if (res.ok) {
        setFeedback({ type: "success", message: "Recurring discovery job started and scheduled." });
        await load();
      } else {
        const d = await res.json();
        setFeedback({ type: "error", message: d.error || "Failed to create schedule." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error creating schedule." });
    }
  };

  const setStatus = async (id: string, status: "active" | "paused" | "stopped") => {
    const res = await fetch("/api/admin/automation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set_status", id, status }),
    });
    if (res.ok) {
      setFeedback({ type: "success", message: `Automation status set to ${status}.` });
      await load();
    } else {
      setFeedback({ type: "error", message: "Could not update schedule status." });
    }
  };

  const runNow = async (id: string) => {
    setRunningId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/automation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_now", id }),
      });
      const d = await res.json();
      if (res.ok && d.result) {
        setFeedback({
          type: "success",
          message: `Job finished: ${d.result.discoveredCount} discovered, ${d.result.qualifiedCount} qualified & saved (${d.result.duplicatesSkipped} duplicates skipped).`,
        });
      } else {
        setFeedback({ type: "error", message: d.error || "Run completed with warnings." });
      }
      await load();
    } catch {
      setFeedback({ type: "error", message: "Network error executing job." });
    } finally {
      setRunningId(null);
    }
  };

  const deleteSchedule = async (id: string) => {
    const res = await fetch("/api/admin/automation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete", id }),
    });
    if (res.ok) {
      setFeedback({ type: "success", message: "Schedule deleted." });
      await load();
    } else {
      setFeedback({ type: "error", message: "Failed to delete schedule." });
    }
  };

  const latestRun = runs[0] || null;
  const nextActive = schedules.find((s) => s.status === "active" && s.next_run_at);

  return (
    <div className="space-y-8">
      <div className="border-b border-cream/10 pb-5">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
          <Clock className="h-4 w-4" /> Automated Lead Discovery Scheduler
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-cream">
          Backend Automation Engine & Telemetry
        </h1>
        <p className="mt-1 text-xs text-ash">
          Runs automatically via the Node.js background scheduler and{" "}
          <code className="text-cream">/api/cron/run</code>—persisting discovered leads,
          deduplicating, auditing websites, and alerting on high-potential prospects.
        </p>
      </div>

      {/* Live Automation Metrics */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6 text-xs">
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Last Discovery</span>
          <p className="mt-1 font-mono text-cream">
            {latestRun ? latestRun.started_at.slice(0, 16) : "Never"}
          </p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Next Scheduled</span>
          <p className="mt-1 font-mono text-sage">
            {nextActive ? nextActive.next_run_at.slice(0, 16) : "None Active"}
          </p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Discovered</span>
          <p className="mt-1 font-display text-2xl font-bold">
            {telemetry?.totalDiscovered ?? 0}
          </p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Qualified Saved</span>
          <p className="mt-1 font-display text-2xl font-bold text-sage">
            {telemetry?.totalQualified ?? 0}
          </p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Duplicates Removed</span>
          <p className="mt-1 font-display text-2xl font-bold">
            {telemetry?.totalDuplicatesRemoved ?? 0}
          </p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Failed Requests</span>
          <p className="mt-1 font-display text-2xl font-bold text-earth-light">
            {telemetry?.totalFailedRequests ?? 0}
          </p>
        </div>
      </div>

      {/* Create Schedule Form */}
      <form
        onSubmit={createSchedule}
        className="grid gap-4 border border-cream/15 bg-charcoal-deep p-6 text-xs md:grid-cols-3"
      >
        <div>
          <label className="block font-mono text-[10px] uppercase text-ash">
            Job Name
          </label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-ash">
            Target Country
          </label>
          <select
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
          >
            {GLOBAL_MARKETS.map((m) => (
              <option key={m.code} value={m.name}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-ash">
            City / State
          </label>
          <input
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            placeholder="London, Austin, Sydney..."
            className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
          />
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-ash">
            Industry
          </label>
          <select
            value={form.industry}
            onChange={(e) => setForm({ ...form, industry: e.target.value })}
            className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
          >
            {INDUSTRY_CATALOG.map((i) => (
              <option key={i.id} value={i.id}>
                {i.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-ash">
            Website Filter
          </label>
          <select
            value={form.websiteFilter}
            onChange={(e) =>
              setForm({
                ...form,
                websiteFilter: e.target.value as "all" | "no_website" | "has_website",
              })
            }
            className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
          >
            <option value="all">All Businesses</option>
            <option value="no_website">No Website</option>
            <option value="has_website">Existing Website</option>
          </select>
        </div>
        <div>
          <label className="block font-mono text-[10px] uppercase text-ash">
            Cadence
          </label>
          <select
            value={form.frequency}
            onChange={(e) =>
              setForm({
                ...form,
                frequency: e.target.value as "daily" | "weekly" | "custom",
              })
            }
            className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
          >
            <option value="daily">Daily (24h)</option>
            <option value="weekly">Weekly (7d)</option>
            <option value="custom">Custom Interval (Minutes)</option>
          </select>
        </div>

        {form.frequency === "custom" && (
          <div>
            <label className="block font-mono text-[10px] uppercase text-ash">
              Interval (Minutes, min 15)
            </label>
            <input
              type="number"
              min={15}
              value={form.intervalMinutes}
              onChange={(e) =>
                setForm({ ...form, intervalMinutes: Number(e.target.value) })
              }
              className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
            />
          </div>
        )}

        <div>
          <label className="block font-mono text-[10px] uppercase text-ash">
            Company Stage
          </label>
          <select
            value={form.companyStage}
            onChange={(e) =>
              setForm({
                ...form,
                companyStage: e.target.value as "All" | "Startup" | "Established",
              })
            }
            className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
          >
            <option value="All">All Stages</option>
            <option value="Startup">Startups Only</option>
            <option value="Established">Established Only</option>
          </select>
        </div>

        <div>
          <label className="block font-mono text-[10px] uppercase text-ash">
            Min Lead Score Threshold
          </label>
          <input
            type="number"
            min={0}
            max={100}
            value={form.minScore}
            onChange={(e) => setForm({ ...form, minScore: Number(e.target.value) })}
            className="mt-1 w-full border border-cream/20 bg-charcoal px-3 py-2 text-cream"
          />
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 md:col-span-3">
          <label className="inline-flex items-center gap-2 text-cream/85">
            <input
              type="checkbox"
              checked={form.autoAnalyze}
              onChange={(e) => setForm({ ...form, autoAnalyze: e.target.checked })}
              className="accent-sage"
            />
            Auto-scan websites & notify on high-potential leads (80+)
          </label>
          <button
            type="submit"
            className="bg-sage px-6 py-2.5 font-mono text-xs font-semibold uppercase text-charcoal hover:bg-cream"
          >
            Start Discovery Schedule
          </button>
        </div>
      </form>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      {/* Active Schedules */}
      <div className="space-y-3">
        {schedules.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-4 border border-cream/15 bg-charcoal-deep p-5 text-xs"
          >
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="font-display text-base font-bold text-cream">
                  {s.name}
                </h3>
                <span
                  className={`border px-2 py-0.5 font-mono text-[10px] uppercase ${
                    s.status === "active"
                      ? "border-sage/50 text-sage"
                      : "border-earth/50 text-earth-light"
                  }`}
                >
                  {s.status}
                </span>
              </div>
              <p className="mt-1 text-ash">
                {s.city}, {s.country} · {s.industry} · {s.frequency} · Min Score{" "}
                {s.min_score}
              </p>
              <p className="mt-1 font-mono text-[10px] text-ash">
                Last run: {s.last_run_at ? s.last_run_at.slice(0, 19) : "Never"} · Next:{" "}
                {s.next_run_at ? s.next_run_at.slice(0, 19) : "—"}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={runningId === s.id}
                onClick={() => runNow(s.id)}
                className="inline-flex items-center gap-1 bg-sage px-3 py-1.5 font-mono text-[11px] font-semibold text-charcoal hover:bg-cream disabled:opacity-50"
              >
                <Play className="h-3 w-3" />
                {runningId === s.id ? "Running..." : "Run Discovery Now"}
              </button>
              {s.status !== "active" ? (
                <button
                  type="button"
                  onClick={() => setStatus(s.id, "active")}
                  className="inline-flex items-center gap-1 border border-cream/20 px-3 py-1.5 font-mono text-[11px] text-cream hover:border-sage"
                >
                  <Play className="h-3 w-3" /> Resume Discovery
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStatus(s.id, "paused")}
                  className="inline-flex items-center gap-1 border border-cream/20 px-3 py-1.5 font-mono text-[11px] text-cream hover:border-earth-light"
                >
                  <Pause className="h-3 w-3" /> Pause Discovery
                </button>
              )}
              <button
                type="button"
                onClick={() => setStatus(s.id, "stopped")}
                className="inline-flex items-center gap-1 border border-cream/20 px-3 py-1.5 font-mono text-[11px] text-ash hover:text-cream"
              >
                <Square className="h-3 w-3" /> Stop Discovery
              </button>
              <button
                type="button"
                onClick={() => deleteSchedule(s.id)}
                className="border border-cream/15 p-1.5 text-ash hover:text-red-400"
                title="Delete Schedule"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* API Usage & Execution History */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="border border-cream/15 bg-charcoal-deep p-6 lg:col-span-5">
          <h2 className="font-mono text-xs uppercase tracking-wider text-sage">
            API Usage Telemetry
          </h2>
          <div className="mt-4 space-y-2 text-xs">
            {telemetry && telemetry.apiUsage.length > 0 ? (
              telemetry.apiUsage.map((u) => (
                <div
                  key={u.provider}
                  className="flex items-center justify-between border border-cream/10 bg-charcoal p-2.5 font-mono"
                >
                  <span className="text-cream">{u.provider}</span>
                  <span className="text-sage">
                    {u.calls} calls · {u.errors} errors
                  </span>
                </div>
              ))
            ) : (
              <p className="text-ash">No API calls logged yet.</p>
            )}
          </div>
        </div>

        <div className="border border-cream/15 bg-charcoal-deep p-6 lg:col-span-7">
          <h2 className="font-mono text-xs uppercase tracking-wider text-cream">
            Job Execution History
          </h2>
          <div className="mt-4 space-y-2 text-xs">
            {runs.length === 0 ? (
              <p className="text-ash">No job runs executed yet.</p>
            ) : (
              runs.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 border border-cream/10 bg-charcoal p-3"
                >
                  <div>
                    <span className="font-mono text-sage">{r.status.toUpperCase()}</span>
                    <span className="ml-2 text-ash">
                      ({r.trigger_type}) · {r.started_at.slice(0, 19)}
                    </span>
                    {r.sources_searched_json && (
                      <span className="ml-2 font-mono text-[10px] text-earth-light">
                        Sources: {r.sources_searched_json}
                      </span>
                    )}
                    {r.error_message && (
                      <p className="mt-1 text-[11px] text-earth-light">{r.error_message}</p>
                    )}
                  </div>
                  <div className="font-mono text-[11px] text-cream">
                    Found {r.discovered_count} · Skipped {r.duplicates_skipped} · Saved{" "}
                    {r.qualified_count}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
