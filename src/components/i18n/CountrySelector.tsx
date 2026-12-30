"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Globe2, Search, X } from "lucide-react";
import {
  COUNTRIES_195,
  type Country195Record,
} from "@/lib/constants/countries-195";

interface CountrySelectorProps {
  valueAlpha2: string;
  onSelect: (country: Country195Record) => void;
  compact?: boolean;
  label?: string;
  id?: string;
}

export function CountrySelector({
  valueAlpha2,
  onSelect,
  compact = false,
  label,
  id = "country-selector-button",
}: CountrySelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () =>
      COUNTRIES_195.find(
        (c) => c.alpha2 === valueAlpha2.toUpperCase()
      ) || COUNTRIES_195.find((c) => c.alpha2 === "IN")!,
    [valueAlpha2]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES_195;
    return COUNTRIES_195.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.alpha2.toLowerCase().includes(q) ||
        c.alpha3.toLowerCase().includes(q) ||
        c.currencyCode.toLowerCase().includes(q) ||
        c.currencyName.toLowerCase().includes(q) ||
        c.callingCode.includes(q)
    );
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => searchRef.current?.focus(), 20);
    const onOutside = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && filtered[activeIndex]) {
      e.preventDefault();
      onSelect(filtered[activeIndex]);
      setOpen(false);
      setQuery("");
    }
  };

  return (
    <div ref={rootRef} className="relative">
      {label && (
        <label
          htmlFor={id}
          className="mb-2 block font-mono text-xs uppercase tracking-wider text-ash"
        >
          {label}
        </label>
      )}

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label || `Country and currency selector (${selected.name} ${selected.currencyCode})`}
        onClick={() => setOpen((v) => !v)}
        className={
          compact
            ? "inline-flex min-h-[38px] items-center gap-1.5 border border-cream/20 bg-charcoal-deep px-2.5 py-1.5 font-mono text-[11px] text-cream transition-colors hover:border-sage"
            : "flex min-h-[46px] w-full items-center justify-between gap-2 border border-cream/20 bg-charcoal px-4 py-3 text-left text-sm text-cream transition-colors hover:border-sage focus:border-sage focus:outline-none"
        }
      >
        <span className="flex min-w-0 items-center gap-2 truncate">
          <span aria-hidden="true">{selected.flag}</span>
          {compact ? (
            <span className="truncate">
              {selected.alpha2} · {selected.currencyCode} ({selected.currencySymbol})
            </span>
          ) : (
            <span className="truncate">
              {selected.name} — {selected.currencyName} ({selected.currencyCode}{" "}
              {selected.currencySymbol})
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-ash transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          onKeyDown={handleKeyDown}
          className={`z-[70] mt-1.5 border border-sage/40 bg-[#0D0D0A] shadow-2xl ${
            compact
              ? "fixed left-4 right-4 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-full sm:w-[340px]"
              : "absolute left-0 right-0 top-full"
          }`}
        >
          <div className="flex items-center gap-2 border-b border-cream/15 px-3 py-2.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-sage" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 195 countries or currency (e.g. India, USD, EUR)..."
              aria-label="Search country or currency"
              className="w-full bg-transparent text-xs text-cream placeholder:text-ash focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="p-0.5 text-ash hover:text-cream"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <ul
            role="listbox"
            aria-label="195 Sovereign Countries"
            className="max-h-72 overflow-y-auto divide-y divide-cream/5 text-xs"
          >
            {filtered.length === 0 ? (
              <li className="px-4 py-6 text-center text-ash">
                No matching UN country found for &ldquo;{query}&rdquo;.
              </li>
            ) : (
              filtered.map((item, idx) => {
                const isSelected = item.alpha2 === selected.alpha2;
                const isActive = idx === activeIndex;
                return (
                  <li key={item.alpha2} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelect(item);
                        setOpen(false);
                        setQuery("");
                      }}
                      className={`flex min-h-[42px] w-full items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors ${
                        isSelected
                          ? "bg-sage/15 text-sage font-medium"
                          : isActive
                          ? "bg-charcoal-deep text-cream"
                          : "text-cream/85 hover:bg-charcoal-deep"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span aria-hidden="true" className="shrink-0 text-sm">
                          {item.flag}
                        </span>
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-earth-light">
                        {item.currencyCode} {item.currencySymbol} · {item.callingCode}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          <div className="flex items-center justify-between border-t border-cream/10 bg-charcoal px-3 py-1.5 font-mono text-[10px] text-ash">
            <span className="inline-flex items-center gap-1">
              <Globe2 className="h-3 w-3 text-sage" /> {filtered.length} / 195 UN Countries
            </span>
            <span>Base: INR (₹)</span>
          </div>
        </div>
      )}
    </div>
  );
}
