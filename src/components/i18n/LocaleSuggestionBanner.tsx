"use client";

import { useEffect, useState } from "react";
import { useLocaleCurrency } from "./LocaleCurrencyContext";
import { readStoredConsent } from "@/lib/analytics/ga4";
import { Globe2, X } from "lucide-react";

export function LocaleSuggestionBanner() {
  const { suggestedCountry, country, setCountryAndCurrency, dismissSuggestion } =
    useLocaleCurrency();

  // Show at most one banner at a time: wait until the cookie consent choice
  // has been made before suggesting a display currency.
  const [consentDecided, setConsentDecided] = useState(false);
  useEffect(() => {
    if (readStoredConsent()) setConsentDecided(true);
    const onConsent = () => setConsentDecided(true);
    window.addEventListener("va:consent-changed", onConsent);
    return () => window.removeEventListener("va:consent-changed", onConsent);
  }, []);

  if (!consentDecided || !suggestedCountry || country.alpha2 !== "IN") {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Regional display currency suggestion"
      className="fixed bottom-4 left-4 right-4 z-40 max-w-sm border sm:right-auto border-earth/50 bg-charcoal-deep/95 px-4 py-3 text-xs text-cream shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-start gap-3">
        <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-sage" />
        <div className="flex-1">
          <p className="font-mono text-[11px] text-cream">
            Pricing is shown in our base currency{" "}
            <strong className="text-sage">INR (₹)</strong>.
          </p>
          <p className="mt-1 text-[11px] text-ash">
            Browser locale suggests {suggestedCountry.flag} {suggestedCountry.name} (
            {suggestedCountry.currencyCode}). Switch display currency?
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCountryAndCurrency(
                  suggestedCountry.alpha2,
                  suggestedCountry.currencyCode
                );
                dismissSuggestion();
              }}
              className="bg-sage px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-charcoal hover:bg-cream"
            >
              Show {suggestedCountry.currencyCode}
            </button>
            <button
              type="button"
              onClick={dismissSuggestion}
              className="border border-cream/20 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-ash hover:text-cream"
            >
              Keep INR (₹)
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissSuggestion}
          aria-label="Dismiss region suggestion"
          className="text-ash hover:text-cream"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
