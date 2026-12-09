"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Box, ExternalLink, Maximize2, X } from "lucide-react";
import {
  WORK_3D_LABELS,
  resolveWork3DTheme,
  type Work3DTheme,
} from "@/components/three/WorkShowcase3D";
import type { PortfolioProjectRecord } from "@/lib/types";

const WorkShowcase3D = dynamic(
  () => import("@/components/three/WorkShowcase3D").then((m) => m.WorkShowcase3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center border border-cream/15 bg-charcoal font-mono text-xs text-ash">
        Initializing Three.js 3D Viewport...
      </div>
    ),
  }
);

const FILTER_OPTIONS: { id: "all" | Work3DTheme; label: string }[] = [
  { id: "all", label: "All 3D Showcases" },
  { id: "chronograph", label: "3D Product Configurator" },
  { id: "ledger", label: "3D SaaS Network" },
  { id: "telemetry", label: "3D AI Terrain" },
  { id: "monolith", label: "3D Spatial Architecture" },
];

export function WorkGalleryClient({
  projects,
}: {
  projects: PortfolioProjectRecord[];
}) {
  const [activeThemeFilter, setActiveThemeFilter] = useState<"all" | Work3DTheme>("all");
  const [inspectingProject, setInspectingProject] = useState<PortfolioProjectRecord | null>(
    null
  );

  useEffect(() => {
    if (!inspectingProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectingProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectingProject]);

  const filteredProjects = projects.filter((p) => {
    if (activeThemeFilter === "all") return true;
    return resolveWork3DTheme(p.preview_theme) === activeThemeFilter;
  });

  const inspectingTheme = inspectingProject
    ? resolveWork3DTheme(inspectingProject.preview_theme)
    : "monolith";

  return (
    <>
      {/* 3D Experience Archetype Filter Bar */}
      <div className="mt-8 flex flex-wrap items-center gap-2 border-b border-cream/10 pb-6">
        <span className="mr-2 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ash">
          <Box className="h-3.5 w-3.5 text-sage" /> Filter 3D Experience:
        </span>
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setActiveThemeFilter(opt.id)}
            className={`border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
              activeThemeFilter === opt.id
                ? "border-sage bg-sage text-charcoal font-semibold"
                : "border-cream/20 bg-charcoal-deep text-cream/80 hover:border-sage"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Interactive 3D Showcase Cards */}
      <div className="mt-10 space-y-12">
        {filteredProjects.map((proj, idx) => {
          const theme = resolveWork3DTheme(proj.preview_theme);
          const themeInfo = WORK_3D_LABELS[theme];
          const techStack: string[] = (() => {
            try {
              return JSON.parse(proj.tech_stack_json || "[]");
            } catch {
              return [];
            }
          })();
          const objectives: string[] = (() => {
            try {
              return JSON.parse(proj.objectives_json || "[]");
            } catch {
              return [];
            }
          })();

          return (
            <article
              key={proj.id}
              className="grid gap-8 border border-cream/15 bg-charcoal-deep p-6 sm:p-8 lg:grid-cols-12 lg:p-10"
            >
              {/* Left Column: Live Three.js Interactive Viewport */}
              <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-ash">
                    0{idx + 1} · {proj.industry}
                  </span>
                  <span className="border border-sage/50 bg-charcoal/80 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-sage">
                    {proj.is_demo ? "Demo Studio Concept" : "Verified Client Build"}
                  </span>
                </div>

                <WorkShowcase3D
                  theme={theme}
                  accentColor={proj.accent_color || "#899D73"}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 border border-cream/10 bg-charcoal px-4 py-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-earth-light">
                      {proj.category}
                    </p>
                    <p className="mt-0.5 text-xs text-ash">{themeInfo.websiteType}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectingProject(proj)}
                    className="inline-flex items-center gap-1.5 border border-sage/50 bg-sage/10 px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider text-sage transition-colors hover:bg-sage hover:text-charcoal"
                  >
                    <Maximize2 className="h-3 w-3" /> Open Full 3D Lab
                  </button>
                </div>
              </div>

              {/* Right Column: Engineering Details & Objectives */}
              <div className="flex flex-col justify-between lg:col-span-7">
                <div className="space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-cream sm:text-3xl">
                      {proj.title}
                    </h2>
                    <p className="mt-1 font-serif text-lg italic text-earth-light">
                      {proj.subtitle}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-cream/90 sm:text-base">
                    {proj.summary}
                  </p>

                  <div className="grid gap-5 border-t border-cream/10 pt-5 sm:grid-cols-2">
                    <div>
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-earth-light">
                        Architectural Challenge
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ash">
                        {proj.challenge || "Bespoke digital alignment around business goals."}
                      </p>
                    </div>
                    <div>
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-sage">
                        Engineered Solution
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-cream/80">
                        {proj.solution || "Custom full-stack architecture built without templates."}
                      </p>
                    </div>
                  </div>

                  {objectives.length > 0 && (
                    <div>
                      <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-ash">
                        Project Objectives
                      </h3>
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {objectives.map((obj) => (
                          <li
                            key={obj}
                            className="flex items-start gap-2 text-xs text-cream/80"
                          >
                            <span className="mt-1 h-1.5 w-1.5 shrink-0 bg-sage" />
                            <span>{obj}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-5">
                  <div className="flex flex-wrap gap-1.5">
                    {techStack.map((tech) => (
                      <span
                        key={tech}
                        className="border border-cream/15 px-2.5 py-1 font-mono text-[11px] text-cream/75"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {proj.live_url && (
                      <a
                        href={proj.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-cream hover:text-sage"
                      >
                        Live Site <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    <Link
                      href={`/contact?type=${encodeURIComponent(proj.category)}`}
                      className="inline-flex items-center gap-2 bg-earth px-4 py-2 font-mono text-xs uppercase tracking-wider text-cream transition-colors hover:bg-sage hover:text-charcoal"
                    >
                      Build Similar <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Full-Screen Interactive 3D Lab Modal */}
      {inspectingProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Interactive 3D Lab: ${inspectingProject.title}`}
          onClick={() => setInspectingProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl border border-sage/40 bg-charcoal-deep p-5 text-cream sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-cream/10 pb-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-sage">
                  Interactive 3D Website Inspection ·{" "}
                  {WORK_3D_LABELS[inspectingTheme].badge}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-cream">
                  {inspectingProject.title}
                </h2>
                <p className="text-xs text-ash">
                  Drag anywhere on the canvas to orbit in 3D space or toggle materials,
                  wireframes, and modes below.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingProject(null)}
                aria-label="Close 3D Lab Modal"
                className="border border-cream/20 p-2 text-cream hover:border-sage hover:text-sage"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <WorkShowcase3D
                theme={inspectingTheme}
                accentColor={inspectingProject.accent_color || "#899D73"}
                heightClass="h-[360px] sm:h-[440px]"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-cream/10 pt-4">
              <p className="max-w-xl text-xs text-cream/80">
                {inspectingProject.solution || inspectingProject.summary}
              </p>
              <Link
                href={`/contact?type=${encodeURIComponent(inspectingProject.category)}`}
                onClick={() => setInspectingProject(null)}
                className="inline-flex items-center gap-2 bg-sage px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-charcoal hover:bg-cream"
              >
                Commission Similar 3D Build <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
