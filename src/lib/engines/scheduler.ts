import type { DbClient } from "@/lib/db/client";
import type {
  AutomationScheduleRecord,
  DiscoveryProviderId,
  OpportunityFilterId,
} from "@/lib/types";
import { discoverBusinesses } from "./discovery";
import { scoreLead } from "./lead-scorer";
import { analyzeWebsite } from "./website-analyzer";

export async function runAutomationSchedule(
  db: DbClient,
  schedule: AutomationScheduleRecord,
  triggerType: "manual" | "scheduled" = "manual"
) {
  const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const startedAt = new Date().toISOString();

  await db.execute(
    `INSERT INTO job_runs (id, schedule_id, trigger_type, status, started_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [runId, schedule.id, triggerType, "running", startedAt]
  );

  let discoveredCount = 0;
  let duplicatesSkipped = 0;
  let analyzedCount = 0;
  let qualifiedCount = 0;

  try {
    const discovery = await discoverBusinesses(db, {
      country: schedule.country,
      stateRegion: schedule.state_region || "",
      city: schedule.city,
      industry: schedule.industry,
      category: schedule.category,
      companyStage:
        (schedule.company_stage as "All" | "Startup" | "Established") || "All",
      websiteFilter: schedule.website_filter,
      opportunityFilter:
        (schedule.opportunity_filter as OpportunityFilterId) || "all",
      provider: (schedule.provider as DiscoveryProviderId | "auto") || "auto",
      limit: 15,
    });

    discoveredCount = discovery.candidates.length;

    for (const candidate of discovery.candidates) {
      const existing = await db.queryOne<{ id: string }>(
        "SELECT id FROM leads WHERE normalized_key = $1",
        [candidate.normalizedKey]
      );
      if (existing) {
        duplicatesSkipped += 1;
        continue;
      }

      let audit = null;
      if (schedule.auto_analyze && candidate.websiteUrl) {
        audit = await analyzeWebsite(db, candidate.websiteUrl, { includePageSpeed: false });
        analyzedCount += 1;
      }

      const scored = await scoreLead(db, {
        businessName: candidate.businessName,
        industry: candidate.industry,
        country: candidate.country,
        city: candidate.city,
        companyStage: candidate.companyStage,
        websiteUrl: candidate.websiteUrl,
        phone: candidate.phone,
        audit,
      });

      if (
        schedule.opportunity_filter &&
        schedule.opportunity_filter !== "all" &&
        !scored.opportunityTags.includes(schedule.opportunity_filter as OpportunityFilterId)
      ) {
        continue;
      }

      if (scored.score < schedule.min_score) {
        continue;
      }

      qualifiedCount += 1;
      const now = new Date().toISOString();
      const leadId = `lead_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      await db.execute(
        `INSERT INTO leads (
          id, business_name, normalized_key, industry, category, country, state_region, city, address,
          latitude, longitude, phone, email, website_url, website_status, company_size, company_stage,
          source_provider, source_external_id, raw_metadata_json, score, score_tier,
          score_breakdown_json, ai_summary, potential_services_json, opportunity_tags_json, match_profile_json,
          status, priority, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9,
          $10, $11, $12, $13, $14, $15, $16, $17,
          $18, $19, $20, $21, $22,
          $23, $24, $25, $26, $27,
          $28, $29, $30, $31
        )`,
        [
          leadId,
          candidate.businessName,
          candidate.normalizedKey,
          candidate.industry,
          candidate.category,
          candidate.country,
          candidate.stateRegion,
          candidate.city,
          candidate.address,
          candidate.latitude,
          candidate.longitude,
          candidate.phone,
          candidate.email,
          candidate.websiteUrl,
          candidate.websiteStatus,
          candidate.companySize,
          candidate.companyStage,
          candidate.sourceProvider,
          candidate.sourceExternalId,
          JSON.stringify(candidate.rawMetadata),
          scored.score,
          scored.tier,
          JSON.stringify(scored.factors),
          scored.summary,
          JSON.stringify(scored.recommendedServices),
          JSON.stringify(scored.opportunityTags),
          JSON.stringify(scored.matchProfile),
          scored.score >= 60 ? "Qualified" : "New",
          scored.score >= 80 ? "High" : "Medium",
          now,
          now,
        ]
      );

      if (audit) {
        const auditId = `audit_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        await db.execute(
          `INSERT INTO website_audits (
            id, lead_id, url, reachable, status_code, final_url, https_enabled,
            response_time_ms, page_title, meta_description, has_viewport, has_h1,
            lang_attr, missing_alt_count, broken_links_count, broken_links_json,
            outdated_indicators_json, has_ecommerce, has_booking, has_mobile_app_link,
            has_lead_form, detected_opportunities_json, psi_performance, psi_seo,
            psi_accessibility, psi_best_practices, lcp_ms, cls_score,
            improvements_json, raw_report_json, analyzed_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10, $11, $12,
            $13, $14, $15, $16,
            $17, $18, $19, $20,
            $21, $22, $23, $24,
            $25, $26, $27, $28,
            $29, $30, $31
          )`,
          [
            auditId,
            leadId,
            audit.url,
            audit.reachable ? 1 : 0,
            audit.statusCode,
            audit.finalUrl,
            audit.httpsEnabled ? 1 : 0,
            audit.responseTimeMs,
            audit.pageTitle,
            audit.metaDescription,
            audit.hasViewport ? 1 : 0,
            audit.hasH1 ? 1 : 0,
            audit.langAttr,
            audit.missingAltCount,
            audit.brokenLinksCount,
            JSON.stringify(audit.brokenLinks),
            JSON.stringify(audit.outdatedIndicators),
            audit.hasEcommerce ? 1 : 0,
            audit.hasBooking ? 1 : 0,
            audit.hasMobileAppLink ? 1 : 0,
            audit.hasLeadForm ? 1 : 0,
            JSON.stringify(audit.detectedOpportunities),
            audit.psiPerformance,
            audit.psiSeo,
            audit.psiAccessibility,
            audit.psiBestPractices,
            audit.lcpMs,
            audit.clsScore,
            JSON.stringify(audit.improvements),
            JSON.stringify(audit),
            audit.analyzedAt,
          ]
        );
      }

      if (scored.score >= 80) {
        await db.execute(
          `INSERT INTO admin_notifications (id, type, title, message, link, is_read, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            "high_potential_lead",
            `High-Potential Lead Discovered (${scored.score}/100)`,
            `${candidate.businessName} (${candidate.city}, ${candidate.country}) matched ${schedule.name}.`,
            `/admin/crm/${leadId}`,
            0,
            now,
          ]
        );
      }
    }

    const finishedAt = new Date().toISOString();
    const nextDate = new Date(
      Date.now() + Math.max(15, schedule.interval_minutes) * 60 * 1000
    ).toISOString();

    await db.execute(
      `UPDATE job_runs
       SET status = $1, discovered_count = $2, duplicates_skipped = $3,
           analyzed_count = $4, qualified_count = $5, sources_searched_json = $6,
           failed_requests = $7, error_message = $8, finished_at = $9
       WHERE id = $10`,
      [
        discovery.warnings.length > 0 && discoveredCount === 0 ? "warning" : "completed",
        discoveredCount,
        duplicatesSkipped,
        analyzedCount,
        qualifiedCount,
        JSON.stringify(discovery.providersAttempted),
        discovery.failedRequests,
        discovery.warnings.join(" | ").slice(0, 500),
        finishedAt,
        runId,
      ]
    );

    await db.execute(
      `UPDATE automation_schedules
       SET last_run_at = $1, next_run_at = $2, updated_at = $3
       WHERE id = $4`,
      [finishedAt, nextDate, finishedAt, schedule.id]
    );

    return {
      runId,
      discoveredCount,
      duplicatesSkipped,
      analyzedCount,
      qualifiedCount,
      sourcesSearched: discovery.providersAttempted,
      failedRequests: discovery.failedRequests,
      warnings: discovery.warnings,
    };
  } catch (err) {
    const finishedAt = new Date().toISOString();
    const msg = err instanceof Error ? err.message : "Schedule execution failed";
    await db.execute(
      `UPDATE job_runs SET status = $1, failed_requests = 1, error_message = $2, finished_at = $3 WHERE id = $4`,
      ["failed", msg.slice(0, 500), finishedAt, runId]
    );
    throw err;
  }
}

