import { findIndustryById, findMarketByCodeOrName } from "@/lib/constants/markets";

export interface LinkedInSearchQueryInput {
  country: string;
  city?: string;
  industry: string;
  roleTitle?: string;
  companyStage?: string;
}

export interface LinkedInCompliantSearchLinks {
  companySearchUrl: string;
  peopleDecisionMakersUrl: string;
  googleXrayCompanyUrl: string;
  booleanQuery: string;
  complianceNote: string;
}

/**
 * Generates compliant, user-initiated LinkedIn & web search URLs without scraping
 * or automated logged-in browsing, respecting LinkedIn User Agreement Section 8.2.
 */
export function buildLinkedInCompliantSearches(
  input: LinkedInSearchQueryInput
): LinkedInCompliantSearchLinks {
  const market = findMarketByCodeOrName(input.country);
  const ind = findIndustryById(input.industry);
  const city = input.city?.trim() || market.cityHub;
  const role = input.roleTitle?.trim() || "Founder OR CEO OR Owner OR Director";
  const stageTerm =
    input.companyStage === "Startup" ? "startup OR SaaS OR seed" : ind.tomtomQuery;

  const companyKeywords = `${stageTerm} ${city} ${market.name}`;
  const peopleKeywords = `(${role}) AND (${ind.tomtomQuery}) AND ${city}`;

  const companySearchUrl = `https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(
    companyKeywords
  )}`;

  const peopleDecisionMakersUrl = `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(
    peopleKeywords
  )}`;

  const googleXrayCompanyUrl = `https://www.google.com/search?q=${encodeURIComponent(
    `site:linkedin.com/company "${city}" "${ind.tomtomQuery}"`
  )}`;

  return {
    companySearchUrl,
    peopleDecisionMakersUrl,
    googleXrayCompanyUrl,
    booleanQuery: peopleKeywords,
    complianceNote:
      "LinkedIn restricts automated scraping and unsolicited API prospecting. Open these searches directly in your signed-in browser, and import permitted CSV exports into Valence CRM below.",
  };
}

export interface ParsedCsvLeadRow {
  businessName: string;
  industry: string;
  country: string;
  city: string;
  websiteUrl: string;
  email: string;
  phone: string;
  notes: string;
  companyStage: string;
}

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let cur = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

export function parseLeadImportCsv(
  csvText: string,
  defaults: { country: string; industry: string }
): ParsedCsvLeadRow[] {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const idx = (names: string[]) =>
    headers.findIndex((h) => names.some((n) => h.includes(n)));

  const nameIdx = idx(["business", "company", "organization", "name"]);
  const indIdx = idx(["industry", "sector", "category"]);
  const countryIdx = idx(["country", "market"]);
  const cityIdx = idx(["city", "location", "town"]);
  const webIdx = idx(["website", "url", "domain"]);
  const emailIdx = idx(["email", "mail"]);
  const phoneIdx = idx(["phone", "tel"]);
  const notesIdx = idx(["note", "linkedin", "profile", "remark"]);
  const stageIdx = idx(["stage", "startup", "size"]);

  const rows: ParsedCsvLeadRow[] = [];
  for (let r = 1; r < lines.length && rows.length < 200; r++) {
    const cols = splitCsvLine(lines[r]);
    const businessName = (nameIdx >= 0 ? cols[nameIdx] : cols[0] || "").trim();
    if (!businessName) continue;

    const indVal = (indIdx >= 0 ? cols[indIdx] : "") || defaults.industry;
    const stageRaw = stageIdx >= 0 ? cols[stageIdx] : "";
    rows.push({
      businessName,
      industry: indVal,
      country: (countryIdx >= 0 ? cols[countryIdx] : "") || defaults.country,
      city: (cityIdx >= 0 ? cols[cityIdx] : "") || "",
      websiteUrl: (webIdx >= 0 ? cols[webIdx] : "") || "",
      email: (emailIdx >= 0 ? cols[emailIdx] : "") || "",
      phone: (phoneIdx >= 0 ? cols[phoneIdx] : "") || "",
      notes: (notesIdx >= 0 ? cols[notesIdx] : "") || "",
      companyStage:
        stageRaw?.toLowerCase().includes("start") ||
        indVal.toLowerCase().includes("startup")
          ? "Startup"
          : "Established",
    });
  }

  return rows;
}
