export interface ServiceItem {
  id: string;
  slug: string;
  indexNumber: string;
  title: string;
  tagline: string;
  description: string;
  businessBenefits: string[];
  technologies: string[];
  deliverables: string[];
  complexity: "Focused Sprint (3–5 Weeks)" | "Core Build (6–10 Weeks)" | "Enterprise Platform (10–18 Weeks)";
  baseInrMin: number;
  baseInrMax: number;
  baseUsdMin: number;
  baseUsdMax: number;
}

export const AGENCY_SERVICES: ServiceItem[] = [
  {
    id: "website-development",
    slug: "custom-website-development",
    indexNumber: "01",
    title: "Website Development",
    tagline: "Bespoke digital flagships engineered without templates.",
    description:
      "Architecturally distinct business websites, editorial landing experiences, and brand platforms crafted around your positioning, audience psychology, and conversion goals.",
    businessBenefits: [
      "Immediate brand differentiation in crowded local markets",
      "Sub-second page transitions and Core Web Vitals optimization",
      "Structured international SEO and multi-currency readiness",
    ],
    technologies: ["Next.js", "TypeScript", "Three.js", "GSAP", "Tailwind CSS", "Headless CMS"],
    deliverables: [
      "Custom visual system & interactive motion direction",
      "Responsive production codebase with SEO schema",
      "CMS integration & performance telemetry",
    ],
    complexity: "Focused Sprint (3–5 Weeks)",
    baseInrMin: 25000,
    baseInrMax: 60000,
    baseUsdMin: 300,
    baseUsdMax: 750,
  },
  {
    id: "ecommerce-development",
    slug: "ecommerce-development",
    indexNumber: "02",
    title: "E-commerce Development",
    tagline: "High-converting commerce storefronts built to sell.",
    description:
      "Tailored headless and custom e-commerce systems supporting multi-currency pricing, localized tax rules, inventory sync, and editorial merchandising.",
    businessBenefits: [
      "Higher checkout completion through frictionless UX",
      "UPI, card & payment gateway support",
      "Scalable product architecture without bloated theme overhead",
    ],
    technologies: ["Next.js Commerce", "Shopify Headless", "Stripe", "PostgreSQL", "Edge Caching"],
    deliverables: [
      "Custom storefront & product configurator UI",
      "Payment gateway & shipping integration",
      "Order management & analytics instrumentation",
    ],
    complexity: "Core Build (6–10 Weeks)",
    baseInrMin: 45000,
    baseInrMax: 110000,
    baseUsdMin: 550,
    baseUsdMax: 1300,
  },
  {
    id: "web-application-development",
    slug: "web-application-development",
    indexNumber: "03",
    title: "Web Application Development",
    tagline: "Mission-critical browser software tailored to your workflows.",
    description:
      "Full-stack custom web applications—client portals, booking engines, financial dashboards, and operational tools built with strict security and database integrity.",
    businessBenefits: [
      "Eliminates manual spreadsheets and fragmented legacy tools",
      "Role-based access control and auditable API pipelines",
      "Real-time operational visibility across distributed teams",
    ],
    technologies: ["React", "Next.js", "Node.js", "PostgreSQL", "TypeScript", "REST / GraphQL"],
    deliverables: [
      "System architecture & relational database design",
      "Authenticated multi-role application & admin console",
      "Automated test suite & cloud deployment pipeline",
    ],
    complexity: "Core Build (6–10 Weeks)",
    baseInrMin: 75000,
    baseInrMax: 180000,
    baseUsdMin: 900,
    baseUsdMax: 2200,
  },
  {
    id: "mobile-app-development",
    slug: "mobile-app-development",
    indexNumber: "04",
    title: "Mobile Application Development",
    tagline: "Native-feel Android and iOS products designed for daily retention.",
    description:
      "Cross-platform and native mobile applications with offline resilience, biometric security, push notifications, and seamless cloud synchronization.",
    businessBenefits: [
      "Unified Android & iOS delivery with native hardware performance",
      "Direct customer engagement channel in the user's pocket",
      "App Store and Google Play compliance & release management",
    ],
    technologies: ["React Native", "Flutter", "TypeScript", "Swift / Kotlin Bridges", "Push APIs"],
    deliverables: [
      "Mobile UX prototype & component design system",
      "iOS & Android production builds with backend API",
      "Store submission assets & telemetry setup",
    ],
    complexity: "Enterprise Platform (10–18 Weeks)",
    baseInrMin: 95000,
    baseInrMax: 240000,
    baseUsdMin: 1150,
    baseUsdMax: 2900,
  },
  {
    id: "saas-development",
    slug: "saas-development",
    indexNumber: "05",
    title: "SaaS Development",
    tagline: "Multi-tenant software products engineered from MVP to scale.",
    description:
      "End-to-end SaaS platforms featuring tenant isolation, subscription billing, usage metering, onboarding flows, and self-serve administration.",
    businessBenefits: [
      "Subscription & usage-based monetization built cleanly from day one",
      "Multi-tenant security and predictable cloud scaling",
      "Rapid market validation with investor-grade product polish",
    ],
    technologies: ["Next.js", "PostgreSQL", "Stripe Billing", "Auth / RBAC", "Background Workers"],
    deliverables: [
      "Multi-tenant data model & billing integration",
      "Customer workspace, onboarding, and admin portal",
      "Observability, rate limiting, and CI/CD setup",
    ],
    complexity: "Enterprise Platform (10–18 Weeks)",
    baseInrMin: 120000,
    baseInrMax: 300000,
    baseUsdMin: 1450,
    baseUsdMax: 3600,
  },
  {
    id: "ai-integration",
    slug: "ai-integration",
    indexNumber: "06",
    title: "AI Integration",
    tagline: "Practical intelligence embedded into real business operations.",
    description:
      "Domain-specific AI workflows—document extraction, intelligent lead triage, semantic knowledge retrieval (RAG), and custom copilots with deterministic guardrails.",
    businessBenefits: [
      "Reduces repetitive research, triage, and drafting hours",
      "Structured JSON outputs & human-in-the-loop approval controls",
      "Provider-agnostic architecture avoiding vendor lock-in",
    ],
    technologies: ["Gemini API", "Vector Search", "Node.js", "Structured Outputs", "Eval Pipelines"],
    deliverables: [
      "AI architecture & prompt/eval engineering",
      "Fallback deterministic logic & cost-cap controls",
      "Audit logging & human review interface",
    ],
    complexity: "Core Build (6–10 Weeks)",
    baseInrMin: 40000,
    baseInrMax: 120000,
    baseUsdMin: 500,
    baseUsdMax: 1450,
  },
  {
    id: "ui-ux-design",
    slug: "ui-ux-design",
    indexNumber: "07",
    title: "UI/UX Design",
    tagline: "Editorial precision meets measurable conversion ergonomics.",
    description:
      "User research, information architecture, interactive prototypes, and bespoke design systems that give your product an unmistakable signature.",
    businessBenefits: [
      "Clarity across complex B2B and consumer journeys",
      "Reusable design tokens that accelerate engineering velocity",
      "Accessible contrast, typography, and mobile ergonomics",
    ],
    technologies: ["Figma", "Interactive Prototyping", "Design Tokens", "WebGL Motion Specs", "WCAG 2.2"],
    deliverables: [
      "Discovery audit & user flow architecture",
      "High-fidelity responsive interface & interactive prototype",
      "Developer-ready token specification",
    ],
    complexity: "Focused Sprint (3–5 Weeks)",
    baseInrMin: 15000,
    baseInrMax: 45000,
    baseUsdMin: 200,
    baseUsdMax: 550,
  },
  {
    id: "website-redesign",
    slug: "website-redesign",
    indexNumber: "08",
    title: "Website Redesign",
    tagline: "Transform outdated web properties into modern conversion engines.",
    description:
      "Strategic re-architecture of aging websites—preserving earned SEO equity while overhauling speed, mobile responsiveness, security, and visual authority.",
    businessBenefits: [
      "Fixes slow load times, broken mobile layouts, and legacy code",
      "301 redirect mapping to protect search rankings during migration",
      "Immediate credibility lift for enterprise and international buyers",
    ],
    technologies: ["Next.js", "PageSpeed Optimization", "SEO Redirect Mapping", "GSAP", "Modern CSS"],
    deliverables: [
      "Full technical & UX audit of existing property",
      "Redesigned production build with SEO preservation",
      "Analytics, conversion tracking & accessibility upgrades",
    ],
    complexity: "Focused Sprint (3–5 Weeks)",
    baseInrMin: 20000,
    baseInrMax: 55000,
    baseUsdMin: 250,
    baseUsdMax: 700,
  },
  {
    id: "business-automation",
    slug: "business-automation",
    indexNumber: "09",
    title: "Business Automation",
    tagline: "Connected internal systems that run quietly and reliably.",
    description:
      "Custom API orchestration, CRM synchronization, automated reporting pipelines, invoice workflows, and scheduled data intelligence jobs.",
    businessBenefits: [
      "Eliminates human copy-paste errors across departments",
      "Real-time alerts, scheduled batch jobs, and audit logs",
      "Compounding operational leverage without adding headcount",
    ],
    technologies: ["TypeScript Workers", "Webhooks", "REST APIs", "PostgreSQL", "Scheduled Jobs"],
    deliverables: [
      "Process mapping & API integration architecture",
      "Fault-tolerant job runner with retry & error logging",
      "Operator dashboard for monitoring & manual overrides",
    ],
    complexity: "Core Build (6–10 Weeks)",
    baseInrMin: 35000,
    baseInrMax: 95000,
    baseUsdMin: 450,
    baseUsdMax: 1150,
  },
];

export interface MarketLandingPage {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  headline: string;
  intro: string;
  marketFocus: string;
  currency: string;
  timezone: string;
  highlights: { title: string; detail: string }[];
  recommendedServices: string[];
}

// No regional landing pages: Valence Atelier is an India-based studio working remotely.
export const SEO_LANDING_PAGES: MarketLandingPage[] = [];
