import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

// Configure isolated test database before importing DB client
const testDbPath = path.resolve(process.cwd(), "data", "test-valence.db");
if (fs.existsSync(testDbPath)) {
  fs.unlinkSync(testDbPath);
}
process.env.DATABASE_PATH = testDbPath;
process.env.AUTH_SECRET = "test-secret-minimum-16-chars-long";
process.env.DISABLE_BACKGROUND_SCHEDULER = "true";

import { signAdminToken, verifyAdminToken } from "../src/lib/auth/session";
import { getDb } from "../src/lib/db/client";
import { hashPassword, verifyPassword } from "../src/lib/db/seed";
import { buildNormalizedKey, discoverBusinesses } from "../src/lib/engines/discovery";
import { classifyScoreTier, scoreLead } from "../src/lib/engines/lead-scorer";
import {
  buildLinkedInCompliantSearches,
  parseLeadImportCsv,
} from "../src/lib/engines/linkedin-compliance";
import { generateOutreachDraft, sendTransactionalEmail } from "../src/lib/engines/outreach";
import { getApiIntegrationsMetadata } from "../src/lib/integrations/registry";
import { normalizeAndValidatePublicUrl } from "../src/lib/security/url-guard";

test("Database initializes schema, seeds admin and demo portfolio concepts cleanly", async () => {
  const db = await getDb();
  assert.equal(db.dialect, "sqlite");

  const admin = await db.queryOne<{ email: string }>("SELECT email FROM admin_users LIMIT 1");
  assert.ok(admin?.email);

  const projects = await db.queryAll<{ is_demo: number }>("SELECT is_demo FROM portfolio_projects");
  assert.ok(projects.length >= 4);
  assert.ok(projects.every((p) => p.is_demo === 1));
});

test("Password hashing and JWT session verification work reliably", async () => {
  const hash = hashPassword("StrongPass!2026");
  assert.equal(verifyPassword("StrongPass!2026", hash), true);
  assert.equal(verifyPassword("WrongPass", hash), false);

  const token = await signAdminToken({
    sub: "admin-primary",
    email: "director@example.invalid",
    name: "Studio Director",
    role: "admin",
  });
  const verified = await verifyAdminToken(token);
  assert.equal(verified?.email, "director@example.invalid");
  assert.equal(await verifyAdminToken("tampered.token.value"), null);
});

test("SSRF URL guard blocks localhost and private IP ranges", () => {
  assert.equal(normalizeAndValidatePublicUrl("http://127.0.0.1:8080").valid, false);
  assert.equal(normalizeAndValidatePublicUrl("http://192.168.1.10").valid, false);
  assert.equal(normalizeAndValidatePublicUrl("http://localhost:3000").valid, false);
  assert.equal(normalizeAndValidatePublicUrl("ftp://example.com").valid, false);

  const good = normalizeAndValidatePublicUrl("example.com");
  assert.equal(good.valid, true);
  assert.equal(good.url, "https://example.com/");
});

test("Lead scoring and AI client matching separate verified observations from advisory suggestions", async () => {
  const db = await getDb();

  const noWebsiteLead = await scoreLead(db, {
    businessName: "Bistro Lumiere",
    industry: "Restaurants & Hospitality Dining",
    country: "France",
    city: "Paris",
    companyStage: "Established",
    websiteUrl: "",
    phone: "+33 1 42 68 55 00",
    audit: null,
  });

  assert.ok(noWebsiteLead.score >= 60);
  assert.equal(classifyScoreTier(85), "High Potential");
  assert.equal(classifyScoreTier(65), "Medium Potential");
  assert.equal(classifyScoreTier(45), "Low Potential");
  assert.equal(classifyScoreTier(25), "Not a Priority");
  assert.ok(noWebsiteLead.recommendedServices.length >= 1);
  assert.ok(noWebsiteLead.matchProfile.recommendedService.includes("Restaurant"));
  assert.ok(noWebsiteLead.matchProfile.verifiedObservations.length >= 1);
  assert.ok(noWebsiteLead.matchProfile.aiSuggestions.length >= 1);
});

