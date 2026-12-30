export interface PaymentPackage {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  deliverableSummary: string;
  baseAmountInr: number;
  estimatedTurnaround: string;
  supportedGateways: ("razorpay" | "stripe")[];
}

export const PAYMENT_PACKAGES: PaymentPackage[] = [
  {
    id: "pkg-audit-speed",
    slug: "technical-audit-speed",
    name: "Technical Architecture & Core Web Vitals Audit",
    category: "Website Redesign",
    description:
      "Deep inspection of performance bottlenecks, security headers, mobile layout defects, and technical SEO barriers with an actionable engineering blueprint.",
    deliverableSummary: "PDF + interactive prioritized audit report within 5 business days.",
    baseAmountInr: 25000,
    estimatedTurnaround: "5 business days",
    supportedGateways: ["razorpay", "stripe"],
  },
  {
    id: "pkg-discovery-uiux",
    slug: "discovery-uiux-sprint",
    name: "Product Discovery & UI/UX Architecture Sprint",
    category: "UI/UX Design",
    description:
      "Information architecture, high-contrast design system tokens, user flow specifications, and clickable responsive wireframes tailored around your objectives.",
    deliverableSummary: "Design system specification + responsive prototype + technical architecture map.",
    baseAmountInr: 45000,
    estimatedTurnaround: "2 weeks",
    supportedGateways: ["razorpay", "stripe"],
  },
  {
    id: "pkg-website-deposit",
    slug: "bespoke-website-deposit",
    name: "Bespoke Website Kickoff & Milestone 1 Deposit",
    category: "Website Development",
    description:
      "Initial engineering milestone booking custom architecture, interactive motion prototyping, and staging environment setup for a bespoke website.",
    deliverableSummary: "Sprint 1 architecture, design lock, and live staging deployment.",
    baseAmountInr: 125000,
    estimatedTurnaround: "3–4 weeks Sprint 1",
    supportedGateways: ["razorpay", "stripe"],
  },
  {
    id: "pkg-saas-milestone",
    slug: "saas-webapp-milestone",
    name: "Web Application / SaaS Architecture Sprint",
    category: "SaaS Development",
    description:
      "Database schema design, authenticated RBAC core, API endpoints, and foundational product interface sprint for web applications and SaaS platforms.",
    deliverableSummary: "Production repository setup, schema migration, auth & core module milestone.",
    baseAmountInr: 250000,
    estimatedTurnaround: "4–6 weeks Sprint 1",
    supportedGateways: ["razorpay", "stripe"],
  },
];

// Explicit gateway currency support lists (never promise unsupported gateway currencies)
export const RAZORPAY_SUPPORTED_CURRENCIES = new Set([
  "INR", "USD", "EUR", "GBP", "AED", "SGD", "CAD", "AUD", "JPY", "CHF", "MYR",
  "HKD", "SAR", "QAR", "KWD", "OMR", "BHD", "NZD", "SEK", "NOK", "DKK", "THB",
  "IDR", "PHP", "ZAR", "LKR", "BDT", "NPR", "MUR",
]);

export const STRIPE_SUPPORTED_CURRENCIES = new Set([
  "INR", "USD", "EUR", "GBP", "AED", "SGD", "CAD", "AUD", "JPY", "CHF", "MYR",
  "HKD", "SAR", "QAR", "NZD", "SEK", "NOK", "DKK", "PLN", "CZK", "HUF", "RON",
  "BRL", "MXN", "THB", "IDR", "PHP", "ZAR", "KRW", "TRY", "ILS", "NGN", "KES",
]);
