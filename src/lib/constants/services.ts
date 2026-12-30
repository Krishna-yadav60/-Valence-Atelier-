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
      "Immediate brand differentiation in crowded international markets",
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
    baseInrMin: 120000,
    baseInrMax: 350000,
    baseUsdMin: 4500,
    baseUsdMax: 14000,
  },
  {
    id: "ecommerce-development",
    slug: "ecommerce-development",
    indexNumber: "02",
    title: "E-commerce Development",
    tagline: "High-converting commerce storefronts built for global checkout.",
    description:
      "Tailored headless and custom e-commerce systems supporting multi-currency pricing, localized tax rules, inventory sync, and editorial merchandising.",
    businessBenefits: [
      "Higher checkout completion through frictionless UX",
      "Multi-currency support across USD, GBP, EUR, CAD, AUD, AED, SGD",
      "Scalable product architecture without bloated theme overhead",
    ],
    technologies: ["Next.js Commerce", "Shopify Headless", "Stripe", "PostgreSQL", "Edge Caching"],
    deliverables: [
      "Custom storefront & product configurator UI",
      "Global payment gateway & shipping integration",
      "Order management & analytics instrumentation",
    ],
    complexity: "Core Build (6–10 Weeks)",
    baseInrMin: 220000,
    baseInrMax: 650000,
    baseUsdMin: 8000,
    baseUsdMax: 24000,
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
    baseInrMin: 320000,
    baseInrMax: 950000,
    baseUsdMin: 12000,
    baseUsdMax: 38000,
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
    baseInrMin: 420000,
    baseInrMax: 1200000,
    baseUsdMin: 15000,
    baseUsdMax: 45000,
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
    baseInrMin: 500000,
    baseInrMax: 1600000,
    baseUsdMin: 18000,
    baseUsdMax: 60000,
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
    baseInrMin: 240000,
    baseInrMax: 750000,
    baseUsdMin: 9000,
    baseUsdMax: 28000,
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
    baseInrMin: 90000,
    baseInrMax: 280000,
    baseUsdMin: 3500,
    baseUsdMax: 11000,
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
    baseInrMin: 110000,
    baseInrMax: 320000,
    baseUsdMin: 4000,
    baseUsdMax: 12500,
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
    baseInrMin: 180000,
    baseInrMax: 580000,
    baseUsdMin: 6500,
    baseUsdMax: 22000,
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

export const SEO_LANDING_PAGES: MarketLandingPage[] = [
  {
    slug: "us-businesses",
    title: "Website & Application Development for US Businesses",
    metaTitle: "Custom Web & App Development for US Businesses | Valence Atelier",
    metaDescription:
      "Bespoke website development, SaaS engineering, and AI automation for ambitious US companies across New York, Austin, San Francisco, and Chicago.",
    eyebrow: "INTERNATIONAL MARKET · UNITED STATES",
    headline: "Digital Flagships & Custom Software for US Enterprises.",
    intro:
      "US buyers evaluate credibility within seconds. We engineer high-speed websites, SaaS platforms, and mobile apps aligned with North American conversion standards, ADA accessibility, and Eastern/Pacific overlap.",
    marketFocus: "United States (USD · EST / PST Collaboration)",
    currency: "USD",
    timezone: "America/New_York",
    highlights: [
      {
        title: "ADA & WCAG 2.2 Conscious Engineering",
        detail: "Semantic HTML, keyboard navigation, and contrast compliance engineered from the ground up.",
      },
      {
        title: "Sub-Second Core Web Vitals",
        detail: "Optimized edge rendering and asset delivery built to outperform slow template competitors.",
      },
      {
        title: "Full US Business-Hour Overlap",
        detail: "Dedicated sprint demos, Slack/linear cadence, and transparent milestone billing in USD.",
      },
    ],
    recommendedServices: ["website-development", "saas-development", "ai-integration"],
  },
  {
    slug: "uk-businesses",
    title: "Website & Application Development for UK Businesses",
    metaTitle: "Bespoke Web & Software Studio for UK Businesses | Valence Atelier",
    metaDescription:
      "Tailored web applications, e-commerce platforms, and brand websites for UK businesses in London, Manchester, and Edinburgh. GDPR & GBP ready.",
    eyebrow: "INTERNATIONAL MARKET · UNITED KINGDOM",
    headline: "Architectural Digital Engineering for UK Brands & Ventures.",
    intro:
      "From London financial and architectural practices to scaling UK e-commerce brands, we deliver bespoke websites and web software built around UK GDPR, PECR compliance, and GBP commercial workflows.",
    marketFocus: "United Kingdom (GBP · GMT / BST Collaboration)",
    currency: "GBP",
    timezone: "Europe/London",
    highlights: [
      {
        title: "UK GDPR & Privacy-First Architecture",
        detail: "Zero bloated third-party tracking scripts; clean consent-aware telemetry and data governance.",
      },
      {
        title: "GBP & Multi-Region Commerce",
        detail: "Seamless VAT handling, Stripe UK / Open Banking readiness, and localized fulfillment APIs.",
      },
      {
        title: "Editorial British & International Taste",
        detail: "Restrained, high-authority typography and tactile 3D craft without noisy SaaS clichés.",
      },
    ],
    recommendedServices: ["website-redesign", "ecommerce-development", "web-application-development"],
  },
];