test("Deduplication key normalizes whitespace, punctuation, and casing", () => {
  const k1 = buildNormalizedKey("The Grand Bistro!", "New York", "United States");
  const k2 = buildNormalizedKey("the grand bistro", "new york", "United States");
  assert.equal(k1, k2);
});

test("Discovery engine degrades gracefully with diagnostic warning when no keyed API is configured", async () => {
  const db = await getDb();
  const prevGeo = process.env.GEOAPIFY_API_KEY;
  const prevTom = process.env.TOMTOM_API_KEY;
  delete process.env.GEOAPIFY_API_KEY;
  delete process.env.TOMTOM_API_KEY;

  const res = await discoverBusinesses(db, {
    country: "United States",
    city: "Austin",
    industry: "restaurants",
  });

  assert.equal(res.candidates.length, 0);
  assert.ok(res.warnings.length >= 1);

  if (prevGeo) process.env.GEOAPIFY_API_KEY = prevGeo;
  if (prevTom) process.env.TOMTOM_API_KEY = prevTom;
});

test("LinkedIn compliant search builder and CSV parser handle international leads properly", () => {
  const links = buildLinkedInCompliantSearches({
    country: "Australia",
    city: "Sydney",
    industry: "startups",
    companyStage: "Startup",
  });
  assert.ok(links.companySearchUrl.startsWith("https://www.linkedin.com/search/results/companies/"));
  assert.ok(links.peopleDecisionMakersUrl.includes("Sydney"));

  const rows = parseLeadImportCsv(
    'business_name,country,city,industry,website,email,phone,notes\n"Apex Labs, Inc.",Australia,Sydney,Startups,https://apex.example.com,hi@apex.example.com,+61290001111,LinkedIn',
    { country: "United States", industry: "Startups" }
  );
  assert.equal(rows.length, 1);
  assert.equal(rows[0].businessName, "Apex Labs, Inc.");
  assert.equal(rows[0].companyStage, "Startup");
});

test("Outreach generator produces all 7 formats and email sender never fakes unconfigured sends", async () => {
  const db = await getDb();
  const now = new Date().toISOString();

  await db.execute(
    `INSERT INTO leads (
      id, business_name, normalized_key, industry, category, country, city,
      website_status, source_provider, score, score_tier, created_at, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      "lead_test_1",
      "Harbor Dental Clinic",
      "harbor-dental-clinic__sydney__australia",
      "Healthcare, Clinics & Wellness",
      "clinic",
      "Australia",
      "Sydney",
      "no_website",
      "manual",
      74,
      "Medium Potential",
      now,
      now,
    ]
  );

  const lead = await db.queryOne("SELECT * FROM leads WHERE id = $1", ["lead_test_1"]);
  assert.ok(lead);

  const formats = [
    "cold_email",
    "linkedin_connect",
    "linkedin_intro",
    "follow_up",
    "proposal_intro",
    "redesign_proposal",
    "mobile_app_proposal",
  ] as const;

  for (const fmt of formats) {
    const draft = await generateOutreachDraft(db, lead as never, fmt, null);
    assert.ok(draft.subject.includes("Harbor Dental Clinic"));
    assert.ok(draft.body.length > 20);
    if (fmt === "linkedin_connect") {
      assert.ok(draft.body.length <= 300);
    }
  }

  const sendAttempt = await sendTransactionalEmail(db, {
    to: "test@example.com",
    subject: "Test",
    text: "Hello",
  });
  assert.equal(sendAttempt.sent, false);
  assert.equal(sendAttempt.provider, "none");
});

test("API integration registry documents free-tier, Bing retirement, LinkedIn policy, and excluded APIs", () => {
  const list = getApiIntegrationsMetadata();
  const geo = list.find((i) => i.id === "geoapify");
  const bing = list.find((i) => i.id === "bing_retired");
  const li = list.find((i) => i.id === "linkedin_compliant");
  const yelp = list.find((i) => i.id === "yelp_research");

  assert.ok(geo && !geo.requiresCreditCard);
  assert.equal(bing?.category, "research_only");
  assert.equal(li?.category, "linkedin");
  assert.equal(yelp?.category, "research_only");
});

test.after(() => {
  if (fs.existsSync(testDbPath)) {
    try {
      fs.unlinkSync(testDbPath);
    } catch {
      // ignore Windows teardown lock
    }
  }
});