export async function runDueSchedules(db: DbClient) {
  const now = new Date().toISOString();
  const dueSchedules = await db.queryAll<AutomationScheduleRecord>(
    `SELECT * FROM automation_schedules
     WHERE status = 'active' AND (next_run_at = '' OR next_run_at <= $1)`,
    [now]
  );

  const summary = [];
  for (const sched of dueSchedules) {
    try {
      const res = await runAutomationSchedule(db, sched, "scheduled");
      summary.push({ scheduleId: sched.id, ...res });
    } catch (err) {
      summary.push({
        scheduleId: sched.id,
        error: err instanceof Error ? err.message : "Failed",
      });
    }
  }
  return summary;
}

declare global {
  // eslint-disable-next-line no-var
  var __valenceSchedulerStarted: boolean | undefined;
}

export function startBackgroundScheduler(): void {
  if (globalThis.__valenceSchedulerStarted) return;
  globalThis.__valenceSchedulerStarted = true;

  const tick = async () => {
    try {
      const { getDb } = await import("@/lib/db/client");
      const db = await getDb();
      const setting = await db.queryOne<{ value: string }>(
        "SELECT value FROM agency_settings WHERE key = 'scheduler_enabled'"
      );
      if (setting?.value === "false") return;
      await runDueSchedules(db);
    } catch {
      // background tick errors are recorded inside job_runs
    }
  };

  const timer = setInterval(tick, 60 * 1000);
  if (typeof timer.unref === "function") {
    timer.unref();
  }
}
