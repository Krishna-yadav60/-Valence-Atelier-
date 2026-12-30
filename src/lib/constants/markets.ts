export interface GlobalMarket {
  code: string;
  name: string;
  region: string;
  currency: string;
  currencySymbol: string;
  fxFromUsd: number;
  timezone: string;
  cityHub: string;
  phoneDisplay: string;
  complianceNote: string;
  defaultCoordinates: { lat: number; lon: number };
}

export const GLOBAL_MARKETS: GlobalMarket[] = [
  {
    code: "US",
    name: "United States",
    region: "North America",
    currency: "USD",
    currencySymbol: "$",
    fxFromUsd: 1,
    timezone: "America/New_York",
    cityHub: "New York",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "CAN-SPAM & CCPA compliant outreach & web architecture",
    defaultCoordinates: { lat: 40.7128, lon: -74.006 },
  },
  {
    code: "GB",
    name: "United Kingdom",
    region: "Europe",
    currency: "GBP",
    currencySymbol: "£",
    fxFromUsd: 0.79,
    timezone: "Europe/London",
    cityHub: "London",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "UK GDPR & PECR compliant permission-based digital outreach",
    defaultCoordinates: { lat: 51.5074, lon: -0.1278 },
  },
  {
    code: "CA",
    name: "Canada",
    region: "North America",
    currency: "CAD",
    currencySymbol: "CA$",
    fxFromUsd: 1.38,
    timezone: "America/Toronto",
    cityHub: "Toronto",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "CASL & PIPEDA compliant commercial communication standards",
    defaultCoordinates: { lat: 43.6532, lon: -79.3832 },
  },
  {
    code: "AU",
    name: "Australia",
    region: "Asia-Pacific",
    currency: "AUD",
    currencySymbol: "A$",
    fxFromUsd: 1.53,
    timezone: "Australia/Sydney",
    cityHub: "Sydney",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "Australian Privacy Principles & Spam Act 2003 aligned",
    defaultCoordinates: { lat: -33.8688, lon: 151.2093 },
  },
  {
    code: "DE",
    name: "Germany",
    region: "Europe",
    currency: "EUR",
    currencySymbol: "€",
    fxFromUsd: 0.92,
    timezone: "Europe/Berlin",
    cityHub: "Berlin",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "EU GDPR & strict German Impressum / UWG digital compliance",
    defaultCoordinates: { lat: 52.52, lon: 13.405 },
  },
  {
    code: "FR",
    name: "France",
    region: "Europe",
    currency: "EUR",
    currencySymbol: "€",
    fxFromUsd: 0.92,
    timezone: "Europe/Paris",
    cityHub: "Paris",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "EU GDPR & CNIL consent-first architecture",
    defaultCoordinates: { lat: 48.8566, lon: 2.3522 },
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    region: "Middle East",
    currency: "AED",
    currencySymbol: "AED ",
    fxFromUsd: 3.67,
    timezone: "Asia/Dubai",
    cityHub: "Dubai",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "UAE PDPL & bilingual RTL-ready enterprise engineering",
    defaultCoordinates: { lat: 25.2048, lon: 55.2708 },
  },
  {
    code: "SG",
    name: "Singapore",
    region: "Asia-Pacific",
    currency: "SGD",
    currencySymbol: "S$",
    fxFromUsd: 1.34,
    timezone: "Asia/Singapore",
    cityHub: "Singapore",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "Singapore PDPA & APAC fintech/SaaS readiness",
    defaultCoordinates: { lat: 1.3521, lon: 103.8198 },
  },
  {
    code: "NL",
    name: "Netherlands",
    region: "Europe",
    currency: "EUR",
    currencySymbol: "€",
    fxFromUsd: 0.92,
    timezone: "Europe/Amsterdam",
    cityHub: "Amsterdam",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "EU GDPR & Dutch Telecommunications Act compliant",
    defaultCoordinates: { lat: 52.3676, lon: 4.9041 },
  },
  {
    code: "INTL",
    name: "Other International Markets",
    region: "Global",
    currency: "USD",
    currencySymbol: "$",
    fxFromUsd: 1,
    timezone: "UTC",
    cityHub: "Global Remote",
    phoneDisplay: "+91 80522 89204",
    complianceNote: "Multi-currency, multi-timezone distributed delivery",
    defaultCoordinates: { lat: 47.3769, lon: 8.5417 },
  },
];

