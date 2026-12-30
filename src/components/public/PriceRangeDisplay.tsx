"use client";

import { useLocaleCurrency } from "@/components/i18n/LocaleCurrencyContext";

interface PriceRangeDisplayProps {
  minInr: number;
  maxInr?: number;
  compact?: boolean;
  label?: string;
  variant?: "dark" | "light";
}

export function PriceRangeDisplay({
  minInr,
  maxInr,
  compact = false,
  label = "Indicative Investment",
  variant = "dark",
}: PriceRangeDisplayProps) {
  const { currencyCode, fx, formatFromInr } = useLocaleCurrency();
  const minFmt = formatFromInr(minInr);
  const maxFmt = maxInr !== undefined ? formatFromInr(maxInr) : null;

  const baseRange = maxFmt ? `${minFmt.baseInr} – ${maxFmt.baseInr}` : minFmt.baseInr;
  const convertedRange =
    !minFmt.isInr && minFmt.converted && (!maxFmt || maxFmt.converted)
      ? maxFmt
        ? `${minFmt.converted} – ${maxFmt.converted}`
        : minFmt.converted
      : null;

  const primaryText = variant === "light" ? "text-charcoal" : "text-cream";
  const accentText = variant === "light" ? "text-earth font-semibold" : "text-sage";
  const mutedText = variant === "light" ? "text-charcoal/70" : "text-ash";

  if (compact) {
    return (
      <div className="space-y-0.5">
        <div className={`font-mono text-xs font-semibold ${primaryText}`}>
          {baseRange}{" "}
          <span className={`text-[10px] font-normal ${mutedText}`}>(INR Base)</span>
        </div>
        {convertedRange && (
          <div className={`font-mono text-[10px] ${accentText}`}>
            ≈ {convertedRange} ({currencyCode})
            {fx.rateDate ? ` · ${fx.rateDate}` : ""}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <p className={`font-mono text-[11px] uppercase tracking-[0.18em] ${accentText}`}>
        {label} (Base INR)
      </p>
      <p className={`mt-1 font-display text-2xl font-bold ${primaryText}`}>{baseRange}</p>
      {!minFmt.isInr && (
        <p className={`mt-1 font-mono text-xs ${accentText}`}>
          {convertedRange ? (
            <>
              Approx. {convertedRange} ({currencyCode})
              {fx.rateDate ? ` · Live FX (${fx.rateDate})` : ""}
            </>
          ) : (
            <span className={mutedText}>
              Live {currencyCode} FX unavailable offline — quoted in base INR.
            </span>
          )}
        </p>
      )}
    </div>
  );
}
