import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, Mail, Phone } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { STUDIO_CONTACT, formatTelHref } from "@/lib/constants/contact";

export default function NotFoundPage() {
  const email = STUDIO_CONTACT.email;
  const phone = STUDIO_CONTACT.phone;

  return (
    <div className="studio-spotlight flex min-h-screen flex-col justify-between bg-charcoal text-cream">
      {/* Top Bar with Clickable Logo */}
      <header className="border-b border-cream/10 px-6 py-5 lg:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link
            href="/"
            className="group inline-flex items-center gap-3 text-cream transition-opacity hover:opacity-90"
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

          <Link
            href="/contact"
            className="border border-sage/60 bg-sage/10 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-cream transition-colors hover:bg-sage hover:text-charcoal"
          >
            Start Project
          </Link>
        </div>
      </header>

      {/* Main Editorial 404 Stage */}
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16 lg:px-10">
        <div className="border border-cream/15 bg-charcoal-deep/90 p-7 sm:p-12">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-sage">
            <Compass className="h-4 w-4" /> Error 404 · Route Not Found
          </p>

          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="font-display text-7xl font-extrabold leading-none tracking-editorial text-earth-light sm:text-8xl">
                404
              </div>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-editorial text-cream sm:text-5xl">
                This coordinate does not exist{" "}
                <span className="font-serif font-normal italic text-sage">
                  in our studio map.
                </span>
              </h1>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-cream/80 sm:text-base">
            The page you requested may have moved, been renamed, or never existed. Return
            to our flagship studio or jump directly to our disciplines, selected work, or
            project intake desk.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2.5 bg-sage px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-charcoal transition-colors hover:bg-cream"
            >
              <ArrowLeft className="h-4 w-4" /> Return Home
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center justify-center gap-2 border border-cream/25 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-cream transition-colors hover:border-sage hover:text-sage"
            >
              Explore Services <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/work"
              className="inline-flex items-center justify-center gap-2 border border-cream/25 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-cream transition-colors hover:border-sage hover:text-sage"
            >
              Selected Work
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 border border-earth/60 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-earth-light transition-colors hover:bg-earth hover:text-cream"
            >
              Start Your Project
            </Link>
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-cream/10 pt-6 font-mono text-xs text-ash sm:flex-row sm:items-center sm:justify-between">
            <span>Need direct assistance?</span>
            <div className="flex flex-wrap gap-4">
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-2 text-cream hover:text-sage"
              >
                <Mail className="h-3.5 w-3.5 text-sage" /> {email}
              </a>
              <a
                href={formatTelHref(phone)}
                className="inline-flex items-center gap-2 text-cream hover:text-sage"
              >
                <Phone className="h-3.5 w-3.5 text-sage" /> {phone}
              </a>
              <a
                href={STUDIO_CONTACT.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-earth-light hover:text-sage"
              >
                Instagram (@valence.digital_)
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