export interface IndustryMapping {
  id: string;
  label: string;
  geoapifyCategories: string[];
  tomtomQuery: string;
  googleIncludedType: string;
  foursquareQuery: string;
  overpassTag: [string, string];
  typicalDigitalNeeds: string[];
}

export const INDUSTRY_CATALOG: IndustryMapping[] = [
  {
    id: "restaurants",
    label: "Restaurants & Hospitality Dining",
    geoapifyCategories: ["catering.restaurant", "catering.cafe"],
    tomtomQuery: "restaurant",
    googleIncludedType: "restaurant",
    foursquareQuery: "restaurant",
    overpassTag: ["amenity", "restaurant"],
    typicalDigitalNeeds: [
      "Custom reservation & menu web experience",
      "Direct online ordering without marketplace commissions",
      "Mobile-first local SEO & Google structured data",
    ],
  },
  {
    id: "hotels",
    label: "Hotels & Boutique Resorts",
    geoapifyCategories: ["accommodation.hotel", "tourism.attraction"],
    tomtomQuery: "hotel",
    googleIncludedType: "lodging",
    foursquareQuery: "hotel",
    overpassTag: ["tourism", "hotel"],
    typicalDigitalNeeds: [
      "Direct booking engine & multi-currency pricing",
      "Editorial hospitality showcase with 3D/immersive rooms",
      "Automated concierge & PMS integration",
    ],
  },
  {
    id: "real_estate",
    label: "Real Estate & Property Advisory",
    geoapifyCategories: ["office.estate_agent", "commercial"],
    tomtomQuery: "real estate agency",
    googleIncludedType: "real_estate_agency",
    foursquareQuery: "real estate",
    overpassTag: ["office", "estate_agent"],
    typicalDigitalNeeds: [
      "Interactive property search & map filtering platform",
      "3D architectural showcases & virtual tours",
      "Automated lead capture & CRM sync",
    ],
  },
  {
    id: "healthcare",
    label: "Healthcare, Clinics & Wellness",
    geoapifyCategories: ["healthcare.clinic_or_praxis", "healthcare.dentist"],
    tomtomQuery: "medical clinic",
    googleIncludedType: "medical_clinic",
    foursquareQuery: "clinic",
    overpassTag: ["amenity", "clinic"],
    typicalDigitalNeeds: [
      "Accessible patient booking portal & intake automation",
      "Compliance-conscious web infrastructure (HTTPS, WCAG)",
      "Mobile companion app for patient scheduling",
    ],
  },
  {
    id: "fitness",
    label: "Fitness Studios & Gyms",
    geoapifyCategories: ["sport.fitness", "leisure.spa"],
    tomtomQuery: "fitness center",
    googleIncludedType: "gym",
    foursquareQuery: "gym fitness",
    overpassTag: ["leisure", "fitness_centre"],
    typicalDigitalNeeds: [
      "Membership subscription & class scheduling web app",
      "iOS/Android member workout & booking app",
      "Automated onboarding & retention workflows",
    ],
  },
  {
    id: "education",
    label: "Education & Training Institutes",
    geoapifyCategories: ["education.school", "education.language_school"],
    tomtomQuery: "training academy",
    googleIncludedType: "school",
    foursquareQuery: "academy education",
    overpassTag: ["amenity", "school"],
    typicalDigitalNeeds: [
      "Custom LMS / student portal web application",
      "Admissions conversion funnel & program finder",
      "AI-assisted curriculum & student support tools",
    ],
  },
  {
    id: "retail",
    label: "Retail & Specialty Boutiques",
    geoapifyCategories: ["commercial.clothing", "commercial.gift_and_souvenir"],
    tomtomQuery: "boutique store",
    googleIncludedType: "store",
    foursquareQuery: "retail store",
    overpassTag: ["shop", "boutique"],
    typicalDigitalNeeds: [
      "Headless e-commerce storefront with global checkout",
      "Inventory & POS synchronization",
      "Brand-elevated editorial product storytelling",
    ],
  },
  {
    id: "ecommerce",
    label: "E-commerce & Direct-to-Consumer Brands",
    geoapifyCategories: ["commercial.shopping_mall", "commercial.marketplace"],
    tomtomQuery: "retail brand",
    googleIncludedType: "shopping_mall",
    foursquareQuery: "brand store",
    overpassTag: ["shop", "department_store"],
    typicalDigitalNeeds: [
      "High-converting custom storefront & checkout optimization",
      "Core Web Vitals speed engineering",
      "Automated post-purchase & ERP integrations",
    ],
  },
  {
    id: "travel",
    label: "Travel Agencies & Tour Operators",
    geoapifyCategories: ["office.travel_agent", "tourism.information"],
    tomtomQuery: "travel agency",
    googleIncludedType: "travel_agency",
    foursquareQuery: "travel agency",
    overpassTag: ["shop", "travel_agency"],
    typicalDigitalNeeds: [
      "Dynamic itinerary builder & multi-currency booking",
      "Interactive destination storytelling",
      "Automated inquiry & quote workflow",
    ],
  },
  {
    id: "professional_services",
    label: "Professional Services (Legal, Architecture, Finance)",
    geoapifyCategories: ["office.lawyer", "office.accountant", "office.architect"],
    tomtomQuery: "consulting firm",
    googleIncludedType: "accounting",
    foursquareQuery: "consulting office",
    overpassTag: ["office", "company"],
    typicalDigitalNeeds: [
      "Executive brand redesign & authority positioning",
      "Secure client document portal",
      "Automated consultation booking & intake triage",
    ],
  },
  {
    id: "local_businesses",
    label: "Local Businesses & Artisans",
    geoapifyCategories: ["service", "commercial"],
    tomtomQuery: "local business",
    googleIncludedType: "establishment",
    foursquareQuery: "service",
    overpassTag: ["shop", "yes"],
    typicalDigitalNeeds: [
      "First-time flagship website launch",
      "Local search visibility & instant quote calculator",
      "WhatsApp & booking automation",
    ],
  },
  {
    id: "startups",
    label: "Technology Startups & SaaS Ventures",
    geoapifyCategories: ["office.it", "office.coworking"],
    tomtomQuery: "software company",
    googleIncludedType: "establishment",
    foursquareQuery: "software startup",
    overpassTag: ["office", "it"],
    typicalDigitalNeeds: [
      "MVP SaaS platform architecture & multi-tenant billing",
      "AI-powered product workflows & LLM integration",
      "Interactive 3D product launch & investor narrative site",
    ],
  },
];

export function findMarketByCodeOrName(input: string): GlobalMarket {
  const norm = input.trim().toLowerCase();
  return (
    GLOBAL_MARKETS.find(
      (m) =>
        m.code.toLowerCase() === norm ||
        m.name.toLowerCase() === norm ||
        m.cityHub.toLowerCase() === norm
    ) || GLOBAL_MARKETS[0]
  );
}

export function findIndustryById(id: string): IndustryMapping {
  const norm = id.trim().toLowerCase();
  return (
    INDUSTRY_CATALOG.find(
      (i) => i.id === norm || i.label.toLowerCase().includes(norm)
    ) || INDUSTRY_CATALOG[0]
  );
}
