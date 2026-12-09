# Valence Atelier — Global Digital Agency & Automated Client Acquisition Platform

> **"Your vision. Our creativity. Technology built around your business."**

A full-stack Next.js (TypeScript) platform combining an editorial 3D creative agency storefront (`Three.js` + `GSAP ScrollTrigger` + `Lenis`) with an operational **Global Lead Intelligence** engine, Website Analysis Engine, CRM pipeline, human-approved Outreach Manager, Project Inquiry intake, and automated recurring discovery scheduler.

---

## 1. Architecture & Project Structure

```text
├── .env.example                    # Environment variable specification
├── next.config.ts                  # Server externals & image configuration
├── tailwind.config.ts              # Charcoal (#090907), Earth (#6C5636), Sage (#899D73), Cream (#E9E5DC)
├── src/
│   ├── middleware.ts               # Protects /admin/* and /api/admin/* via JWT cookie
│   ├── lib/
│   │   ├── types.ts                # Shared domain models
│   │   ├── auth/session.ts         # Edge/Node JWT signing & verification (jose)
│   │   ├── constants/
│   │   │   ├── markets.ts          # 10 international markets, FX rates, timezones, industry mappings
│   │   │   └── services.ts         # 9 bespoke service specs & regional SEO landing pages
│   │   ├── db/
│   │   │   ├── client.ts           # Dual-mode DB client (built-in SQLite + optional PostgreSQL)
│   │   │   ├── schema.ts           # DDL for 13 relational tables
│   │   │   └── seed.ts             # Idempotent admin, settings & clearly labeled Demo Concepts
│   │   ├── engines/
│   │   │   ├── discovery.ts        # Pluggable multi-provider business discovery adapter
│   │   │   ├── website-analyzer.ts # SSRF-safe HTML/SSL/SEO/broken-link inspector + PageSpeed v5
│   │   │   ├── lead-scorer.ts      # 0-100 scoring (Gemini AI + deterministic rule-based fallback)
│   │   │   ├── outreach.ts         # Multi-channel draft synthesis + Resend/Brevo transport
│   │   │   └── scheduler.ts        # Recurring discovery job runner + high-potential alerts
│   │   ├── integrations/registry.ts# Live API capability, quota & commercial-policy metadata
│   │   └── security/
│   │       ├── rate-limit.ts       # Sliding-window endpoint protection
│   │       └── url-guard.ts        # SSRF protection against private/loopback IPs
│   ├── components/
│   │   ├── three/HeroScene.tsx     # Interactive Three.js sculpture + WebGL fallback
│   │   ├── motion/SmoothScrollProvider.tsx # Lenis + GSAP ScrollTrigger sync
│   │   ├── public/                 # SiteHeader, SiteFooter, HomeClient, ProjectEstimator, PageTracker
│   │   └── admin/                  # AdminShell operational layout
│   └── app/
│       ├── (public)/               # /, /services, /services/[slug], /work, /about, /contact
│       ├── admin/                  # /admin + all 11 operational consoles + /admin/login
│       ├── api/                    # Public intake, auth, cron, and protected /api/admin/* endpoints
│       ├── sitemap.ts & robots.ts  # International SEO indexing
└── tests/platform.test.ts          # Automated backend & engine test suite
```

---

## 2. API Research & Selection Summary

Every external integration sits behind a modular adapter in `src/lib/engines/` and is documented live inside `/admin/integrations`:

| API | Category | Free Tier / Quota | Credit Card? | Commercial Use | Role in Platform |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Geoapify Places & Geocoding** | Discovery | **3,000 credits/day** (~90k/mo) | No | Permitted (with attribution) | **Primary** international discovery |
| **TomTom Search API** | Discovery | **~2,500 non-tile req/day**, 5 QPS | No | Permitted | **Secondary** international POI discovery |
| **Google PageSpeed Insights v5** | Audit | **25,000 req/day** with free key | No | Permitted | Mobile Lighthouse / Core Web Vitals |
| **Google Gemini API** | AI | Free tier (~10–15 RPM, 250–500 RPD) | No | Permitted | Qualification reasoning & outreach drafts |
| **Resend** | Email | **3,000/mo** (100/day), unbranded | No | Permitted | Confirmations & human-approved outreach |
| **Brevo** | Email | **300/day** (~9,000/mo) | No | Permitted | Alternative email transport |
| **Google Places API (New)** | Discovery | Per-SKU caps (10k/5k/1k mo) | **Yes** (Billing required) | Permitted | Optional high-coverage adapter |
| **Foursquare Places API** | Discovery | **500 Pro calls/month** | No | Permitted | Optional Pro-field adapter |
| **OSM Overpass API** | Discovery | Public server non-commercial only | No | Self-hosted required | Disabled on public server by default |
| **Yelp Fusion / Places** | *Excluded* | 30-day trial only ($229–$299+/mo) | Yes | Paid only | Documented; not integrated as free |
| **OpenCorporates** | *Excluded* | Academic/NGO free only (£225+/mo) | Yes | Paid only | Documented; not integrated as free |

---

## 3. Installation & Local Setup

### Prerequisites
- **Node.js 22+** (Node 24 recommended; uses native `node:sqlite` out of the box with zero native compilation).

### Steps
```bash
npm install
cp .env.example .env.local
```

Edit `.env.local` with your desired private admin credentials and optional API keys (`.env.local` is ignored by Git and never exposed to browsers):
```env
ADMIN_EMAIL=your-admin@yourdomain.com
ADMIN_PASSWORD=your-strong-password
AUTH_SECRET=a-long-random-hex-secret
```

> **Security & Privacy Hygiene:** Never store passwords, API keys, certificates, database backups, or private business documents in tracked files. `.gitignore` excludes `.env*` (except `.env.example`), `data/`, `*.db*`, `secrets/`, `private/`, `documents/`, `backups/`, `exports/`, `*.pem`, `*.key`, `*.csv`, `*.pdf`, `*.docx`, `*.xlsx`, and `test-results/`.

Run the development server:
```bash
npm run dev
```

Open:
- **Public Agency Website:** `http://localhost:3000`
- **Admin Operations Console:** `http://localhost:3000/admin` (redirects to `/admin/login`)

---

## 4. Database Setup (Local SQLite & Cloud PostgreSQL)

### Option A: Zero-Config Local SQLite (Default)
On first boot or request, `src/lib/db/client.ts` automatically creates `./data/valence.db`, executes all 13 table DDLs, and seeds the admin account + 4 clearly marked **Demo Studio Concepts** (zero fabricated leads or statistics).

### Option B: Cloud PostgreSQL (Neon or Supabase Free Tier)
1. Create a free PostgreSQL database on **Neon** (1 GB/project, auto-scales to zero) or **Supabase** (500 MB).
2. Add your connection string to `.env.local`:
   ```env
   DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
   ```
3. The application detects `postgres://` / `postgresql://` automatically, initializes tables via `pg`, and seeds safely.

---

## 5. Verification & Testing

```bash
npm run typecheck
npm test
npm run build
```

---

## 6. Deployment & Automated Scheduling

1. Deploy to **Vercel**, **Railway**, or a Node 24 container with environment variables from `.env.example` configured.
2. For cloud deployments, configure `DATABASE_URL` pointing to Neon or Supabase PostgreSQL.
3. To run scheduled discovery jobs on serverless platforms, trigger `POST /api/cron/run` with header `Authorization: Bearer <CRON_SECRET>` on a daily/hourly cron trigger.
