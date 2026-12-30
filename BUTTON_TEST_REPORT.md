# Interactive Elements & Button Test Report

**Verified By:** Playwright Cross-Browser E2E Suite (`tests/e2e/platform.spec.ts`) across **Desktop Chrome (`1440×900`)**, **Desktop Edge (`1440×900`)**, and **Mobile Chrome (`390×844` Pixel 7)** against clean production build (`next start`).  
**Run Summary:** **20 / 20 executed E2E specs PASSED** (`1` viewport matrix test intentionally run once on Desktop sweeping all 11 widths `320px–1920px`), `0` failed, `0` console errors, `0` failed app asset requests. All **14 / 14 unit & integration tests** passed (`npm test`).

| Element | Page | Expected Action | Actual Result | Status |
| --- | --- | --- | --- | --- |
| Logo (`VA Valence Atelier`) | Header / Footer / 404 | Navigate to `/` | Navigates cleanly to Homepage (`/`) | PASS |
| Desktop Nav (`Services`, `Work`, `About`, `Checkout`, `Platform`, `Start Your Project`) | Global Header | Navigate to destination routes | Routes open cleanly; browser back/forward works | PASS |
| Header & Mobile Compact `CountrySelector` (`#header-country-selector`, `#mobile-country-selector`) | Global Header | Search 195 countries, switch currency preview, preserve INR base | Verified across India (`INR`), US (`USD`), UK (`GBP`), UAE (`AED`), Germany (`EUR`) | PASS |
| Mobile Nav Toggle (`Toggle navigation menu`) | Global Header (Mobile `390×844`) | Open/close mobile drawer & navigate | Drawer toggles cleanly, shows CountrySelector & CTAs, navigates and closes | PASS |
| Contact Email (`krishna9151a@gmail.com`) | Footer / Contact / 404 | Clickable `mailto:` link | Renders `href="mailto:krishna9151a@gmail.com"` | PASS |
| Contact Phone (`8052289204`) | Home Market Desk / Footer / Contact / 404 | Clickable `tel:` link | Renders `href="tel:8052289204"` across all public desks & footer | PASS |
| Instagram Profile Link (`Instagram (@valence.digital_)`) | Footer / Contact / 404 | External link to `@valence.digital_` profile | Renders `href="https://www.instagram.com/valence.digital_?knvt=MTllYnViY3ZtN3RwZQ=="` | PASS |
| Global Market Selector (`GB · GBP`, etc.) | Homepage (`/`) | Switch active timezone, city desk & click-to-call | Updates market desk, live clock & `8052289204` tel link dynamically | PASS |
| Services Index Button (`05 SaaS Development`) | Homepage (`/`) | Update active service preview panel | Updates heading & deliverables panel to SaaS Development | PASS |
| Estimator Currency (`GBP`, `INR` reset) & Category (`Mobile Application Development`) | Homepage (`/`) | Recalculate scope while showing permanent INR base | Displays `Indicative Investment (Base: INR ₹)` + converted equivalent + `INR` reset button | PASS |
| 3D Work Filter Buttons (`3D Product Configurator`, `All 3D Showcases`) | Work (`/work`) | Filter Three.js 3D website examples | Filters live Three.js showcases cleanly | PASS |
| Open Full 3D Lab & `Escape` Close (`Open Full 3D Lab`) | Work (`/work`) | Launch & dismiss interactive Three.js modal | Dialog opens with live 3D canvas and closes on `Escape` | PASS |
| Regional & Custom Service Links (`/services/us-businesses`, `/services/uk-businesses`) | Services (`/services`) | Load dedicated market landing pages | Routes return HTTP `200` with INR base + converted pricing | PASS |
| `/contact` 195-Country Dropdown (`#brief-country-selector`) | Contact (`/contact`) | Render exact 195 sovereign states & live search | Verified exact `195` option rows inside listbox; searches `"India"` (`INR`) cleanly | PASS |
| `Start Your Project` Submit (Invalid Phone vs Valid `8052289204`) | Contact (`/contact`) | Reject bad phone with clear error; accept valid phone & save DB brief | Shows `"valid international phone number"` error for `12345`; logs `VA-YYYY-XXXX` for valid input | PASS |
| Cookie Consent Banner (`Accept All`, `Reject Non-Essential`, Footer `Cookie Preferences`) | Public Pages & Legal Routes | Gate `/api/analytics/track` telemetry until opted in | `0` analytics calls before opt-in or after Reject; beacon fires after `Accept All` | PASS |
| Legal Compliance Links (`/privacy-policy`, `/terms-and-conditions`) | Footer | Load legal pages cleanly with HTTP `200` | Both render `<h1>`, review notices, zero horizontal overflow | PASS |
| Sandbox Payment Flow (`Proceed to Sandbox Payment` -> `Simulate Failed Payment` -> `New Sandbox Checkout` -> `Simulate Authorized Sandbox Payment`) | Checkout (`/checkout`) | Create server-side INR order, handle failed card (`VA-TX-*`), verify HMAC signature (`VA-REC-*`) | Enforces INR accounting base (`₹25,000`), records failed tx & verified paid receipt | PASS |
| Admin Orders Persistence Check (`Payment Orders` tab) | Admin (`/admin/inquiries`, Desktop & Mobile) | View saved checkout orders & customer details on mobile & desktop | Displays saved `Mobile Order Verify ...` order cleanly inside Mobile Chrome (`390×844`) | PASS |
| Missing Route `Return Home` CTA | Custom 404 (`/definitely-missing-page-404`) | Return HTTP `404` and navigate home | Returns HTTP `404`, renders `Error 404`, returns to `/` | PASS |
| Protected Route Guard (`/admin`, `/admin/crm`) | Admin Middleware | Redirect unauthenticated requests to `/admin/login` | Redirects cleanly without exposing credentials | PASS |
| `Enter Operations Console` (Invalid vs Valid Credentials) | Admin Login (`/admin/login`) | Reject invalid password (`401`); accept valid auth & load `/admin` | Shows `Invalid credentials.` on bad input; authenticates valid login cleanly | PASS |
| Admin Sidebar & Mobile Drawer Links (All 11 sections) | Admin Shell | Load all admin console sections cleanly without cookie banner obstruction | All 11 admin sections render headings cleanly on Desktop Chrome, Edge, and Mobile Chrome | PASS |
| `LinkedIn & CSV Import` Tab & Search Builder Link | Intelligence (`/admin/intelligence`) | Open compliant LinkedIn URL generator | Displays `Open LinkedIn Company Search` link & CSV importer | PASS |
| CRM Lifecycle (`Add Lead` -> `Edit Lead Info` modal + `Escape` -> `Full Lead Profile` -> `Generate Outreach` -> `Delete Lead`) | CRM & Outreach | Full database CRUD + draft generation | Creates, edits, profiles, drafts (`linkedin_connect`), and deletes cleanly | PASS |
| Automation Lifecycle (`Start Discovery Schedule` -> `Pause` -> `Resume` -> `Stop` -> `Delete Schedule`) | Automation (`/admin/automation`) | Manage automated discovery schedule lifecycle | All state transitions persist cleanly | PASS |
| `Sign Out` (Desktop & Mobile Drawer) | Admin Shell | Clear session and re-lock admin routes | Redirects to `/admin/login` and blocks subsequent `/admin/crm` access | PASS |
