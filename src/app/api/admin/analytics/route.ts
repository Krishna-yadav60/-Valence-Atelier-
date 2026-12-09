import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";

export async function GET() {
  const db = await getDb();

  const [eventsByType, eventsByPath, eventsByCountry, recentAudits, avgPerfRow] =
    await Promise.all([
      db.queryAll<{ event_type: string; count: number }>(
        "SELECT event_type, COUNT(*) as count FROM analytics_events GROUP BY event_type"
      ),
      db.queryAll<{ path: string; count: number }>(
        "SELECT path, COUNT(*) as count FROM analytics_events GROUP BY path ORDER BY count DESC LIMIT 10"
      ),
      db.queryAll<{ country: string; count: number }>(
        "SELECT country, COUNT(*) as count FROM analytics_events WHERE country != '' GROUP BY country ORDER BY count DESC LIMIT 10"
      ),
      db.queryAll(
        "SELECT id, url, reachable, https_enabled, response_time_ms, psi_performance, psi_seo, psi_accessibility, broken_links_count, analyzed_at FROM website_audits ORDER BY analyzed_at DESC LIMIT 30"
      ),
      db.queryOne<{
        total: number;
        reachable: number;
        https: number;
        avg_rt: number | null;
        avg_psi: number | null;
      }>(
        `SELECT
          COUNT(*) as total,
          SUM(CASE WHEN reachable = 1 THEN 1 ELSE 0 END) as reachable,
          SUM(CASE WHEN https_enabled = 1 THEN 1 ELSE 0 END) as https,
          AVG(response_time_ms) as avg_rt,
          AVG(psi_performance) as avg_psi
         FROM website_audits`
      ),
    ]);

  return NextResponse.json({
    traffic: {
      byType: eventsByType.map((r) => ({ eventType: r.event_type, count: Number(r.count) })),
      byPath: eventsByPath.map((r) => ({ path: r.path, count: Number(r.count) })),
      byCountry: eventsByCountry.map((r) => ({ country: r.country, count: Number(r.count) })),
    },
    audits: {
      summary: {
        totalAudited: Number(avgPerfRow?.total ?? 0),
        reachableCount: Number(avgPerfRow?.reachable ?? 0),
        httpsCount: Number(avgPerfRow?.https ?? 0),
        avgResponseMs: avgPerfRow?.avg_rt ? Math.round(Number(avgPerfRow.avg_rt)) : null,
        avgPsiPerformance: avgPerfRow?.avg_psi ? Math.round(Number(avgPerfRow.avg_psi)) : null,
      },
      recent: recentAudits,
    },
  });
}
