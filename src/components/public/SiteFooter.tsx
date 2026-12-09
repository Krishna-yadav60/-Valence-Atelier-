import Link from "next/link";
import { STUDIO_CONTACT, formatTelHref } from "@/lib/constants/contact";
import { GLOBAL_MARKETS } from "@/lib/constants/markets";

export function SiteFooter() {
  const email = STUDIO_CONTACT.email;
  const whatsapp = STUDIO_CONTACT.whatsapp;
  const phone = STUDIO_CONTACT.phone;

  return (
    <footer className="border-t border-cream/15 bg-charcoal text-cream">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-6 md:py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-5">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 text-cream transition-opacity hover:opacity-90"
            >
              <span className="flex h-9 w-9 items-center justify-center border border-earth bg-charcoal-deep font-display text-sm font-bold tracking-wider text-cream transition-colors group-hover:border-sage">
                VA
              </span>
              <div className="leading-none">
                <span className="block font-display text-sm font-bold uppercase tracking-[0.2em]">
                  Valence Atelier
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-sage">
                  Worldwide Studio
                </span>
              </div>
            </Link>
            <h2 className="mt-5 font-display text-2xl font-bold leading-tight tracking-editorial sm:text-3xl md:text-4xl">
              Your vision. Our creativity.{" "}
              <span className="font-serif font-normal italic text-earth-light">
                Technology built around your business.
              </span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ash">
              Bespoke websites, web & mobile applications, SaaS platforms, and intelligent
              automation crafted without predefined templates for ambitious organizations
              worldwide.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 font-mono text-xs">
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-[40px] items-center border border-cream/20 px-4 py-2 text-cream transition-colors hover:border-sage hover:text-sage"
              >
                {email}
              </a>
              <a
                href={formatTelHref(phone)}
                className="inline-flex min-h-[40px] items-center border border-earth/50 px-4 py-2 text-cream transition-colors hover:border-sage hover:text-sage"
              >
                {phone}
              </a>
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center border border-sage/40 px-4 py-2 text-sage transition-colors hover:bg-sage hover:text-charcoal"
                >
                  WhatsApp Direct
                </a>
              )}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-ash">
                Studio
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream/85">
                <li>
                  <Link href="/services" className="hover:text-sage">
                    All Services
                  </Link>
                </li>
                <li>
                  <Link href="/work" className="hover:text-sage">
                    Selected Work
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-sage">
                    Philosophy & Process
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-sage">
                    Start Your Project
                  </Link>
                </li>
                <li>
                  <Link href="/admin" className="hover:text-sage">
                    Lead Intelligence Admin
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-ash">
                Global Specialties
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream/85">
                <li>
                  <Link href="/services/custom-website-development" className="hover:text-sage">
                    Custom Website Dev
                  </Link>
                </li>
                <li>
                  <Link href="/services/ecommerce-development" className="hover:text-sage">
                    E-commerce Platforms
                  </Link>
                </li>
                <li>
                  <Link href="/services/web-application-development" className="hover:text-sage">
                    Web Applications
                  </Link>
                </li>
                <li>
                  <Link href="/services/mobile-app-development" className="hover:text-sage">
                    Mobile Apps (iOS & Android)
                  </Link>
                </li>
                <li>
                  <Link href="/services/us-businesses" className="hover:text-sage">
                    US Enterprise Solutions
                  </Link>
                </li>
                <li>
                  <Link href="/services/uk-businesses" className="hover:text-sage">
                    UK Digital Engineering
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-ash">
                Markets & Currencies
              </h3>
              <ul className="mt-4 space-y-1.5 font-mono text-xs text-cream/75">
                {GLOBAL_MARKETS.slice(0, 7).map((m) => (
                  <li key={m.code} className="flex justify-between border-b border-cream/5 pb-1">
                    <span>{m.name}</span>
                    <span className="text-sage">{m.currency}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-cream/10 pt-8 font-mono text-xs text-ash sm:flex-row sm:items-center">
          <p>© {new Date().getUTCFullYear()} Valence Atelier. Custom Digital Engineering.</p>
          <p>Built for US · UK · CA · AU · EU · UAE · SG · Global Markets</p>
        </div>
      </div>
    </footer>
  );
}
