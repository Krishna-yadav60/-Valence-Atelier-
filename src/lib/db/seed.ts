import crypto from "node:crypto";
import type { DbClient } from "./client";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, "hex");
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

const DEMO_PROJECTS = [
  {
    id: "proj-demo-1",
    slug: "aethelgard-horology-flagship",
    title: "Aethelgard Horology",
    subtitle: "Interactive 3D Atelier & Multi-Currency Private Boutique",
    category: "Website & E-commerce",
    industry: "Luxury Retail",
    summary:
      "Studio concept demonstrating real-time WebGL timepiece inspection, bespoke storytelling, and multi-currency collector reservations across Geneva, London, and New York.",
    challenge:
      "Replace generic luxury catalog grids with an atmospheric editorial storefront capable of showcasing mechanical craftsmanship without sacrificing mobile load speed.",
    solution:
      "Engineered a progressive Three.js viewport paired with GSAP ScrollTrigger choreography and localized USD/GBP/EUR/AED pricing.",
    tech_stack_json: JSON.stringify(["Next.js", "Three.js", "GSAP", "Stripe Multi-Currency", "TypeScript"]),
    objectives_json: JSON.stringify([
      "Demonstrate WebGL product storytelling under 1.5s LCP",
      "Support multi-currency collector allocation requests",
      "Unify editorial serif typography with technical telemetry",
    ]),
    metrics_json: JSON.stringify([
      { label: "Status", value: "Demo Studio Showcase" },
      { label: "Target Regions", value: "CH · UK · US · UAE" },
      { label: "Architecture", value: "Headless Edge + WebGL" },
    ]),
    is_demo: 1,
    published: 1,
    featured: 1,
    accent_color: "#6C5636",
    preview_theme: "chronograph",
    live_url: "",
    sort_order: 1,
  },
  {
    id: "proj-demo-2",
    slug: "meridian-treasury-platform",
    title: "Meridian Treasury OS",
    subtitle: "Cross-Border SaaS Liquidity & FX Orchestration Cockpit",
    category: "SaaS & Web Application",
    industry: "FinTech",
    summary:
      "Studio concept showcasing a multi-tenant B2B SaaS platform for CFO teams managing USD, EUR, GBP, and SGD operating accounts with automated approval workflows.",
    challenge:
      "Legacy treasury portals bury actionable cash-flow telemetry inside cluttered tables and outdated enterprise UI patterns.",
    solution:
      "Designed an architectural high-contrast workspace with role-based permissions, real-time FX modeling, and auditable API connectors.",
    tech_stack_json: JSON.stringify(["React", "Next.js", "PostgreSQL", "Recharts", "Zod", "RBAC"]),
    objectives_json: JSON.stringify([
      "Model multi-tenant workspace isolation & approval gates",
      "Visualize live multi-currency exposure clearly",
      "Deliver zero-clutter keyboard-friendly operations",
    ]),
    metrics_json: JSON.stringify([
      { label: "Status", value: "Demo Studio Showcase" },
      { label: "Target Regions", value: "US · SG · UK · NL" },
      { label: "Architecture", value: "Multi-Tenant SaaS" },
    ]),
    is_demo: 1,
    published: 1,
    featured: 1,
    accent_color: "#899D73",
    preview_theme: "ledger",
    live_url: "",
    sort_order: 2,
  },
  {
    id: "proj-demo-3",
    slug: "solis-autonomous-logistics",
    title: "Solis Freight Intelligence",
    subtitle: "AI Dispatch & Fleet Telemetry Mobile + Web Suite",
    category: "AI & Mobile Platform",
    industry: "Logistics & Supply Chain",
    summary:
      "Studio concept uniting an iOS/Android driver companion with an AI exception-triage command center for international freight operators.",
    challenge:
      "Manual dispatch coordination across time zones creates costly delays when customs or route exceptions occur overnight.",
    solution:
      "Architected an event-driven automation pipeline with Gemini-assisted exception summaries, human dispatch approval, and offline-capable mobile sync.",
    tech_stack_json: JSON.stringify(["React Native", "Next.js", "Gemini API", "WebSockets", "Node.js"]),
    objectives_json: JSON.stringify([
      "Combine mobile field execution with web command telemetry",
      "Keep human dispatchers in control of automated escalations",
      "Support international timezone handoffs seamlessly",
    ]),
    metrics_json: JSON.stringify([
      { label: "Status", value: "Demo Studio Showcase" },
      { label: "Target Regions", value: "DE · NL · CA · AU" },
      { label: "Architecture", value: "Mobile + AI Pipeline" },
    ]),
    is_demo: 1,
    published: 1,
    featured: 1,
    accent_color: "#899D73",
    preview_theme: "telemetry",
    live_url: "",
    sort_order: 3,
  },
  {
    id: "proj-demo-4",
    slug: "nordik-spatial-architecture",
    title: "Nordik Spatial Studio",
    subtitle: "Editorial Portfolio & Client Review Portal for Architects",
    category: "Website Redesign & UI/UX",
    industry: "Architecture & Real Estate",
    summary:
      "Studio concept transforming a static PDF-heavy architectural practice into a spatial, scroll-choreographed digital monograph with private client milestone rooms.",
    challenge:
      "High-value architectural commissions often suffer from generic grid templates that flatten the materiality of physical spaces.",
    solution:
      "Crafted horizontal parallax exhibition galleries, subtle depth lighting, and an integrated inquiry estimator for international developers.",
    tech_stack_json: JSON.stringify(["Next.js", "Lenis", "GSAP ScrollTrigger", "Three.js", "Tailwind CSS"]),
    objectives_json: JSON.stringify([
      "Present monumental architectural imagery with tactile pacing",
      "Provide gated client milestone documentation",
      "Preserve SEO rankings during complete platform redesign",
    ]),
    metrics_json: JSON.stringify([
      { label: "Status", value: "Demo Studio Showcase" },
      { label: "Target Regions", value: "DE · FR · UK · US" },
      { label: "Architecture", value: "Editorial Motion Web" },
    ]),
    is_demo: 1,
    published: 1,
    featured: 1,
    accent_color: "#6C5636",
    preview_theme: "monolith",
    live_url: "",
    sort_order: 4,
  },
];

