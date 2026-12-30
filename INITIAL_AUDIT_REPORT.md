# Valence Atelier — Initial Phase 1 Production Readiness Audit Report

**Audit Timestamp:** December 30, 2026  
**Scope:** Pre-implementation baseline inspection prior to Production Launch upgrades (Phases 1–24).

---

## 1. Baseline Architecture & Build Health
- **Framework:** Next.js `15.5.29` (`next ^15.3.0`), React `19.0.0`, TypeScript `5.8.2`, Tailwind CSS `3.4.17`.
- **Previously Passing Baseline Checks:** `tsc --noEmit` (0 errors), unit tests (`10/10`), `next build` (55 routes), Playwright E2E (`6/6` on Desktop & Mobile Chrome).
- **Linter Finding (`npm run lint`):** Fails interactively because no ESLint config file (`.eslintrc.json` or `eslint.config.mjs`) exists in the project root.
- **Installed Browsers Discovered:** Playwright Chromium (`chromium-1255`), Firefox (`firefox-1572`), WebKit (`webkit-2388`), plus host `chrome.exe` and `msedge.exe`.

## 2. Critical & High-Priority Production Gaps Identified
1. **Default Currency & Country Internationalisation (Phase 23 Gap):**
   - Current codebase defaults to `USD` (`United States`) across [markets.ts](file:///c:/Users/krish/Downloads/OneDrive/Desktop/Client%20Finder/src/lib/constants/markets.ts), [ProjectEstimator.tsx](file:///c:/Users/krish/Downloads/OneDrive/Desktop/Client%20Finder/src/components/public/ProjectEstimator.tsx), [contact/page.tsx](file:///c:/Users/krish/Downloads/OneDrive/Desktop/Client%20Finder/src/app/(public)/contact/page.tsx), and [seed.ts](file:///c:/Users/krish/Downloads/OneDrive/Desktop/Client%20Finder/src/lib/db/seed.ts), rather than the required **permanent base business currency `INR` (`₹`, `en-IN`)**.
   - [world-data.ts](file:///c:/Users/krish/Downloads/OneDrive/Desktop/Client%20Finder/src/lib/constants/world-data.ts) contains 257 regional codes (including non-sovereign territories) rather than the exact **195 sovereign states** (193 UN member states + Holy See + State of Palestine), and lacks `alpha3`, flag, currency name, currency symbol, decimal precision, and international calling codes (`+91`, `+1`, `+44`, etc.).
   - No live exchange-rate fetching/caching service (`INR` -> international display currency), no browser-locale country suggestion priority, no `libphonenumber-js` phone validation, and no searchable Country/Currency selector component.
2. **Payment System Missing (Phase 6 Gap):**
   - No payment gateway integration (Razorpay / Stripe sandbox), `/checkout` interface, server-side INR order pricing engine, HMAC signature verification, webhook verification handler, duplicate transaction prevention, or payment receipt storage exists yet.
3. **Legal Compliance & Consent Missing (Phases 13 & 14 Gaps):**
   - No `/privacy-policy` or `/terms-and-conditions` routes exist, nor footer links to them.
   - No Cookie Consent banner (`Accept All`, `Reject Non-Essential`, `Customise Preferences` for Essential / Analytics / Marketing) exists, and [PageTracker.tsx](file:///c:/Users/krish/Downloads/OneDrive/Desktop/Client%20Finder/src/components/public/PageTracker.tsx) fires tracking beacons immediately without waiting for analytics consent.
4. **Google Analytics 4 & Social/Icon Assets Missing (Phases 11 & 15 Gaps):**
   - No GA4 integration or funnel event instrumentation (`generate_lead`, `contact_form_submit`, `click_cta`, `book_consultation`, `begin_checkout`, `purchase`).
   - No `1200×630` Open Graph social preview image, Twitter card image, or Apple touch / PNG / ICO favicon suite beyond `src/app/icon.svg`.
5. **Security Headers, CSRF & Contact Robustness (Phases 5, 7, 8 Gaps):**
   - [next.config.ts](file:///c:/Users/krish/Downloads/OneDrive/Desktop/Client%20Finder/next.config.ts) has no HTTP security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
   - [api/inquiries/route.ts](file:///c:/Users/krish/Downloads/OneDrive/Desktop/Client%20Finder/src/app/api/inquiries/route.ts) does not validate international phone numbers via `libphonenumber-js` or block short-window duplicate submissions (`idempotency`/dedupe).
6. **Dependency Audit (`npm audit`, Phase 7C):**
   - 12 reported advisories (0 critical, 10 high in transitive `cheerio` HTML parser packages & `zod < 4`, 2 moderate in `next 15.x` / `postcss`). Requires compatible audit mitigation without breaking Next.js 15 / Zod 3 contracts.
7. **Automated Backup & Restore Testing (Phase 16 Gap):**
   - Only manual JSON download exists in `/api/admin/settings`; lacks scheduled/on-demand encrypted/protected local backup persistence inside gitignored `./data/backups/` with retention cleanup and automated restore verification.
8. **CTA Consistency & Multi-Viewport / Multi-Browser Matrix (Phases 2, 3, 4, 18):**
   - Public CTAs vary between `"Brief Us"` and `"Start Project"` without a unified prominent `"Start Your Project"` + `"Book a Free Consultation"` conversion pair across pages and mobile drawer.
   - Automated Playwright suite currently runs only 2 viewports (`1440×900`, `390×844`) on Chrome and has not yet verified Firefox, WebKit, Edge, tablets (`768px`, `1024px`), or small phones (`320px`, `360px`, `375px`, `414px`, `430px`) or Lighthouse Core Web Vitals metrics.

---

**Next Action:** Proceed systematically through Phases 2–24: install `libphonenumber-js` and `eslint-config-next`, implement the validated 195-country `INR`-first i18n/FX architecture, searchable country selector, internationalized Contact + Consultation booking, Payment Sandbox (`/checkout` + Razorpay/Stripe signature-verified routes), Legal pages (`/privacy-policy`, `/terms-and-conditions`), Cookie Consent gating GA4 & telemetry, OG `1200×630` + Icons, Security headers, Backups & Restore test, ESLint/Lighthouse audits, and full cross-browser/multi-viewport verification.
