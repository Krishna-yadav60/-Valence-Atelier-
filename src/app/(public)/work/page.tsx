import type { Metadata } from "next";
import { WorkGalleryClient } from "@/components/public/WorkGalleryClient";
import { getDb } from "@/lib/db/client";
import type { PortfolioProjectRecord } from "@/lib/types";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Selected Work & Interactive 3D Showcases",
  description:
    "Explore interactive Three.js 3D website examples and custom engineering concepts across e-commerce configurators, SaaS networks, AI telemetry, and spatial architecture.",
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
              Interactive 3D Portfolio & Architectural Concepts
            </p>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-editorial sm:text-4xl md:text-6xl">
              Selected{" "}
              <span className="font-serif font-normal italic text-earth-light">
                3D Digital Works
              </span>
            </h1>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-ash">
            Drag to orbit any live Three.js viewport below or launch the Full 3D Lab to
            inspect real-world 3D website architectures. Showcases marked{" "}
            <span className="text-sage">Demo Studio Concept</span> demonstrate our
            custom WebGL capabilities transparently.
          </p>
        </div>

        <WorkGalleryClient projects={projects} />
      </div>
    </div>
  );
}
