# Interactive Elements & Button Test Report

**Verified By:** Playwright E2E Suite (`tests/e2e/platform.spec.ts`) across Desktop Chrome (`1440×900`) and Mobile Chrome (`390×844`) against clean production build (`next start`).  
**Run Summary:** 6 / 6 test suites passed, 0 failed, 0 skipped, 0 console errors, 0 failed asset requests.

| Element | Page | Expected Action | Actual Result | Status |
| --- | --- | --- | --- | --- |
| Logo (`VA Valence Atelier`) | Header / Footer / 404 | Navigate to `/` | Navigates cleanly to Homepage (`/`) | PASS |
| Desktop Nav (`Services`, `Work`, `About`, `Start Project`, `Platform`, `Brief Us`) | Global Header | Navigate to destination routes | Routes open cleanly; back/forward works | PASS |
| Mobile Nav Toggle (`Toggle navigation menu`) | Global Header (Mobile) | Open/close mobile drawer & navigate | Drawer toggles, navigates to `/services`, auto-closes | PASS |
| Contact Email (`krishna9151a@gmail.com`) | Footer / Contact / 404 | Clickable `mailto:` link | Renders `href="mailto:krishna9151a@gmail.com"` | PASS |
| Contact Phone (`8169464688`) | Home Market Desk / Footer / Contact / 404 | Clickable `tel:` link | Renders `href="tel:8169464688"` | PASS |
| Global Market Selector (`GB · GBP`, etc.) | Homepage (`/`) | Switch active currency, timezone & desk | Updates market card & live clock dynamically | PASS |
| Services Index Button (`05 SaaS Development`) | Homepage (`/`) | Update active service preview panel | Updates heading & deliverables panel to SaaS Development | PASS |
| Estimator Currency (`GBP`) & Scope (`Mobile App`) | Homepage (`/`) | Recalculate estimate in selected currency | Displays GBP estimate & updates Carry Estimate link | PASS |
| 3D Work Filter Buttons (`3D Product Configurator`, `All 3D Showcases`) | Work (`/work`) | Filter Three.js 3D website examples | Filters live showcases accurately to matching archetype | PASS |
| Open Full 3D Lab & Escape Close (`Open Full 3D Lab`) | Work (`/work`) | Launch & dismiss interactive Three.js modal | Dialog opens with live 3D canvas and closes on `Escape` | PASS |
| Regional & Custom Service Links (`/services/us-businesses`, `/services/uk-businesses`) | Services (`/services`) | Load dedicated market landing pages | Routes return HTTP 200 with zero horizontal overflow | PASS |
| `Submit Project Brief` Button | Contact (`/contact`) | Validate fields, save inquiry, generate code | Logs inquiry and displays `VA-YYYY-XXXX` confirmation | PASS |
| Missing Route `Return Home` CTA | Custom 404 (`/definitely-missing-page-404`) | Return HTTP 404 and navigate home | Returns HTTP 404, displays Error 404 UI, returns to `/` | PASS |
| Protected Route Guard (`/admin`, `/admin/crm`) | Admin Middleware | Redirect unauthenticated requests to login | Redirects to `/admin/login` without exposing credentials | PASS |
| `Enter Operations Console` (Invalid Password) | Admin Login (`/admin/login`) | Reject invalid credentials with error message | Returns 401 and displays `Invalid credentials.` alert | PASS |
| `Enter Operations Console` (Valid Credentials) | Admin Login (`/admin/login`) | Authenticate and enter `/admin` overview | Sets session cookie and navigates to `/admin` | PASS |
| Admin Sidebar & Mobile Drawer Links (All 11 sections) | Admin Shell | Load all admin console sections cleanly | All 11 admin sections render headings without errors | PASS |
| `LinkedIn & CSV Import` Tab & Search Builder Link | Intelligence (`/admin/intelligence`) | Open compliant LinkedIn URL generator | Displays `Open LinkedIn Company Search` link & CSV importer | PASS |
| `Add Lead` -> `Save to CRM` | CRM (`/admin/crm`) | Create manual lead & show feedback | Creates lead and announces confirmation status banner | PASS |
| `Edit Lead Info` Modal & `Escape` Close | CRM (`/admin/crm`) | Open edit dialog and dismiss on Escape | Opens `Edit Lead Details` dialog and closes on `Escape` | PASS |
| `Full Lead Profile` Link | CRM (`/admin/crm`) -> `/admin/crm/[id]` | Open dedicated profile view for lead | Loads `/admin/crm/[id]` with full lead business heading | PASS |
| `Generate Outreach` -> `Generate Draft` (`linkedin_connect`) | Outreach (`/admin/outreach`) | Generate tailored outreach draft | Generates draft and displays status confirmation | PASS |
| `Start Discovery Schedule` / `Pause` / `Resume` / `Stop` / `Delete` | Automation (`/admin/automation`) | Manage automated discovery schedule lifecycle | Creates, pauses, resumes, stops, and deletes schedule cleanly | PASS |
| `Delete Lead` | CRM (`/admin/crm`) | Remove lead from CRM pipeline | Deletes test lead cleanly with confirmation banner | PASS |
| `Sign Out` (Desktop & Mobile Drawer) | Admin Shell | Clear session and re-lock admin routes | Redirects to `/admin/login` and blocks subsequent `/admin/crm` | PASS |
