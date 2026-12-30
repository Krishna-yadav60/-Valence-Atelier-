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
import { COUNTRIES_195, SOVEREIGN_CURRENCIES, findCountryByAlpha2 } from "../src/lib/constants/countries-195";
import {
  DEFAULT_COUNTRY,
  DEFAULT_CURRENCY,
  DEFAULT_CURRENCY_SYMBOL,
  DEFAULT_LOCALE,
  formatInr,
} from "../src/lib/constants/currency-config";
import { WORLD_COUNTRIES, WORLD_CURRENCIES } from "../src/lib/constants/world-data";
import { createDatabaseBackup, restoreDatabaseBackup } from "../src/lib/db/backup";
import { createPaymentOrder, verifyAndRecordPayment } from "../src/lib/engines/payments";
import { getApiIntegrationsMetadata } from "../src/lib/integrations/registry";
import { isSameOriginRequest } from "../src/lib/security/csrf";
import { normalizeAndValidatePublicUrl } from "../src/lib/security/url-guard";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";
import type { NextRequest } from "next/server";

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

test("World dataset and 195-country UN registry pass complete programmatic validation", () => {
  assert.ok(WORLD_COUNTRIES.length >= 240);
  assert.ok(WORLD_CURRENCIES.length >= 150);

  // Permanent INR base defaults
  assert.equal(DEFAULT_COUNTRY, "IN");
  assert.equal(DEFAULT_CURRENCY, "INR");
  assert.equal(DEFAULT_CURRENCY_SYMBOL, "₹");
  assert.equal(DEFAULT_LOCALE, "en-IN");
  assert.equal(formatInr(150000), "₹1,50,000");

  // Exact 195 sovereign states (193 UN members + Holy See VA + State of Palestine PS)
  assert.equal(COUNTRIES_195.length, 195);
  assert.ok(SOVEREIGN_CURRENCIES.length >= 140);

  const seenAlpha2 = new Set<string>();
  const seenAlpha3 = new Set<string>();
  const seenNames = new Set<string>();

  for (const country of COUNTRIES_195) {
    assert.ok(country.name.length >= 2, `Invalid name for ${country.alpha2}`);
    assert.equal(country.alpha2.length, 2, `Invalid alpha2 for ${country.name}`);
    assert.equal(country.alpha3.length, 3, `Invalid alpha3 for ${country.name}`);
    assert.ok(!seenAlpha2.has(country.alpha2), `Duplicate alpha2: ${country.alpha2}`);
    assert.ok(!seenAlpha3.has(country.alpha3), `Duplicate alpha3: ${country.alpha3}`);
    assert.ok(!seenNames.has(country.name), `Duplicate name: ${country.name}`);
    seenAlpha2.add(country.alpha2);
    seenAlpha3.add(country.alpha3);
    seenNames.add(country.name);

    assert.ok(country.flag.length >= 2, `Missing flag on ${country.alpha2}`);
    assert.match(country.currencyCode, /^[A-Z]{3}$/, `Invalid currency code on ${country.alpha2}`);
    assert.ok(country.currencyName.length >= 2, `Missing currency name on ${country.alpha2}`);
    assert.ok(country.currencySymbol.length >= 1, `Missing symbol on ${country.alpha2}`);
    assert.ok([0, 2, 3].includes(country.currencyDecimals), `Unexpected decimals on ${country.alpha2}`);
    assert.match(country.callingCode, /^\+\d{1,5}$/, `Invalid calling code on ${country.alpha2}`);
  }

  // Verify Holy See & State of Palestine + representative multi-continent spot checks
  assert.equal(findCountryByAlpha2("VA")?.currencyCode, "EUR");
  assert.ok(findCountryByAlpha2("PS"));
  assert.equal(findCountryByAlpha2("IN")?.currencyCode, "INR");
  assert.equal(findCountryByAlpha2("US")?.currencyCode, "USD");
  assert.equal(findCountryByAlpha2("GB")?.currencyCode, "GBP");
  assert.equal(findCountryByAlpha2("AE")?.currencyCode, "AED");
  assert.equal(findCountryByAlpha2("DE")?.currencyCode, "EUR");
  assert.equal(findCountryByAlpha2("JP")?.currencyDecimals, 0);
  assert.equal(findCountryByAlpha2("CH")?.currencyCode, "CHF");
  assert.equal(findCountryByAlpha2("SG")?.currencyCode, "SGD");
  // Shared & dual currency sovereignty cases
  assert.equal(findCountryByAlpha2("EC")?.currencyCode, "USD");
  assert.ok(findCountryByAlpha2("PA")?.secondaryCurrencies?.includes("USD"));
});

test("International phone validation verifies India, US, UK, UAE, Germany and rejects malformed numbers", () => {
  const validCases: Array<[string, CountryCode]> = [
    ["+91 8052289204", "IN"],
    ["+1 415 555 2671", "US"],
    ["+44 20 7946 0958", "GB"],
    ["+971 50 123 4567", "AE"],
    ["+49 30 123456", "DE"],
  ];
  for (const [phone, country] of validCases) {
    const parsed = parsePhoneNumberFromString(phone, country);
    assert.ok(parsed?.isValid(), `Expected ${phone} to validate for ${country}`);
  }

  const invalid = parsePhoneNumberFromString("+91 123", "IN");
  assert.equal(Boolean(invalid?.isValid()), false);
});

