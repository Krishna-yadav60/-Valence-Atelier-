export type LeadStatus =
  | "New"
  | "Qualified"
  | "Contacted"
  | "Responded"
  | "Meeting Scheduled"
  | "Proposal Sent"
  | "Negotiation"
  | "Won"
  | "Lost";

export type LeadPriority = "Low" | "Medium" | "High" | "Urgent";

export type ScoreTier =
  | "High Potential"
  | "Medium Potential"
  | "Low Potential"
  | "Not a Priority";

export type DiscoveryProviderId =
  | "geoapify"
  | "tomtom"
  | "google_places"
  | "foursquare"
  | "overpass"
  | "google_cse"
  | "brave_search"
  | "serper"
  | "companies_house"
  | "wikidata"
  | "linkedin_import";

export type OpportunityFilterId =
  | "all"
  | "no_website"
  | "outdated_website"
  | "poor_mobile"
  | "slow_website"
  | "missing_ecommerce"
  | "weak_seo"
  | "missing_booking"
  | "needs_automation"
  | "needs_mobile_app";

export type OutreachDraftFormat =
  | "cold_email"
  | "linkedin_connect"
  | "linkedin_intro"
  | "follow_up"
  | "proposal_intro"
  | "redesign_proposal"
  | "mobile_app_proposal";

export interface ScoreFactor {
  criterion: string;
  points: number;
  maxPoints: number;
  reason: string;
}

export interface ClientMatchProfile {
  businessSummary: string;
  potentialProblem: string;
  recommendedService: string;
  recommendationReason: string;
  businessOpportunity: string;
  suggestedOutreachApproach: string;
  verifiedObservations: string[];
  aiSuggestions: string[];
}

export interface LeadRecord {
  id: string;
  business_name: string;
  normalized_key: string;
  industry: string;
  category: string;
  country: string;
  state_region?: string;
  city: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  phone: string;
  email: string;
  website_url: string;
  website_status: "has_website" | "no_website" | "unknown";
  company_size: string;
  company_stage?: string;
  source_provider: string;
  source_external_id: string;
  raw_metadata_json: string;
  score: number;
  score_tier: ScoreTier;
  score_breakdown_json: string;
  ai_summary: string;
  potential_services_json: string;
  opportunity_tags_json?: string;
  match_profile_json?: string;
  status: LeadStatus;
  priority: LeadPriority;
  notes: string;
  follow_up_date: string;
  unsubscribed: number;
  created_at: string;
  updated_at: string;
}

export interface WebsiteAuditRecord {
  id: string;
  lead_id: string | null;
  url: string;
  reachable: number;
  status_code: number | null;
  final_url: string;
  https_enabled: number;
  response_time_ms: number | null;
  page_title: string;
  meta_description: string;
  has_viewport: number;
  has_h1: number;
  lang_attr: string;
  missing_alt_count: number;
  broken_links_count: number;
  broken_links_json: string;
  outdated_indicators_json: string;
  has_ecommerce?: number;
  has_booking?: number;
  has_mobile_app_link?: number;
  has_lead_form?: number;
  detected_opportunities_json?: string;
  psi_performance: number | null;
  psi_seo: number | null;
  psi_accessibility: number | null;
  psi_best_practices: number | null;
  lcp_ms: number | null;
  cls_score: number | null;
  improvements_json: string;
  raw_report_json: string;
  analyzed_at: string;
}

export interface OutreachDraftRecord {
  id: string;
  lead_id: string;
  draft_type: OutreachDraftFormat | "email" | "linkedin";
  subject: string;
  body: string;
  target_email: string;
  compliance_checked: number;
  human_approved: number;
  status: "Draft" | "Approved" | "Sent" | "Failed";
  provider_used: string;
  provider_message_id: string;
  error_message: string;
  created_at: string;
  approved_at: string;
  sent_at: string;
}

export interface InquiryRecord {
  id: string;
  inquiry_code: string;
  full_name: string;
  business_name: string;
  email: string;
  country: string;
  phone: string;
  project_type: string;
  requirements: string;
  budget_range: string;
  currency: string;
  timeline: string;
  additional_info: string;
  estimator_json: string;
  status: "New" | "Reviewing" | "Responded" | "Meeting Scheduled" | "Active Project" | "Archived";
  notes: string;
  admin_notified: number;
  email_confirmation_sent: number;
  created_at: string;
  updated_at: string;
}

export interface PortfolioProjectRecord {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: string;
  industry: string;
  summary: string;
  challenge: string;
  solution: string;
  tech_stack_json: string;
  objectives_json: string;
  metrics_json: string;
  is_demo: number;
  published: number;
  featured: number;
  accent_color: string;
  preview_theme: string;
  live_url: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface AutomationScheduleRecord {
  id: string;
  name: string;
  country: string;
  state_region?: string;
  city: string;
  industry: string;
  category: string;
  company_stage?: string;
  opportunity_filter?: string;
  website_filter: "all" | "no_website" | "has_website";
  provider: string;
  frequency: "daily" | "weekly" | "custom";
  interval_minutes: number;
  min_score: number;
  auto_analyze: number;
  status: "active" | "paused" | "stopped";
  last_run_at: string;
  next_run_at: string;
  created_at: string;
  updated_at: string;
}

export interface ApiIntegrationMeta {
  id: string;
  name: string;
  category: "discovery" | "analysis" | "ai" | "email" | "linkedin" | "research_only";
  purpose: string;
  freeTierAvailability: string;
  usageLimits: string;
  commercialPolicy: string;
  requiresCreditCard: boolean;
  envKeys: string[];
  configured: boolean;
  registrationUrl: string;
  setupInstructions: string[];
  attributionRequired?: string;
}
