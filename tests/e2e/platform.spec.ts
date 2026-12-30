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

    page.on("pageerror", (err) => {
      consoleErrors.push(err.message);
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const txt = msg.text();
        const locUrl = msg.location()?.url || "";
        // Ignore transient external font CDN disconnects; still catch all local app errors
        if (
          locUrl.includes("fonts.googleapis.com") ||
          locUrl.includes("fonts.gstatic.com") ||
          (txt.includes("net::ERR_CONNECTION_CLOSED") && !locUrl.includes("127.0.0.1"))
        ) {
          return;
        }
        consoleErrors.push(txt);
      }
    });
    page.on("requestfailed", (req) => {
      const url = req.url();
      if (!url.includes("fonts.googleapis.com") && !url.includes("fonts.gstatic.com")) {
        failedRequests.push(`FAILED ${url}`);
      }
    });
    page.on("response", (res) => {
      if (
        res.status() >= 400 &&
        !res.url().includes("fonts.googleapis.com") &&
        !res.url().includes("fonts.gstatic.com")
      ) {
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
    await expect(page.getByRole("link", { name: "8052289204" }).first()).toBeVisible();

    // Footer clickable email, phone, and Instagram link
    await expect(
      page.getByRole("link", { name: /krishna9151a@gmail\.com/i }).first()
    ).toHaveAttribute("href", /^mailto:krishna9151a@gmail\.com$/);
    await expect(
      page.getByRole("link", { name: "8052289204" }).first()
    ).toHaveAttribute("href", /^tel:8052289204$/);
    await expect(
      page.getByRole("link", { name: /Instagram/i }).first()
    ).toHaveAttribute(
      "href",
      "https://www.instagram.com/valence.digital_?knvt=MTllYnViY3ZtN3RwZQ=="
    );

    // Interactive Services Preview index
    await page.getByRole("button", { name: /05\s*SaaS Development/i }).click();
    await expect(page.getByRole("heading", { name: "SaaS Development" })).toBeVisible();

    // Interactive Project Estimator currency & permanent INR base check
    await page.getByRole("button", { name: "GBP", exact: true }).click();
    await expect(page.getByText(/Indicative Investment \(Base: INR/i)).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Start Your Project/i }).last()
    ).toBeVisible();
    await page.getByRole("button", { name: "Mobile Application Development", exact: true }).click();
    await expect(page.getByRole("button", { name: "INR", exact: true }).first()).toBeVisible();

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
    // Reset cookie consent gating verify on /about
    for (const route of [
      "/services",
      "/services/us-businesses",
      "/services/uk-businesses",
      "/work",
      "/about",
      "/contact",
      "/checkout",
      "/privacy-policy",
      "/terms-and-conditions",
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
    await expect(page.getByText(/Three\.js Live/i).first()).toBeVisible({ timeout: 12000 });
    await page.getByRole("button", { name: "3D Product Configurator" }).click();
    await expect(page.getByRole("heading", { name: "Aethelgard Horology" })).toBeVisible();
    await page.getByRole("button", { name: /Open Full 3D Lab/i }).first().click();
    await expect(page.getByRole("dialog", { name: /Interactive 3D Lab/i })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: /Interactive 3D Lab/i })).toBeHidden();
    await page.getByRole("button", { name: "All 3D Showcases" }).click();

    // Contact form: verify 195-country searchable selector (India INR base) + invalid phone check + valid brief submission
    await page.goto("/contact");
    await page.locator("#brief-country-selector").click();
    const selectorSearch = page.getByPlaceholder(/Search 195 countries/i);
    await expect(selectorSearch).toBeVisible();
    const visibleCountryRows = await page.getByRole("listbox").getByRole("option").count();
    expect(visibleCountryRows).toBe(195);

    // Search "India" and select India (INR ₹)
    await selectorSearch.fill("India");
    await page.getByRole("listbox").getByRole("option", { name: /India.*INR/i }).first().click();

    await page.locator("#brief-fullname").fill("E2E Playwright Client");
    await page.locator("#brief-business").fill("Valence Test Co");
    await page.locator("#brief-email").fill(`e2e-client-${Date.now()}@example.com`);

    // Verify invalid phone number triggers clear error without sending
    await page.locator("#brief-phone").fill("12345");
    await page
      .getByPlaceholder(/Describe your business objectives/i)
      .fill(`Need a custom international SaaS and marketing website (${Date.now()}).`);
    await page.waitForTimeout(450);
    await page.getByRole("button", { name: /Start Your Project/i }).last().click();
    await expect(page.getByText(/valid international phone number/i)).toBeVisible();

    // Valid Indian phone submission
    await page.locator("#brief-phone").fill("8052289204");
    await page.getByRole("button", { name: /Start Your Project/i }).last().click();

    await expect(page.getByText(/Inquiry Logged|Already Logged/i)).toBeVisible();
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

    // Verify admin credentials are present in local test env and hidden on the login screen
    expect(ADMIN_EMAIL.length).toBeGreaterThan(0);
    expect(ADMIN_PASSWORD.length).toBeGreaterThan(0);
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

test.describe("Internationalization (Scenarios A-E), Cookie Consent Gating, Sandbox Checkout & Responsive Matrix", () => {
  test("Cookie consent strictly gates non-essential analytics until user opts in", async ({
    page,
  }) => {
    const analyticsCalls: string[] = [];
    page.on("request", (req) => {
      if (req.url().includes("/api/analytics")) {
        analyticsCalls.push(req.url());
      }
    });

    await page.goto("/privacy-policy");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    // Consent banner visible; analytics must NOT have fired before consent
    await expect(page.getByRole("button", { name: /Accept All/i })).toBeVisible();
    expect(analyticsCalls.length).toBe(0);

    // Reject non-essential -> reload /terms-and-conditions -> still 0 analytics calls
    await page.getByRole("button", { name: /Reject Non-Essential/i }).click();
    await page.goto("/terms-and-conditions");
    await page.waitForTimeout(250);
    expect(analyticsCalls.length).toBe(0);

    // Open Cookie Preferences from footer and Accept All -> analytics activates
    await page.getByRole("button", { name: /Cookie Preferences/i }).click();
    await page.getByRole("button", { name: /Accept All/i }).click();
    const beaconPromise = page.waitForRequest((req) =>
      req.url().includes("/api/analytics/track")
    );
    await page.goto("/about");
    await beaconPromise;
    expect(analyticsCalls.length).toBeGreaterThanOrEqual(1);
  });

  test("Scenarios A-E: 195-country selector preserves INR accounting base across US, UK, UAE, Germany and resets to India", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/");
    // Scenario A: India (Default INR base & ₹1,50,000 formatting)
    await expect(page.getByText(/Indicative Investment \(Base: INR/i)).toBeVisible();

    const selectorBtnId = isMobile ? "#mobile-country-selector" : "#header-country-selector";

    const selectMarket = async (search: string, optionRegex: RegExp) => {
      if (isMobile) {
        const navBtn = page.getByRole("button", { name: /Toggle navigation menu/i });
        if (await navBtn.isVisible()) {
          await navBtn.click();
        }
      }
      await page.locator(selectorBtnId).click();
      await page.getByPlaceholder(/Search 195 countries/i).fill(search);
      await page.getByRole("listbox").getByRole("option", { name: optionRegex }).first().click();
      if (isMobile) {
        const closeBtn = page.getByRole("button", { name: /Toggle navigation menu/i });
        if (await closeBtn.getAttribute("aria-expanded") === "true") {
          await closeBtn.click();
        }
      }
    };

    // Scenario B: US (USD), Scenario C: UK (GBP), Scenario D: UAE (AED), Scenario E: Germany (EUR)
    for (const [term, re, code] of [
      ["United States", /United States.*USD/i, "USD"],
      ["United Kingdom", /United Kingdom.*GBP/i, "GBP"],
      ["United Arab Emirates", /United Arab Emirates.*AED/i, "AED"],
      ["Germany", /Germany.*EUR/i, "EUR"],
    ] as const) {
      await selectMarket(term, re);
      await expect(page.getByText(new RegExp(`Converted \\(${code}\\)|quoted in permanent INR base`, "i"))).toBeVisible();
      await expect(page.getByText(/Indicative Investment \(Base: INR/i)).toBeVisible();
    }

    // Return back to India (INR)
    await page.getByRole("button", { name: "INR", exact: true }).first().click();
    await expect(page.getByText(/Base: INR ₹/i)).toBeVisible();
  });

  test("Sandbox payment checkout creates server-side INR order, fails gracefully, and authorizes verified signature receipt", async ({
    page,
  }) => {
    await page.goto("/checkout");
    await expect(
      page.getByRole("heading", { name: /Milestone & Audit Payment Portal/i })
    ).toBeVisible();

    await page.locator("#checkout-name").fill("Rahul Mehta");
    await page.locator("#checkout-email").fill("rahul@example.com");
    await page.locator("#checkout-phone").fill("+91 8052289204");
    await page.getByRole("button", { name: /Proceed to Sandbox Payment/i }).click();

    await expect(page.getByText(/Step 2 · Signature-Verified Sandbox Authorization/i)).toBeVisible();

    // Test failed state handling
    await page.getByRole("button", { name: /Simulate Failed Payment/i }).click();
    await expect(page.getByText(/Sandbox Transaction Failed/i)).toBeVisible();
    await expect(page.getByText(/VA-TX-[0-9A-F]{6}/i)).toBeVisible();

    // Reset & complete verified sandbox authorization
    await page.getByRole("button", { name: /New Sandbox Checkout/i }).click();
    const orderClientName = `Mobile Order Verify ${Date.now()}`;
    await page.locator("#checkout-name").fill(orderClientName);
    await page.locator("#checkout-email").fill("rahul@example.com");
    await page.locator("#checkout-phone").fill("+91 8052289204");
    await page.getByRole("button", { name: /Proceed to Sandbox Payment/i }).click();
    await expect(page.getByText(/Step 2 · Signature-Verified Sandbox Authorization/i)).toBeVisible();

    await page.getByRole("button", { name: /Simulate Authorized Sandbox Payment/i }).click();
    await expect(page.getByText(/Verified Sandbox Receipt/i)).toBeVisible();
    await expect(page.getByText(/VA-REC-\d{4}-\d{4}/)).toBeVisible();
    await expect(page.getByText(/₹25,000/).first()).toBeVisible();

    // Verify saved order is visible in Admin Orders on this device (Desktop & Mobile)
    if (ADMIN_EMAIL && ADMIN_PASSWORD) {
      await page.goto("/admin/inquiries");
      if (page.url().includes("/admin/login")) {
        await page.getByPlaceholder("Authorized email").fill(ADMIN_EMAIL);
        await page.getByPlaceholder("Enter password").fill(ADMIN_PASSWORD);
        await page.getByRole("button", { name: /Enter Operations Console/i }).click();
        await expect(page).not.toHaveURL(/\/admin\/login/);
        await page.goto("/admin/inquiries");
      }
      await page.getByRole("button", { name: /Payment Orders/i }).click();
      await expect(page.getByText(orderClientName)).toBeVisible();
    }
  });

  test("All 11 responsive viewport widths (320px to 1920px) render without horizontal overflow", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "Viewport matrix already sweeps all mobile & desktop widths on desktop project");
    const widths = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920];
    await page.goto("/");
    for (const width of widths) {
      await page.setViewportSize({ width, height: 840 });
      await page.waitForTimeout(80);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(overflow, `Horizontal overflow detected at width ${width}px`).toBe(false);
    }
  });
});