test("Payment sandbox enforces server-side INR pricing, signature verification, fail handling, and duplicate guard", async () => {
  const db = await getDb();
  const idemKey = `test_idem_${Date.now()}`;

  const created = await createPaymentOrder(db, {
    packageId: "pkg-audit-speed",
    customerName: "Ananya Sharma",
    customerEmail: "ananya@example.com",
    customerPhone: "+918052289204",
    countryAlpha2: "IN",
    requestedCurrency: "INR",
    gateway: "razorpay",
    idempotencyKey: idemKey,
  });

  assert.equal(created.baseAmountInr, 25000);
  assert.equal(created.transactionCurrency, "INR");
  assert.equal(created.transactionAmount, 25000);
  assert.equal(created.gatewayMode, "sandbox_simulation");
  assert.ok(created.sandboxTestToken);

  // Idempotent duplicate order creation returns the same order
  const duplicateCreate = await createPaymentOrder(db, {
    packageId: "pkg-audit-speed",
    customerName: "Ananya Sharma",
    customerEmail: "ananya@example.com",
    customerPhone: "+918052289204",
    countryAlpha2: "IN",
    requestedCurrency: "INR",
    gateway: "razorpay",
    idempotencyKey: idemKey,
  });
  assert.equal(duplicateCreate.orderId, created.orderId);
  assert.equal(duplicateCreate.reusedExisting, true);

  // Tampered HMAC signature MUST be rejected with 403
  const tampered = await verifyAndRecordPayment(db, {
    orderId: created.orderId,
    outcome: "authorize",
    gatewayPaymentId: `sim_pay_${created.orderCode}`,
    signature: "0".repeat(64),
  });
  assert.equal(tampered.ok, false);
  assert.equal(tampered.statusCode, 403);

  // Valid signature marks order paid and emits receipt
  const paid = await verifyAndRecordPayment(db, {
    orderId: created.orderId,
    outcome: "authorize",
    gatewayPaymentId: `sim_pay_${created.orderCode}`,
    signature: created.sandboxTestToken,
  });
  assert.equal(paid.ok, true);
  assert.equal(paid.status, "paid");
  assert.match(paid.receiptCode || "", /^VA-REC-\d{4}-\d{4}$/);

  // Re-submitting verify after paid must be blocked as duplicate prevented
  const dupPay = await verifyAndRecordPayment(db, {
    orderId: created.orderId,
    outcome: "authorize",
    gatewayPaymentId: `sim_pay_${created.orderCode}`,
    signature: created.sandboxTestToken,
  });
  assert.equal(dupPay.duplicatePrevented, true);
});

test("Private database backup creation and restore test recovers deleted records cleanly", async () => {
  const db = await getDb();
  const backupDir = path.resolve(process.cwd(), "data", "test-backups");
  fs.rmSync(backupDir, { recursive: true, force: true });

  const now = new Date().toISOString();
  await db.execute(
    `INSERT INTO inquiries (id, inquiry_code, full_name, business_name, email, country, phone, project_type, requirements, budget_range, currency, timeline, additional_info, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
    [
      "inq_backup_test",
      "VA-2026-9999",
      "Backup Recovery Test",
      "Recovery Labs",
      "recovery@example.com",
      "India",
      "+918052289204",
      "Website Development",
      "Backup test requirement description",
      "₹1.2L–₹3.5L",
      "INR",
      "4–8 weeks",
      "",
      now,
      now,
    ]
  );

  const backup = await createDatabaseBackup(db, { backupDir, maxRetained: 3 });
  assert.ok(fs.existsSync(backup.filePath));
  assert.ok((backup.counts.inquiries || 0) >= 1);

  await db.execute("DELETE FROM inquiries WHERE id = $1", ["inq_backup_test"]);
  const afterDelete = await db.queryOne("SELECT id FROM inquiries WHERE id = $1", [
    "inq_backup_test",
  ]);
  assert.equal(afterDelete, null);

  await restoreDatabaseBackup(db, backup.filePath);
  const afterRestore = await db.queryOne<{ full_name: string }>(
    "SELECT full_name FROM inquiries WHERE id = $1",
    ["inq_backup_test"]
  );
  assert.equal(afterRestore?.full_name, "Backup Recovery Test");

  fs.rmSync(backupDir, { recursive: true, force: true });
});

test("CSRF origin checker permits same-origin requests and blocks mismatched external origins", () => {
  const mkReq = (origin: string | null, host: string): NextRequest =>
    ({
      headers: new Headers(origin ? { origin, host } : { host }),
    }) as unknown as NextRequest;

  assert.equal(isSameOriginRequest(mkReq("https://valenceatelier.com", "valenceatelier.com")), true);
  assert.equal(isSameOriginRequest(mkReq("http://127.0.0.1:3105", "127.0.0.1:3105")), true);
  assert.equal(isSameOriginRequest(mkReq("https://evil.example", "valenceatelier.com")), false);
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
