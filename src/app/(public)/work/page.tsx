import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { WorkGalleryClient } from "@/components/public/WorkGalleryClient";
import { getDb } from "@/lib/db/client";
import type { PortfolioProjectRecord } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Real work by Valence Atelier: a live demo website for Cafe Palette, Indore and a Foodman restaurant website showcase, plus clearly labeled 3D studio concepts.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const db = await getDb();
  const projects = await db.queryAll<PortfolioProjectRecord>(
    "SELECT * FROM portfolio_projects WHERE published = 1 ORDER BY sort_order ASC, created_at DESC"
  );

  return (
    <div className="bg-charcoal pt-28 pb-20 text-cream sm:pb-24">
      <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-cream/15 pb-10 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-sage">
              Selected Work · Real Builds & Concepts
            </p>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-editorial sm:text-4xl md:text-6xl">
              Work We Have{" "}
              <span className="font-serif font-normal italic text-earth-light">
                Actually Built
              </span>
            </h1>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-ash">
            Start with real work: a live demo website we built for Cafe Palette in
            Indore and our Foodman restaurant website showcase. Below that, pieces
            marked <span className="text-sage">Demo Studio Concept</span> are studio
            concepts, labeled as such.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="border border-sage/40 bg-charcoal-deep p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs text-earth-light">Cafe · Indore</span>
              <span className="border border-sage/50 bg-sage/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-sage">
                Demo Website We Built
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-cream sm:text-3xl">
              Cafe Palette — Demo Website
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/80">
              A complete demo website we built for Cafe Palette in Indore to show what
              their online presence could look like: a 186-item digital menu, QR-menu
              browsing, and an ordering flow. This is a demo we created to pitch the
              idea, not a paid client project, so there is no testimonial attached.
            </p>
            <a
              href="https://demo2-pi-lemon.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-sage hover:text-cream"
            >
              View Live Demo <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </article>
          <article className="border border-cream/15 bg-charcoal-deep p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-xs text-earth-light">Restaurant Website</span>
              <span className="border border-earth/50 bg-earth/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-earth-light">
                Website Showcase
              </span>
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold text-cream sm:text-3xl">
              Foodman — Restaurant Website
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-cream/80">
              A restaurant website design we built and showcased for Foodman, with a
              bold menu-led layout made to look premium on a large screen and stay easy
              to browse on mobile.
            </p>
            <Link
              href="/contact?type=Website%20Development"
              className="mt-5 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-sage hover:text-cream"
            >
              Build One Like This <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </article>
        </div>

        <h2 className="mt-16 font-display text-2xl font-bold text-cream sm:text-3xl">
          Studio Concepts{" "}
          <span className="font-serif font-normal italic text-earth-light">
            (labeled demos)
          </span>
        </h2>
        <WorkGalleryClient projects={projects} />
      </div>
    </div>
  );
}