export async function ensureSeedData(db: DbClient): Promise<void> {
  const now = new Date().toISOString();

  // 1. Ensure admin user exists and stays synchronized with server-side .env credentials
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.ADMIN_PASSWORD?.trim();

  const existingAdmin = await db.queryOne<{ id: string; email: string }>(
    "SELECT id, email FROM admin_users LIMIT 1"
  );
  if (!existingAdmin) {
    if (!configuredEmail) {
      const fallbackPass = crypto.randomBytes(24).toString("hex");
      await db.execute(
        `INSERT INTO admin_users (id, email, name, password_hash, role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          "admin-primary",
          "director@localhost.localdomain",
          "Studio Director",
          hashPassword(configuredPassword || fallbackPass),
          "admin",
          now,
          now,
        ]
      );
    } else {
      const initialPass = configuredPassword || crypto.randomBytes(24).toString("hex");
      await db.execute(
        `INSERT INTO admin_users (id, email, name, password_hash, role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          "admin-primary",
          configuredEmail,
          "Studio Director",
          hashPassword(initialPass),
          "admin",
          now,
          now,
        ]
      );
    }
  } else if (configuredEmail && existingAdmin.email !== configuredEmail) {
    if (configuredPassword) {
      await db.execute(
        "UPDATE admin_users SET email = $1, password_hash = $2, updated_at = $3 WHERE id = $4",
        [configuredEmail, hashPassword(configuredPassword), now, existingAdmin.id]
      );
    } else {
      await db.execute(
        "UPDATE admin_users SET email = $1, updated_at = $2 WHERE id = $3",
        [configuredEmail, now, existingAdmin.id]
      );
    }
  }

  // 2. Seed demo portfolio projects if empty
  const existingProject = await db.queryOne<{ id: string }>(
    "SELECT id FROM portfolio_projects LIMIT 1"
  );
  if (!existingProject) {
    for (const proj of DEMO_PROJECTS) {
      await db.execute(
        `INSERT INTO portfolio_projects (
          id, slug, title, subtitle, category, industry, summary, challenge, solution,
          tech_stack_json, objectives_json, metrics_json, is_demo, published, featured,
          accent_color, preview_theme, live_url, sort_order, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9,
          $10, $11, $12, $13, $14, $15,
          $16, $17, $18, $19, $20, $21
        )`,
        [
          proj.id,
          proj.slug,
          proj.title,
          proj.subtitle,
          proj.category,
          proj.industry,
          proj.summary,
          proj.challenge,
          proj.solution,
          proj.tech_stack_json,
          proj.objectives_json,
          proj.metrics_json,
          proj.is_demo,
          proj.published,
          proj.featured,
          proj.accent_color,
          proj.preview_theme,
          proj.live_url,
          proj.sort_order,
          now,
          now,
        ]
      );
    }
  }

  // 3. Seed default agency settings
  const defaultEmail = process.env.NEXT_PUBLIC_AGENCY_EMAIL?.trim() || "krishna9151a@gmail.com";
  const defaultSettings: Record<string, string> = {
    agency_name: "Valence Atelier",
    agency_tagline: "Your vision. Our creativity. Technology built around your business.",
    contact_email: defaultEmail,
    whatsapp_number: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
    default_currency: "INR",
    email_provider: "auto",
    notify_min_lead_score: "75",
    scheduler_enabled: "true",
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    const existing = await db.queryOne<{ key: string; value: string }>(
      "SELECT key, value FROM agency_settings WHERE key = $1",
      [key]
    );
    if (!existing) {
      await db.execute(
        "INSERT INTO agency_settings (key, value, updated_at) VALUES ($1, $2, $3)",
        [key, value, now]
      );
    } else if (key === "contact_email" && existing.value === "hello@valenceatelier.com") {
      await db.execute(
        "UPDATE agency_settings SET value = $1, updated_at = $2 WHERE key = $3",
        [value, now, key]
      );
    } else if (key === "default_currency" && existing.value === "USD") {
      await db.execute(
        "UPDATE agency_settings SET value = $1, updated_at = $2 WHERE key = $3",
        ["INR", now, key]
      );
    }
  }
}
