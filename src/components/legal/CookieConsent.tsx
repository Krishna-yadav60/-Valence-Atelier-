"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Shield, SlidersHorizontal, X } from "lucide-react";
import {
  CONSENT_COOKIE_NAME,
  CONSENT_STORAGE_KEY,
  readStoredConsent,
  type ConsentCategories,
} from "@/lib/analytics/ga4";

function saveConsent(next: ConsentCategories) {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
    document.cookie = `${CONSENT_COOKIE_NAME}=${encodeURIComponent(
      JSON.stringify({ a: next.analytics ? 1 : 0, m: next.marketing ? 1 : 0 })
    )}; path=/; max-age=15552000; SameSite=Lax`;
    window.dispatchEvent(new CustomEvent("va:consent-changed", { detail: next }));
  } catch {
    // ignore storage errors
  }
}

export function CookieConsent() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const existing = readStoredConsent();
    if (!existing) {
      setVisible(true);
    } else {
      setAnalytics(existing.analytics);
      setMarketing(existing.marketing);
    }

    const onOpenSettings = () => {
      const current = readStoredConsent();
      setAnalytics(Boolean(current?.analytics));
      setMarketing(Boolean(current?.marketing));
      setCustomizing(true);
      setVisible(true);
    };

    window.addEventListener("va:open-cookie-settings", onOpenSettings);
    return () => window.removeEventListener("va:open-cookie-settings", onOpenSettings);
  }, []);

  if (!visible || pathname?.startsWith("/admin")) return null;

  const acceptAll = () => {
    setAnalytics(true);
    setMarketing(true);
    saveConsent({
      essential: true,
      analytics: true,
      marketing: true,
      updatedAt: new Date().toISOString(),
    });
    setCustomizing(false);
    setVisible(false);
  };

  const rejectNonEssential = () => {
    setAnalytics(false);
    setMarketing(false);
    saveConsent({
      essential: true,
      analytics: false,
      marketing: false,
      updatedAt: new Date().toISOString(),
    });
    setCustomizing(false);
    setVisible(false);
  };

  const saveCustom = () => {
    saveConsent({
      essential: true,
      analytics,
      marketing,
      updatedAt: new Date().toISOString(),
    });
    setCustomizing(false);
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie Consent Preferences"
      className="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-4xl border border-sage/45 bg-[#0C0C09]/95 p-5 text-cream shadow-2xl backdrop-blur-md sm:p-6"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-sage">
              <Shield className="h-3.5 w-3.5" /> Privacy & Cookie Preferences
            </p>
            <p className="text-xs leading-relaxed text-cream/85 sm:text-sm">
              We use essential cookies to keep inquiry, currency preference, and checkout
              sessions secure. Optional analytics (Google Analytics 4) only activate after
              your explicit consent. Read our{" "}
              <Link
                href="/privacy-policy"
                className="text-sage underline underline-offset-4 hover:text-cream"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
          {readStoredConsent() && (
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label="Close cookie preferences"
              className="shrink-0 p-1 text-ash hover:text-cream"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {customizing && (
          <div className="grid gap-3 border-y border-cream/10 py-4 text-xs sm:grid-cols-3">
            <div className="border border-cream/10 bg-charcoal-deep p-3">
              <div className="flex items-center justify-between">
                <span className="font-mono font-semibold text-cream">Essential</span>
                <span className="font-mono text-[10px] uppercase text-sage">Always On</span>
              </div>
              <p className="mt-1.5 text-[11px] text-ash">
                Required for security, authentication, form submission, and INR/currency
                selection.
              </p>
            </div>

            <label className="flex cursor-pointer flex-col justify-between border border-cream/15 bg-charcoal-deep p-3 hover:border-sage/50">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-cream">Analytics</span>
                <input
                  type="checkbox"
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                  className="h-4 w-4 accent-sage"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-ash">
                Controls Google Analytics 4 and anonymised funnel event telemetry.
              </p>
            </label>

            <label className="flex cursor-pointer flex-col justify-between border border-cream/15 bg-charcoal-deep p-3 hover:border-sage/50">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-cream">Marketing</span>
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                  className="h-4 w-4 accent-sage"
                />
              </div>
              <p className="mt-1.5 text-[11px] text-ash">
                Controls campaign attribution and consultation referral measurement.
              </p>
            </label>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          {customizing ? (
            <button
              type="button"
              onClick={saveCustom}
              className="min-h-[40px] border border-sage bg-sage px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-charcoal hover:bg-cream"
            >
              Save Preferences
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCustomizing(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-cream/25 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-cream hover:border-sage"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Customise Preferences
            </button>
          )}
          <button
            type="button"
            onClick={rejectNonEssential}
            className="min-h-[40px] border border-cream/25 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-cream hover:border-earth-light"
          >
            Reject Non-Essential
          </button>
          <button
            type="button"
            onClick={acceptAll}
            className="min-h-[40px] bg-sage px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-charcoal hover:bg-cream"
          >
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
}

export function CookiePreferencesTrigger() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("va:open-cookie-settings"))}
      className="font-mono text-xs text-ash underline underline-offset-4 transition-colors hover:text-sage"
    >
      Cookie Preferences
    </button>
  );
}
