"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Bell, RefreshCw } from "lucide-react";

interface OverviewData {
  metrics: {
    totalLeads: number;
    qualifiedLeads: number;
    newInquiries: number;
    contactedBusinesses: number;
    repliesReceived: number;
    meetingsScheduled: number;
    activeProjects: number;
    conversionRate: number;
  };
  charts: {
    statusBreakdown: { status: string; count: number }[];
    tierBreakdown: { tier: string; count: number }[];
    countryBreakdown: { country: string; count: number }[];
  };
  notifications: Array<{
    id: string;
    title: string;
    message: string;
    link: string;
    is_read: number;
    created_at: string;
  }>;
  recentRuns: Array<{
    id: string;
    status: string;
    discovered_count: number;
    qualified_count: number;
    started_at: string;
  }>;
}

const TIER_COLORS: Record<string, string> = {
  "High Potential": "#899D73",
  "Medium Potential": "#6C5636",
  "Low Potential": "#85847D",
  "Not a Priority": "#33332B",
};

export default function AdminOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading && !data) {
    return <div className="font-mono text-xs text-ash">Loading live database telemetry...</div>;
  }

  const m = data?.metrics;

  const kpis = [
    { label: "Total Discovered Leads", value: m?.totalLeads ?? 0 },
    { label: "Qualified Leads (60+)", value: m?.qualifiedLeads ?? 0 },
    { label: "New Client Inquiries", value: m?.newInquiries ?? 0 },
    { label: "Contacted Businesses", value: m?.contactedBusinesses ?? 0 },
    { label: "Replies Received", value: m?.repliesReceived ?? 0 },
    { label: "Meetings Scheduled", value: m?.meetingsScheduled ?? 0 },
    { label: "Active Projects", value: m?.activeProjects ?? 0 },
    { label: "Conversion Rate", value: `${m?.conversionRate ?? 0}%` },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream/10 pb-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-cream">
            Executive Overview
          </h1>
          <p className="mt-1 text-xs text-ash">
            100% live metrics computed directly from database records—zero simulated numbers.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="inline-flex items-center gap-2 border border-cream/20 px-4 py-2 font-mono text-xs text-cream hover:border-sage hover:text-sage"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Telemetry
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="border border-cream/10 bg-charcoal-deep p-5"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ash">
              {kpi.label}
            </p>
            <p className="mt-2 font-display text-3xl font-bold text-cream">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-cream/10 bg-charcoal-deep p-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-sage">
            CRM Pipeline Distribution
          </h2>
          {data && data.charts.statusBreakdown.length > 0 ? (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.charts.statusBreakdown}>
                  <XAxis dataKey="status" stroke="#85847D" fontSize={11} />
                  <YAxis stroke="#85847D" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#090907",
                      border: "1px solid #6C5636",
                      color: "#E9E5DC",
                    }}
                  />
                  <Bar dataKey="count" fill="#899D73" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-6 border border-dashed border-cream/15 p-8 text-center text-xs text-ash">
              No pipeline records yet. Run a search in{" "}
              <Link href="/admin/intelligence" className="text-sage underline">
                Global Lead Intelligence
              </Link>{" "}
              to populate live charts.
            </div>
          )}
        </div>

        <div className="border border-cream/10 bg-charcoal-deep p-6">
          <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-earth-light">
            Lead Qualification Score Tiers
          </h2>
          {data && data.charts.tierBreakdown.length > 0 ? (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.charts.tierBreakdown}
                    dataKey="count"
                    nameKey="tier"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label
                  >
                    {data.charts.tierBreakdown.map((entry) => (
                      <Cell
                        key={entry.tier}
                        fill={TIER_COLORS[entry.tier] || "#6C5636"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#090907",
                      border: "1px solid #6C5636",
                      color: "#E9E5DC",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-6 border border-dashed border-cream/15 p-8 text-center text-xs text-ash">
              Qualification tier distribution will render once leads are discovered or added.
            </div>
          )}
        </div>
      </div>

      {/* Notifications & Recent Scheduler Runs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-cream/10 bg-charcoal-deep p-6">
          <div className="flex items-center justify-between border-b border-cream/10 pb-3">
            <h2 className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-cream">
              <Bell className="h-3.5 w-3.5 text-sage" /> System Notifications
            </h2>
            <Link href="/admin/settings" className="font-mono text-[11px] text-ash hover:text-sage">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data && data.notifications.length > 0 ? (
              data.notifications.slice(0, 6).map((n) => (
                <Link
                  key={n.id}
                  href={n.link || "/admin"}
                  className="block border border-cream/10 bg-charcoal p-3 hover:border-sage/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-cream">{n.title}</span>
                    <span className="font-mono text-[10px] text-ash">
                      {n.created_at.slice(0, 10)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ash">{n.message}</p>
                </Link>
              ))
            ) : (
              <p className="text-xs text-ash">No notifications logged yet.</p>
            )}
          </div>
        </div>

        <div className="border border-cream/10 bg-charcoal-deep p-6">
          <div className="flex items-center justify-between border-b border-cream/10 pb-3">
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-cream">
              Recent Automation Runs
            </h2>
            <Link href="/admin/automation" className="font-mono text-[11px] text-sage hover:underline">
              Configure Scheduler →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {data && data.recentRuns.length > 0 ? (
              data.recentRuns.slice(0, 6).map((run) => (
                <div
                  key={run.id}
                  className="flex items-center justify-between border border-cream/10 bg-charcoal px-3 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-mono text-sage">{run.status.toUpperCase()}</span>
                    <span className="ml-3 text-ash">{run.started_at.slice(0, 16)}</span>
                  </div>
                  <span className="font-mono text-cream">
                    {run.discovered_count} found · {run.qualified_count} saved
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-ash">No scheduled discovery runs executed yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
