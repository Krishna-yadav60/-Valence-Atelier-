"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { CountrySelector } from "@/components/i18n/CountrySelector";
import { useLocaleCurrency } from "@/components/i18n/LocaleCurrencyContext";
import { BrandMark } from "@/components/ui/BrandMark";

const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/checkout", label: "Checkout" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { country, setCountryAndCurrency } = useLocaleCurrency();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-cream/10 bg-charcoal/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="group flex items-center gap-3 text-cream transition-opacity hover:opacity-90"
        >
          <BrandMark className="h-9 w-9" />
          <div className="leading-none">
            <span className="block font-display text-sm font-bold uppercase tracking-[0.2em]">
              Valence Atelier
            </span>
            <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ash">
              Global Digital Studio
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-mono text-xs uppercase tracking-[0.18em] transition-colors ${
                  active ? "text-sage" : "text-cream/80 hover:text-cream"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/admin"
            className="font-mono text-[11px] uppercase tracking-[0.16em] text-ash transition-colors hover:text-cream"
          >
            Platform
          </Link>
          <CountrySelector
            compact
            valueAlpha2={country.alpha2}
            onSelect={(c) => setCountryAndCurrency(c.alpha2, c.currencyCode)}
            id="header-country-selector"
          />
          <Link
            href="/contact"
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap border border-sage/70 bg-sage px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-charcoal transition-all duration-200 hover:-translate-y-0.5 hover:bg-cream"
          >
            Start Your Project <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          className="inline-flex h-11 w-11 items-center justify-center border border-cream/20 text-cream transition-colors hover:border-sage lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          aria-label="Mobile Navigation"
          className="border-t border-cream/10 bg-charcoal-deep px-6 py-6 lg:hidden"
        >
          <div className="flex flex-col gap-4">
            <CountrySelector
              compact
              label="Market & Currency (195 Countries)"
              valueAlpha2={country.alpha2}
              onSelect={(c) => setCountryAndCurrency(c.alpha2, c.currencyCode)}
              id="mobile-country-selector"
            />
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] items-center border-b border-cream/10 pb-2 font-display text-xl uppercase tracking-wide text-cream"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="mt-1 inline-flex min-h-[44px] items-center justify-center gap-2 bg-sage px-5 py-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal"
            >
              Start Your Project <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact?consultation=1"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-[44px] items-center justify-center border border-earth/50 px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-cream"
            >
              Book a Free Consultation
            </Link>
            <Link
              href="/admin"
              onClick={() => setOpen(false)}
              className="pt-1 font-mono text-xs uppercase tracking-[0.18em] text-sage"
            >
              Lead Intelligence Platform →
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
