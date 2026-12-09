"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Plug, PlayCircle, XCircle } from "lucide-react";
import type { ApiIntegrationMeta } from "@/lib/types";

interface IntegrationItem extends ApiIntegrationMeta {
  lastSuccessAt: string | null;
  usageStats?: { total: number; errors: number };
}

interface ApiLogRow {
  id: string;
  provider: string;
  operation: string;
  status: string;
  status_code: number | null;
  latency_ms: number | null;
  message: string;
  created_at: string;
}

export default function AdminIntegrationsPage() {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [logs, setLogs] = useState<ApiLogRow[]>([]);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { ok: boolean; message: string }>>({});

  const load = async () => {
    const res = await fetch("/api/admin/integrations");
    if (res.ok) {
      const d = await res.json();
      setIntegrations(d.integrations || []);
      setLogs(d.logs || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const testProvider = async (providerId: string) => {
    setTestingId(providerId);
    try {
      const res = await fetch("/api/admin/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId }),
      });
      const d = await res.json();
      setTestResults((prev) => ({
        ...prev,
        [providerId]: { ok: Boolean(d.ok), message: d.message || "Completed" },
      }));
      await load();
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-cream/10 pb-5">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
          <Plug className="h-4 w-4" /> Pluggable API Architecture
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-cream">
          API Integrations & Research Registry
        </h1>
        <p className="mt-1 text-xs text-ash">
          Keys are read strictly from server-side environment variables (.env.local) and
          never exposed to the browser.
        </p>
      </div>

      <div className="space-y-4">
        {integrations.map((item) => {
          const test = testResults[item.id];
          return (
            <div
              key={item.id}
              className="border border-cream/15 bg-charcoal-deep p-6 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-cream/10 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-lg font-bold text-cream">
                      {item.name}
                    </h2>
                    <span className="border border-cream/15 px-2 py-0.5 font-mono text-[10px] uppercase text-ash">
                      {item.category.replace("_", " ")}
                    </span>
                    {item.category !== "research_only" && (
                      <span
                        className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] uppercase ${
                          item.configured
                            ? "border-sage/50 bg-sage/10 text-sage"
                            : "border-earth/50 bg-earth/10 text-earth-light"
                        }`}
                      >
                        {item.configured ? (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> Configured
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3 w-3" /> Not Configured
                          </>
                        )}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-cream/85">{item.purpose}</p>
                </div>

                <div className="flex items-center gap-3">
                  <a
                    href={item.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border border-cream/20 px-3 py-1.5 font-mono text-[11px] text-cream hover:border-sage"
                  >
                    Provider Portal <ExternalLink className="h-3 w-3" />
                  </a>
                  {[
                    "geoapify",
                    "tomtom",
                    "wikidata",
                    "companies_house",
                    "google_cse",
                    "brave_search",
                    "serper",
                    "pagespeed",
                    "gemini",
                    "resend",
                    "brevo",
                  ].includes(item.id) && (
                    <button
                      type="button"
                      disabled={testingId === item.id}
                      onClick={() => testProvider(item.id)}
                      className="inline-flex items-center gap-1.5 bg-sage px-3.5 py-1.5 font-mono text-[11px] font-semibold text-charcoal hover:bg-cream disabled:opacity-50"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      {testingId === item.id ? "Testing..." : "Test Connection"}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div>
                  <span className="font-mono text-[10px] uppercase text-ash">
                    Free Tier & Billing
                  </span>
                  <p className="mt-1 text-cream/90">{item.freeTierAvailability}</p>
                  <p className="mt-1 text-ash">
                    Card required: {item.requiresCreditCard ? "Yes" : "No"}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase text-ash">
                    Rate & Usage Limits
                  </span>
                  <p className="mt-1 text-cream/90">{item.usageLimits}</p>
                  <p className="mt-1 text-ash">{item.commercialPolicy}</p>
                </div>
                <div>
                  <span className="font-mono text-[10px] uppercase text-ash">
                    Env Vars & Telemetry
                  </span>
                  <p className="mt-1 font-mono text-sage">
                    {item.envKeys.length > 0 ? item.envKeys.join(", ") : "N/A (Excluded)"}
                  </p>
                  <p className="mt-1 text-ash">
                    Last success:{" "}
                    {item.lastSuccessAt ? item.lastSuccessAt.slice(0, 19) : "Never"}
                    {item.usageStats ? ` · ${item.usageStats.total} calls (${item.usageStats.errors} err)` : ""}
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-cream/10 pt-3">
                <span className="font-mono text-[10px] uppercase text-earth-light">
                  Setup & Integration Notes
                </span>
                <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-ash">
                  {item.setupInstructions.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              {test && (
                <div
                  className={`mt-3 border px-3 py-2 font-mono text-[11px] ${
                    test.ok
                      ? "border-sage/50 bg-sage/10 text-sage"
                      : "border-red-500/40 bg-red-950/30 text-red-200"
                  }`}
                >
                  {test.message}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Live API Logs */}
      <div className="border border-cream/15 bg-charcoal-deep p-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-cream">
          Persisted API Request & Error Logs
        </h2>
        <div className="mt-4 max-h-72 overflow-x-auto overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-xs text-ash">No API calls logged yet.</p>
          ) : (
            <table className="w-full min-w-[640px] text-left font-mono text-[11px]">
              <thead className="border-b border-cream/10 text-ash">
                <tr>
                  <th className="py-2 pr-3">Time</th>
                  <th className="py-2 pr-3">Provider</th>
                  <th className="py-2 pr-3">Op</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Latency</th>
                  <th className="py-2">Message</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream/5">
                {logs.map((l) => (
                  <tr key={l.id}>
                    <td className="py-2 pr-3 text-ash">{l.created_at.slice(0, 19)}</td>
                    <td className="py-2 pr-3 text-cream">{l.provider}</td>
                    <td className="py-2 pr-3 text-ash">{l.operation}</td>
                    <td
                      className={`py-2 pr-3 ${
                        l.status === "success" ? "text-sage" : "text-red-300"
                      }`}
                    >
                      {l.status} {l.status_code ? `(${l.status_code})` : ""}
                    </td>
                    <td className="py-2 pr-3 text-ash">
                      {l.latency_ms ? `${l.latency_ms}ms` : "—"}
                    </td>
                    <td className="py-2 text-cream/80">{l.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
