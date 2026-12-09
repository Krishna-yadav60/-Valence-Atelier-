"use client";

import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface AnalyticsPayload {
  traffic: {
    byType: { eventType: string; count: number }[];
    byPath: { path: string; count: number }[];
  };
  audits: {
    summary: {
      totalAudited: number;
      reachableCount: number;
      httpsCount: number;
      avgResponseMs: number | null;
      avgPsiPerformance: number | null;
    };
    recent: Array<{
      id: string;
      url: string;
      reachable: number;
      https_enabled: number;
      response_time_ms: number | null;
      psi_performance: number | null;
      psi_seo: number | null;
      broken_links_count: number;
      analyzed_at: string;
    }>;
  };
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  const s = data?.audits.summary;

  return (
    <div className="space-y-8">
      <div className="border-b border-cream/10 pb-5">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
          <BarChart3 className="h-4 w-4" /> Telemetry & Website Audit Benchmarks
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-cream">
          Website Analytics
        </h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Websites Audited</span>
          <p className="mt-1 font-display text-2xl font-bold">{s?.totalAudited ?? 0}</p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Reachable</span>
          <p className="mt-1 font-display text-2xl font-bold text-sage">{s?.reachableCount ?? 0}</p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">HTTPS Enabled</span>
          <p className="mt-1 font-display text-2xl font-bold">{s?.httpsCount ?? 0}</p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Avg Latency</span>
          <p className="mt-1 font-display text-2xl font-bold">
            {s?.avgResponseMs ? `${s.avgResponseMs}ms` : "—"}
          </p>
        </div>
        <div className="border border-cream/10 bg-charcoal-deep p-4">
          <span className="font-mono text-[10px] uppercase text-ash">Avg PSI Mobile</span>
          <p className="mt-1 font-display text-2xl font-bold text-earth-light">
            {s?.avgPsiPerformance ?? "—"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border border-cream/10 bg-charcoal-deep p-6">
          <h2 className="font-mono text-xs uppercase tracking-wider text-sage">
            Public Website Page & Estimator Telemetry
          </h2>
          {data && data.traffic.byPath.length > 0 ? (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.traffic.byPath}>
                  <XAxis dataKey="path" stroke="#85847D" fontSize={11} />
                  <YAxis stroke="#85847D" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#090907",
                      border: "1px solid #6C5636",
                      color: "#E9E5DC",
                    }}
                  />
                  <Bar dataKey="count" fill="#6C5636" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="mt-6 text-xs text-ash">No public page views logged yet.</p>
          )}
        </div>

        <div className="border border-cream/10 bg-charcoal-deep p-6">
          <h2 className="font-mono text-xs uppercase tracking-wider text-earth-light">
            Recent Audited Domains
          </h2>
          <div className="mt-4 max-h-64 space-y-2 overflow-y-auto text-xs">
            {data && data.audits.recent.length > 0 ? (
              data.audits.recent.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between border border-cream/10 bg-charcoal p-2.5"
                >
                  <span className="truncate pr-3 text-cream">{a.url}</span>
                  <span className="shrink-0 font-mono text-[11px] text-sage">
                    {a.response_time_ms ? `${a.response_time_ms}ms` : "down"} · PSI{" "}
                    {a.psi_performance ?? "—"}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-ash">No website audits recorded yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
