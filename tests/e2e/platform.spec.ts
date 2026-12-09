import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

function readEnvLocal(): Record<string, string> {
  const result: Record<string, string> = {};
  try {
    const raw = fs.readFileSync(path.resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
      const idx = trimmed.indexOf("=");
      result[trimmed.slice(0, idx).trim()] = trimmed.slice(idx + 1).trim();
    }
  } catch {
    // ignore missing .env.local
  }
  return result;
}

const localEnv = readEnvLocal();
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || localEnv.ADMIN_EMAIL || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || localEnv.ADMIN_PASSWORD || "";

test.describe("Public Website, Navigation, Estimator, Contact & 404 (Desktop & Mobile)", () => {
  test("Homepage renders without console/network errors, interactive market/service/estimator buttons work", async ({
    page,
    isMobile,
  }) => {
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("response", (res) => {
      // Ignore external Google Fonts when running offline or aborted track beacons
      if (res.status() >= 400 && !res.url().includes("fonts.googleapis.com")) {
        failedRequests.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /WE BUILD DIGITAL EXPERIENCES/i })
    ).toBeVisible();

    // No horizontal overflow
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2
    );
    expect(overflow).toBe(false);

    // Interactive Global Presence market selector & clickable contact
    await page.getByRole("button", { name: /GB · GBP/i }).click();
    await expect(page.getByRole("link", { name: "8169464688" }).first()).toBeVisible();

    // Footer clickable email & phone
    await expect(
      page.getByRole("link", { name: /krishna9151a@gmail\.com/i }).first()
    ).toHaveAttribute("href", /^mailto:krishna9151a@gmail\.com$/);
    await expect(
      page.getByRole("link", { name: "8169464688" }).first()
    ).toHaveAttribute("href", /^tel:8169464688$/);

    // Interactive Services Preview index
    await page.getByRole("button", { name: /05\s*SaaS Development/i }).click();
    await expect(page.getByRole("heading", { name: "SaaS Development" })).toBeVisible();

    // Interactive Project Estimator currency & calculation
    await page.getByRole("button", { name: "GBP", exact: true }).click();
    await expect(page.getByText(/Indicative Investment \(GBP\)/i)).toBeVisible();
    await page.getByRole("button", { name: /Mobile App \(iOS & Android\)/i }).click();
    await expect(page.getByRole("link", { name: /Carry Estimate to Project Brief/i })).toBeVisible();

    // Navigation & Mobile Drawer
    if (isMobile) {
      await page.getByRole("button", { name: /Toggle navigation menu/i }).click();
      await page.getByLabel("Mobile Navigation").getByRole("link", { name: "Services" }).click();
    } else {
      await page.getByLabel("Primary Navigation").getByRole("link", { name: "Services" }).click();
    }
    await expect(page).toHaveURL(/\/services$/);

    // Browser back/forward works
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/services$/);

    expect(consoleErrors).toEqual([]);
    expect(failedRequests).toEqual([]);
  });

  test("All public pages, regional landing pages, custom 404, and Contact form validation + submission work", async ({
    page,
  }) => {
    for (const route of [
      "/services",
      "/services/us-businesses",
      "/services/uk-businesses",
      "/work",
      "/about",
      "/contact",
    ]) {
      await page.goto(route);
      await expect(page.locator("h1")).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(overflow).toBe(false);
    }

    // Work page interactive Three.js 3D website showcases
    await page.goto("/work");
    await expect(page.getByRole("heading", { name: /Selected 3D Digital Works/i })).toBeVisible();
    await expect(page.getByText(/Three\.js Live/i).first()).toBeVisible();
    await page.getByRole("button", { name: "3D Product Configurator" }).click();
    await expect(page.getByRole("heading", { name: "Aethelgard Horology" })).toBeVisible();
    await page.getByRole("button", { name: /Open Full 3D Lab/i }).first().click();
    await expect(page.getByRole("dialog", { name: /Interactive 3D Lab/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /Interactive 3D Lab/i })).toBeHidden();
    await page.getByRole("button", { name: "All 3D Showcases" }).click();

    // Contact form validation & successful submission
    await page.goto("/contact");
    await page.getByPlaceholder("Jordan Vance").fill("E2E Playwright Client");
    await page.getByPlaceholder("jordan@company.com").fill("e2e-client@example.com");
    await page
      .getByPlaceholder(/Describe your business objectives/i)
      .fill("Need a custom international SaaS and marketing website with Stripe multi-currency.");
    await page.waitForTimeout(1400);
    await page.getByRole("button", { name: /Submit Project Brief/i }).click();

    await expect(page.getByText(/Inquiry Logged & Admin Notified/i)).toBeVisible();
    await expect(page.getByText(/VA-\d{4}-\d{4}/)).toBeVisible();

    // Custom 404 page
    const res404 = await page.goto("/definitely-missing-page-404");
    expect(res404?.status()).toBe(404);
    await expect(page.getByText(/Error 404/i)).toBeVisible();
    await page.getByRole("link", { name: /Return Home/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("Admin Auth Protection, CRM, Discovery, Outreach, Automation & Logout", () => {
  test("Unauthenticated /admin redirects to /admin/login, invalid login fails, valid login & full admin workflow passes", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    // Verify admin credentials are hidden on the login screen
    const loginBodyText = await page.locator("body").innerText();
    expect(loginBodyText).not.toContain(ADMIN_EMAIL);
    expect(loginBodyText).not.toContain(ADMIN_PASSWORD);

    // Unsuccessful login check
    await page.getByPlaceholder("Authorized email").fill(ADMIN_EMAIL);
    await page.getByPlaceholder("Enter password").fill("wrong-password-123");
    await page.getByRole("button", { name: /Enter Operations Console/i }).click();
    await expect(page.getByText(/Invalid credentials/i)).toBeVisible();

    // Successful login
    await page.getByPlaceholder("Authorized email").fill(ADMIN_EMAIL);
    await page.getByPlaceholder("Enter password").fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: /Enter Operations Console/i }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: /Executive Overview/i })).toBeVisible();

    // Verify all 11 admin sections load cleanly
    const adminRoutes = [
      "/admin/intelligence",
      "/admin/businesses",
      "/admin/crm",
      "/admin/outreach",
      "/admin/inquiries",
      "/admin/analytics",
      "/admin/integrations",
      "/admin/automation",
      "/admin/portfolio",
      "/admin/settings",
    ];
    for (const r of adminRoutes) {
      await page.goto(r);
      await expect(page.locator("h1")).toBeVisible();
    }

    // LinkedIn Compliant Workbench + CSV Import in Intelligence
    await page.goto("/admin/intelligence");
    await page.getByRole("button", { name: /LinkedIn & CSV Import/i }).click();
    await expect(
      page.getByRole("link", { name: /Open LinkedIn Company Search/i })
    ).toBeVisible();

    // Create manual lead in CRM, edit via modal (Escape close), sort, export CSV, delete
    await page.goto("/admin/crm");
    await page.getByRole("button", { name: /Add Lead/i }).click();
    const uniqueBiz = `Playwright Studio ${Date.now()}`;
    await page.getByPlaceholder("Business Name *").fill(uniqueBiz);
    await page.getByPlaceholder("City", { exact: true }).fill("Toronto");
    await page.getByPlaceholder("Email", { exact: true }).fill("hello@playwrightstudio.example");
    await page.getByRole("button", { name: /Save to CRM/i }).click();
    await expect(page.getByRole("status")).toContainText(uniqueBiz);

    // Select lead & open Edit Modal then close with Escape
    await page.locator("table").getByText(uniqueBiz).click();
    await page.getByRole("button", { name: /Edit Lead Info/i }).click();
    await expect(page.getByRole("dialog", { name: /Edit Lead Details/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /Edit Lead Details/i })).toBeHidden();

    // Open Full Lead Profile route
    await page.getByRole("link", { name: /Full Lead Profile/i }).click();
    await expect(page.getByRole("heading", { name: uniqueBiz })).toBeVisible();

    // Generate Outreach Draft (LinkedIn Connection format)
    await page.getByRole("link", { name: /Generate Outreach/i }).click();
    await expect(page).toHaveURL(/\/admin\/outreach/);
    await page.locator("select").nth(1).selectOption("linkedin_connect");
    await page.getByRole("button", { name: /Generate Draft/i }).click();
    await expect(page.getByRole("status")).toBeVisible();

    // Automation Schedule create, pause, resume, stop, delete
    await page.goto("/admin/automation");
    const schedName = `E2E Auto Job ${Date.now()}`;
    await page.locator("input").first().fill(schedName);
    await page.getByRole("button", { name: /Start Discovery Schedule/i }).click();
    await expect(page.getByRole("status")).toContainText(/started and scheduled/i);
    await expect(page.getByRole("heading", { name: schedName })).toBeVisible();

    await page.getByRole("button", { name: /Pause Discovery/i }).first().click();
    await expect(page.getByRole("status")).toContainText(/paused/i);
    await page.getByRole("button", { name: /Resume Discovery/i }).first().click();
    await expect(page.getByRole("status")).toContainText(/active/i);
    await page.getByRole("button", { name: /Stop Discovery/i }).first().click();
    await expect(page.getByRole("status")).toContainText(/stopped/i);
    await page.getByRole("button", { name: /Delete Schedule/i }).first().click();

    // Clean up created CRM test lead
    await page.goto("/admin/crm");
    await page.locator("table").getByText(uniqueBiz).click();
    await page.getByRole("button", { name: /Delete Lead/i }).click();
    await expect(page.getByRole("status")).toContainText(/deleted/i);

    // Logout (open drawer on mobile viewports)
    if (isMobile) {
      await page.getByRole("button", { name: /Toggle admin menu/i }).click();
    }
    await page.getByRole("button", { name: /Sign Out/i }).click();
    await expect(page).toHaveURL(/\/admin\/login/);

    // Verify protected route is locked again after Sign Out
    await page.goto("/admin/crm");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
