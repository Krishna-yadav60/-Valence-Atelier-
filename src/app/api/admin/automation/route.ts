import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import { runAutomationSchedule } from "@/lib/engines/scheduler";
import type { AutomationScheduleRecord } from "@/lib/types";

export async function GET() {
  const db = await getDb();
  const [schedules, runs, statsRow, apiUsageRows] = await Promise.all([
    db.queryAll<AutomationScheduleRecord>(
      "SELECT * FROM automation_schedules ORDER BY created_at DESC"
    ),
    db.queryAll("SELECT * FROM job_runs ORDER BY started_at DESC LIMIT 30"),
    db.queryOne<{
      total_discovered: number | null;
      total_qualified: number | null;
      total_duplicates: number | null;
      total_failed: number | null;
    }>(
      `SELECT
        SUM(discovered_count) as total_discovered,
        SUM(qualified_count) as total_qualified,
        SUM(duplicates_skipped) as total_duplicates,
        SUM(failed_requests) as total_failed
       FROM job_runs`
    ),
    db.queryAll<{ provider: string; total: number; errors: number }>(
      `SELECT provider, COUNT(*) as total,
       SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) as errors
       FROM api_logs GROUP BY provider`
    ),
  ]);

  return NextResponse.json({
    schedules,
    runs,
    telemetry: {
      totalDiscovered: Number(statsRow?.total_discovered ?? 0),
      totalQualified: Number(statsRow?.total_qualified ?? 0),
      totalDuplicatesRemoved: Number(statsRow?.total_duplicates ?? 0),
      totalFailedRequests: Number(statsRow?.total_failed ?? 0),
      apiUsage: apiUsageRows.map((u) => ({
        provider: u.provider,
        calls: Number(u.total),
        errors: Number(u.errors),
      })),
    },
  });
}

const createSchema = z.object({
  action: z.literal("create"),
  name: z.string().min(2),
  country: z.string().min(1),
  stateRegion: z.string().optional().default(""),
  city: z.string().optional().default(""),
  industry: z.string().min(1),
  category: z.string().optional().default(""),
  companyStage: z.enum(["All", "Startup", "Established"]).default("All"),
  opportunityFilter: z.string().default("all"),
  websiteFilter: z.enum(["all", "no_website", "has_website"]).default("all"),
  provider: z.string().default("auto"),
  frequency: z.enum(["daily", "weekly", "custom"]).default("daily"),
  intervalMinutes: z.number().int().min(15).max(43200).default(1440),
  minScore: z.number().int().min(0).max(100).default(60),
  autoAnalyze: z.boolean().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = await getDb();

    if (body.action === "create") {
      const parsed = createSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid schedule configuration" }, { status: 400 });
      }
      const d = parsed.data;
      const now = new Date().toISOString();
      const id = `sched_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const interval =
        d.frequency === "daily" ? 1440 : d.frequency === "weekly" ? 10080 : d.intervalMinutes;
      const nextRunAt = new Date(Date.now() + interval * 60 * 1000).toISOString();

      await db.execute(
        `INSERT INTO automation_schedules (
          id, name, country, state_region, city, industry, category, company_stage,
          opportunity_filter, website_filter, provider, frequency, interval_minutes,
          min_score, auto_analyze, status, last_run_at, next_run_at, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12, $13,
          $14, $15, $16, $17, $18, $19, $20
        )`,
        [
          id,
          d.name.trim(),
          d.country,
          d.stateRegion.trim(),
          d.city.trim(),
          d.industry,
          d.category.trim(),
          d.companyStage,
          d.opportunityFilter,
          d.websiteFilter,
          d.provider,
          d.frequency,
          interval,
          d.minScore,
          d.autoAnalyze ? 1 : 0,
          "active",
          "",
          nextRunAt,
          now,
          now,
        ]
      );

      const schedule = await db.queryOne<AutomationScheduleRecord>(
        "SELECT * FROM automation_schedules WHERE id = $1",
        [id]
      );
      return NextResponse.json({ schedule }, { status: 201 });
    }

    if (body.action === "set_status") {
      const { id, status } = body as {
        id?: string;
        status?: "active" | "paused" | "stopped";
      };
      if (!id || !status || !["active", "paused", "stopped"].includes(status)) {
        return NextResponse.json({ error: "Invalid status command" }, { status: 400 });
      }
      await db.execute(
        "UPDATE automation_schedules SET status = $1, updated_at = $2 WHERE id = $3",
        [status, new Date().toISOString(), id]
      );
      return NextResponse.json({ ok: true });
    }

    if (body.action === "run_now") {
      const { id } = body as { id?: string };
      if (!id) {
        return NextResponse.json({ error: "Schedule id required" }, { status: 400 });
      }
      const sched = await db.queryOne<AutomationScheduleRecord>(
        "SELECT * FROM automation_schedules WHERE id = $1",
        [id]
      );
      if (!sched) {
        return NextResponse.json({ error: "Schedule not found" }, { status: 404 });
      }
      const result = await runAutomationSchedule(db, sched, "manual");
      return NextResponse.json({ ok: true, result });
    }

    if (body.action === "delete") {
      const { id } = body as { id?: string };
      if (!id) return NextResponse.json({ error: "Schedule id required" }, { status: 400 });
      await db.execute("DELETE FROM automation_schedules WHERE id = $1", [id]);
      return NextResponse.json({ deleted: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    console.error("Automation API error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Automation action failed" },
      { status: 500 }
    );
  }
}
