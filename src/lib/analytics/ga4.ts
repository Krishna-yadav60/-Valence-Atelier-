export type ConsentCategories = {
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
};

export type Ga4EventName =
  | "generate_lead"
  | "contact_form_submit"
  | "click_cta"
  | "book_consultation"
  | "begin_checkout"
  | "purchase";

export const CONSENT_STORAGE_KEY = "va_cookie_consent_v1";
export const CONSENT_COOKIE_NAME = "va_consent";

export function readStoredConsent(): ConsentCategories | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentCategories>;
    return {
      essential: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function hasAnalyticsConsent(): boolean {
  const c = readStoredConsent();
  return Boolean(c?.analytics);
}

const recentEvents = new Map<string, number>();

export function trackGa4Event(
  eventName: Ga4EventName,
  params: Record<string, string | number | boolean> = {},
  dedupeKey?: string
): void {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;

  if (dedupeKey) {
    const key = `${eventName}:${dedupeKey}`;
    const last = recentEvents.get(key) || 0;
    if (Date.now() - last < 4000) return;
    recentEvents.set(key, Date.now());
  }

  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  };
  if (typeof w.gtag === "function") {
    w.gtag("event", eventName, {
      ...params,
      debug_mode: process.env.NODE_ENV !== "production",
    });
  }
}
