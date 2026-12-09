import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";

export async function GET() {
  try {
    const db = await getDb();

    const [
      totalLeadsRow,
      qualifiedLeadsRow,
      contactedRow,
      respondedRow,
      meetingsRow,
      wonRow,
      newInquiriesRow,
      activeProjectsRow,
      statusBreakdown,
      tierBreakdown,
      countryBreakdown,
      notifications,
      recentRuns,
      analyticsSummary,
    ] = await Promise.all([
      db.queryOne<{ c: number }>("SELECT COUNT(*) as c FROM leads"),
      db.queryOne<{ c: number }>("SELECT COUNT(*) as c FROM leads WHERE score >= 60"),
      db.queryOne<{ c: number }>(
        "SELECT COUNT(*) as c FROM leads WHERE status IN ('Contacted','Responded','Meeting Scheduled','Proposal Sent','Negotiation','Won')"
      ),
      db.queryOne<{ c: number }>(
        "SELECT COUNT(*) as c FROM leads WHERE status IN ('Responded','Meeting Scheduled','Proposal Sent','Negotiation','Won')"
      ),
      db.queryOne<{ c: number }>(
        "SELECT COUNT(*) as c FROM leads WHERE status = 'Meeting Scheduled'"
      ),
      db.queryOne<{ c: number }>("SELECT COUNT(*) as c FROM leads WHERE status = 'Won'"),
      db.queryOne<{ c: number }>(
        "SELECT COUNT(*) as c FROM inquiries WHERE status = 'New'"
      ),
      db.queryOne<{ c: number }>(
        "SELECT COUNT(*) as c FROM inquiries WHERE status = 'Active Project'"
      ),
      db.queryAll<{ status: string; count: number }>(
        "SELECT status, COUNT(*) as count FROM leads GROUP BY status"
      ),
      db.queryAll<{ tier: string; count: number }>(
        "SELECT score_tier as tier, COUNT(*) as count FROM leads GROUP BY score_tier"
      ),
      db.queryAll<{ country: string; count: number }>(
        "SELECT country, COUNT(*) as count FROM leads GROUP BY country ORDER BY count DESC LIMIT 10"
      ),
      db.queryAll(
        "SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 15"
      ),
      db.queryAll("SELECT * FROM job_runs ORDER BY started_at DESC LIMIT 10"),
      db.queryAll<{ event_type: string; count: number }>(
        "SELECT event_type, COUNT(*) as count FROM analytics_events GROUP BY event_type"
      ),
    ]);

    const totalLeads = Number(totalLeadsRow?.c ?? 0);
    const wonLeads = Number(wonRow?.c ?? 0);
    const inquiriesActive = Number(activeProjectsRow?.c ?? 0);
    const totalInquiriesRow = await db.queryOne<{ c: number }>(
      "SELECT COUNT(*) as c FROM inquiries"
    );
    const totalInquiries = Number(totalInquiriesRow?.c ?? 0);

    const denominator = totalLeads + totalInquiries;
    const conversionRate =
      denominator > 0
        ? Number((((wonLeads + inquiriesActive) / denominator) * 100).toFixed(1))
        : 0;

    return NextResponse.json({
      metrics: {
        totalLeads,
        qualifiedLeads: Number(qualifiedLeadsRow?.c ?? 0),
        newInquiries: Number(newInquiriesRow?.c ?? 0),
        contactedBusinesses: Number(contactedRow?.c ?? 0),
        repliesReceived: Number(respondedRow?.c ?? 0),
        meetingsScheduled: Number(meetingsRow?.c ?? 0),
        activeProjects: inquiriesActive + wonLeads,
        conversionRate,
      },
      charts: {
        statusBreakdown: statusBreakdown.map((r) => ({
          status: r.status,
          count: Number(r.count),
        })),
        tierBreakdown: tierBreakdown.map((r) => ({
          tier: r.tier,
          count: Number(r.count),
        })),
        countryBreakdown: countryBreakdown.map((r) => ({
          country: r.country,
          count: Number(r.count),
        })),
        analyticsSummary: analyticsSummary.map((r) => ({
          eventType: r.event_type,
          count: Number(r.count),
        })),
      },
      notifications,
      recentRuns,
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    return NextResponse.json(
      { error: "Failed to load overview metrics" },
      { status: 500 }
    );
  }
}
