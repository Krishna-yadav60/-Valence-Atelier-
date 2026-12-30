import type { DbClient } from "./client";

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    business_name TEXT NOT NULL,
    normalized_key TEXT UNIQUE NOT NULL,
    industry TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT '',
    country TEXT NOT NULL,
    state_region TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    phone TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    website_url TEXT NOT NULL DEFAULT '',
    website_status TEXT NOT NULL DEFAULT 'unknown',
    company_size TEXT NOT NULL DEFAULT 'Small / Local',
    company_stage TEXT NOT NULL DEFAULT 'Established',
    source_provider TEXT NOT NULL,
    source_external_id TEXT NOT NULL DEFAULT '',
    raw_metadata_json TEXT NOT NULL DEFAULT '{}',
    score INTEGER NOT NULL DEFAULT 0,
    score_tier TEXT NOT NULL DEFAULT 'Not a Priority',
    score_breakdown_json TEXT NOT NULL DEFAULT '[]',
    ai_summary TEXT NOT NULL DEFAULT '',
    potential_services_json TEXT NOT NULL DEFAULT '[]',
    opportunity_tags_json TEXT NOT NULL DEFAULT '[]',
    match_profile_json TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'New',
    priority TEXT NOT NULL DEFAULT 'Medium',
    notes TEXT NOT NULL DEFAULT '',
    follow_up_date TEXT NOT NULL DEFAULT '',
    unsubscribed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_leads_country ON leads(country);`,
  `CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);`,
  `CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(score);`,
  `CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at);`,

  `CREATE TABLE IF NOT EXISTS website_audits (
    id TEXT PRIMARY KEY,
    lead_id TEXT,
    url TEXT NOT NULL,
    reachable INTEGER NOT NULL DEFAULT 0,
    status_code INTEGER,
    final_url TEXT NOT NULL DEFAULT '',
    https_enabled INTEGER NOT NULL DEFAULT 0,
    response_time_ms INTEGER,
    page_title TEXT NOT NULL DEFAULT '',
    meta_description TEXT NOT NULL DEFAULT '',
    has_viewport INTEGER NOT NULL DEFAULT 0,
    has_h1 INTEGER NOT NULL DEFAULT 0,
    lang_attr TEXT NOT NULL DEFAULT '',
    missing_alt_count INTEGER NOT NULL DEFAULT 0,
    broken_links_count INTEGER NOT NULL DEFAULT 0,
    broken_links_json TEXT NOT NULL DEFAULT '[]',
    outdated_indicators_json TEXT NOT NULL DEFAULT '[]',
    has_ecommerce INTEGER NOT NULL DEFAULT 0,
    has_booking INTEGER NOT NULL DEFAULT 0,
    has_mobile_app_link INTEGER NOT NULL DEFAULT 0,
    has_lead_form INTEGER NOT NULL DEFAULT 0,
    detected_opportunities_json TEXT NOT NULL DEFAULT '[]',
    psi_performance INTEGER,
    psi_seo INTEGER,
    psi_accessibility INTEGER,
    psi_best_practices INTEGER,
    lcp_ms INTEGER,
    cls_score DOUBLE PRECISION,
    improvements_json TEXT NOT NULL DEFAULT '[]',
    raw_report_json TEXT NOT NULL DEFAULT '{}',
    analyzed_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_audits_lead_id ON website_audits(lead_id);`,

  `CREATE TABLE IF NOT EXISTS lead_communications (
    id TEXT PRIMARY KEY,
    lead_id TEXT NOT NULL,
    channel TEXT NOT NULL,
    direction TEXT NOT NULL DEFAULT 'outbound',
    subject TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'logged',
    sent_by TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS outreach_drafts (
    id TEXT PRIMARY KEY,
    lead_id TEXT NOT NULL,
    draft_type TEXT NOT NULL,
    subject TEXT NOT NULL DEFAULT '',
    body TEXT NOT NULL,
    target_email TEXT NOT NULL DEFAULT '',
    compliance_checked INTEGER NOT NULL DEFAULT 0,
    human_approved INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Draft',
    provider_used TEXT NOT NULL DEFAULT '',
    provider_message_id TEXT NOT NULL DEFAULT '',
    error_message TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    approved_at TEXT NOT NULL DEFAULT '',
    sent_at TEXT NOT NULL DEFAULT ''
  );`,

  `CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    inquiry_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    business_name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL,
    country TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    project_type TEXT NOT NULL,
    requirements TEXT NOT NULL,
    budget_range TEXT NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    timeline TEXT NOT NULL,
    additional_info TEXT NOT NULL DEFAULT '',
    estimator_json TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'New',
    notes TEXT NOT NULL DEFAULT '',
    admin_notified INTEGER NOT NULL DEFAULT 1,
    email_confirmation_sent INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS portfolio_projects (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    category TEXT NOT NULL,
    industry TEXT NOT NULL,
    summary TEXT NOT NULL,
    challenge TEXT NOT NULL,
    solution TEXT NOT NULL,
    tech_stack_json TEXT NOT NULL DEFAULT '[]',
    objectives_json TEXT NOT NULL DEFAULT '[]',
    metrics_json TEXT NOT NULL DEFAULT '[]',
    is_demo INTEGER NOT NULL DEFAULT 1,
    published INTEGER NOT NULL DEFAULT 1,
    featured INTEGER NOT NULL DEFAULT 1,
    accent_color TEXT NOT NULL DEFAULT '#899D73',
    preview_theme TEXT NOT NULL DEFAULT 'monolith',
    live_url TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS automation_schedules (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    state_region TEXT NOT NULL DEFAULT '',
    city TEXT NOT NULL DEFAULT '',
    industry TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT '',
    company_stage TEXT NOT NULL DEFAULT 'All',
    opportunity_filter TEXT NOT NULL DEFAULT 'all',
    website_filter TEXT NOT NULL DEFAULT 'all',
    provider TEXT NOT NULL DEFAULT 'auto',
    frequency TEXT NOT NULL DEFAULT 'daily',
    interval_minutes INTEGER NOT NULL DEFAULT 1440,
    min_score INTEGER NOT NULL DEFAULT 60,
    auto_analyze INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'paused',
    last_run_at TEXT NOT NULL DEFAULT '',
    next_run_at TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS job_runs (
    id TEXT PRIMARY KEY,
    schedule_id TEXT,
    trigger_type TEXT NOT NULL DEFAULT 'manual',
    status TEXT NOT NULL,
    discovered_count INTEGER NOT NULL DEFAULT 0,
    duplicates_skipped INTEGER NOT NULL DEFAULT 0,
    analyzed_count INTEGER NOT NULL DEFAULT 0,
    qualified_count INTEGER NOT NULL DEFAULT 0,
    sources_searched_json TEXT NOT NULL DEFAULT '[]',
    failed_requests INTEGER NOT NULL DEFAULT 0,
    error_message TEXT NOT NULL DEFAULT '',
    started_at TEXT NOT NULL,
    finished_at TEXT NOT NULL DEFAULT ''
  );`,

  `CREATE TABLE IF NOT EXISTS api_logs (
    id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    operation TEXT NOT NULL,
    status TEXT NOT NULL,
    status_code INTEGER,
    latency_ms INTEGER,
    message TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );`,

  `CREATE INDEX IF NOT EXISTS idx_api_logs_provider_time ON api_logs(provider, created_at);`,

  `CREATE TABLE IF NOT EXISTS admin_notifications (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link TEXT NOT NULL DEFAULT '',
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS analytics_events (
    id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    path TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT '',
    referrer TEXT NOT NULL DEFAULT '',
    metadata_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS agency_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS fx_rates_cache (
    base_currency TEXT PRIMARY KEY,
    rates_json TEXT NOT NULL,
    source TEXT NOT NULL,
    rate_date TEXT NOT NULL,
    fetched_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS payment_orders (
    id TEXT PRIMARY KEY,
    order_code TEXT UNIQUE NOT NULL,
    idempotency_key TEXT UNIQUE NOT NULL,
    package_id TEXT NOT NULL,
    package_name TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL DEFAULT '',
    country_alpha2 TEXT NOT NULL DEFAULT 'IN',
    base_currency TEXT NOT NULL DEFAULT 'INR',
    base_amount_inr INTEGER NOT NULL,
    transaction_currency TEXT NOT NULL DEFAULT 'INR',
    transaction_amount DOUBLE PRECISION NOT NULL,
    exchange_rate DOUBLE PRECISION NOT NULL DEFAULT 1,
    gateway TEXT NOT NULL,
    gateway_mode TEXT NOT NULL DEFAULT 'sandbox',
    gateway_order_id TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'created',
    metadata_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS payment_transactions (
    id TEXT PRIMARY KEY,
    order_id TEXT NOT NULL,
    receipt_code TEXT UNIQUE NOT NULL,
    gateway TEXT NOT NULL,
    gateway_payment_id TEXT NOT NULL DEFAULT '',
    signature_verified INTEGER NOT NULL DEFAULT 0,
    amount_inr INTEGER NOT NULL,
    transaction_currency TEXT NOT NULL DEFAULT 'INR',
    transaction_amount DOUBLE PRECISION NOT NULL,
    status TEXT NOT NULL,
    failure_reason TEXT NOT NULL DEFAULT '',
    raw_payload_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  );`,
];

const MIGRATION_COLUMNS: Array<{ table: string; column: string; def: string }> = [
  { table: "leads", column: "state_region", def: "TEXT NOT NULL DEFAULT ''" },
  { table: "leads", column: "company_stage", def: "TEXT NOT NULL DEFAULT 'Established'" },
  { table: "leads", column: "opportunity_tags_json", def: "TEXT NOT NULL DEFAULT '[]'" },
  { table: "leads", column: "match_profile_json", def: "TEXT NOT NULL DEFAULT '{}'" },
  { table: "website_audits", column: "has_ecommerce", def: "INTEGER NOT NULL DEFAULT 0" },
  { table: "website_audits", column: "has_booking", def: "INTEGER NOT NULL DEFAULT 0" },
  { table: "website_audits", column: "has_mobile_app_link", def: "INTEGER NOT NULL DEFAULT 0" },
  { table: "website_audits", column: "has_lead_form", def: "INTEGER NOT NULL DEFAULT 0" },
  { table: "website_audits", column: "detected_opportunities_json", def: "TEXT NOT NULL DEFAULT '[]'" },
  { table: "automation_schedules", column: "state_region", def: "TEXT NOT NULL DEFAULT ''" },
  { table: "automation_schedules", column: "company_stage", def: "TEXT NOT NULL DEFAULT 'All'" },
  { table: "automation_schedules", column: "opportunity_filter", def: "TEXT NOT NULL DEFAULT 'all'" },
  { table: "job_runs", column: "sources_searched_json", def: "TEXT NOT NULL DEFAULT '[]'" },
  { table: "job_runs", column: "failed_requests", def: "INTEGER NOT NULL DEFAULT 0" },
];

export async function ensureSchema(db: DbClient): Promise<void> {
  for (const statement of SCHEMA_STATEMENTS) {
    await db.execRaw(statement);
  }

  for (const col of MIGRATION_COLUMNS) {
    try {
      if (db.dialect === "sqlite") {
        const cols = await db.queryAll<{ name: string }>(
          `PRAGMA table_info(${col.table})`
        );
        if (!cols.some((c) => c.name === col.column)) {
          await db.execRaw(`ALTER TABLE ${col.table} ADD COLUMN ${col.column} ${col.def};`);
        }
      } else {
        await db.execRaw(
          `ALTER TABLE ${col.table} ADD COLUMN IF NOT EXISTS ${col.column} ${col.def};`
        );
      }
    } catch {
      // ignore if column already present
    }
  }
}
