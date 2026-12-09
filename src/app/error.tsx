"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { STUDIO_CONTACT } from "@/lib/constants/contact";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const email = STUDIO_CONTACT.email;

  return (
    <div className="studio-spotlight flex min-h-screen items-center justify-center bg-charcoal px-6 py-16 text-cream">
      <div className="w-full max-w-xl border border-red-500/35 bg-charcoal-deep p-7 sm:p-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-display text-sm font-bold uppercase tracking-[0.2em] text-cream hover:text-sage"
        >
          <span className="flex h-8 w-8 items-center justify-center border border-earth bg-charcoal text-xs">
            VA
          </span>
          Valence Atelier
        </Link>

        <div className="mt-6 flex items-center gap-2.5 text-red-300">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span className="font-mono text-xs uppercase tracking-[0.18em]">
            Unexpected Application Error
          </span>
        </div>

        <h1 className="mt-3 font-display text-2xl font-bold sm:text-3xl">
          Something interrupted this request.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ash">
          {error?.message || "A temporary rendering or network issue occurred."}
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 bg-sage px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-charcoal hover:bg-cream"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center border border-cream/25 px-6 py-3 font-mono text-xs uppercase tracking-wider text-cream hover:border-sage"
          >
            Back to Home
          </Link>
        </div>

        <p className="mt-6 border-t border-cream/10 pt-4 font-mono text-xs text-ash">
          Persistently failing? Contact{" "}
          <a href={`mailto:${email}`} className="text-sage hover:underline">
            {email}
          </a>
        </p>
      </div>
    </div>
  );
}
