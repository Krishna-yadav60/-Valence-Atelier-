"use client";

import { useEffect, useState } from "react";
import { Briefcase, Plus, Trash2 } from "lucide-react";
import { FeedbackBanner } from "@/components/ui/FeedbackBanner";
import type { PortfolioProjectRecord } from "@/lib/types";

export default function AdminPortfolioPage() {
  const [projects, setProjects] = useState<PortfolioProjectRecord[]>([]);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    category: "Website Development",
    industry: "FinTech",
    summary: "",
    challenge: "",
    solution: "",
    techStackText: "Next.js, TypeScript, Three.js, GSAP",
    objectivesText: "Custom conversion architecture, Sub-second load times",
    isDemo: false,
    published: true,
    featured: true,
    accentColor: "#899D73",
    previewTheme: "monolith",
    liveUrl: "",
  });

  const load = async () => {
    const res = await fetch("/api/admin/portfolio");
    if (res.ok) {
      const d = await res.json();
      setProjects(d.projects || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          techStack: form.techStackText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          objectives: form.objectivesText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const d = await res.json();
      if (res.ok) {
        setFeedback({ type: "success", message: `Project "${form.title}" added to portfolio.` });
        setForm({
          ...form,
          title: "",
          subtitle: "",
          summary: "",
          challenge: "",
          solution: "",
          liveUrl: "",
        });
        await load();
      } else {
        setFeedback({ type: "error", message: d.error || "Could not create project." });
      }
    } catch {
      setFeedback({ type: "error", message: "Network error creating project." });
    }
  };

  const toggleFlag = async (
    proj: PortfolioProjectRecord,
    field: "published" | "isDemo" | "featured"
  ) => {
    const current =
      field === "published"
        ? Boolean(proj.published)
        : field === "isDemo"
        ? Boolean(proj.is_demo)
        : Boolean(proj.featured);
    const res = await fetch("/api/admin/portfolio", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: proj.id, [field]: !current }),
    });
    if (res.ok) {
      setFeedback({ type: "success", message: `Updated "${proj.title}".` });
      await load();
    } else {
      setFeedback({ type: "error", message: "Failed to update project." });
    }
  };

  const deleteProject = async (id: string) => {
    const res = await fetch(`/api/admin/portfolio?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setFeedback({ type: "success", message: "Project removed from portfolio." });
      await load();
    } else {
      setFeedback({ type: "error", message: "Failed to delete project." });
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-cream/10 pb-5">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-sage">
          <Briefcase className="h-4 w-4" /> Public Showcase Control
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-cream">
          Portfolio Management
        </h1>
        <p className="mt-1 text-xs text-ash">
          Publish real client engagements or manage demo studio concepts displayed on the
          homepage and /work showcase.
        </p>
      </div>

      {feedback && (
        <FeedbackBanner
          type={feedback.type}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <form
        onSubmit={createProject}
        className="grid gap-4 border border-cream/15 bg-charcoal-deep p-6 text-xs md:grid-cols-2"
      >
        <input
          required
          placeholder="Project Title *"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="border border-cream/20 bg-charcoal px-3 py-2.5 text-cream"
        />
        <input
          required
          placeholder="Editorial Subtitle *"
          value={form.subtitle}
          onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          className="border border-cream/20 bg-charcoal px-3 py-2.5 text-cream"
        />
        <input
          required
          placeholder="Category (e.g. SaaS Platform)"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="border border-cream/20 bg-charcoal px-3 py-2.5 text-cream"
        />
        <input
          required
          placeholder="Industry"
          value={form.industry}
          onChange={(e) => setForm({ ...form, industry: e.target.value })}
          className="border border-cream/20 bg-charcoal px-3 py-2.5 text-cream"
        />
        <textarea
          required
          rows={2}
          placeholder="Project Summary *"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="border border-cream/20 bg-charcoal px-3 py-2.5 text-cream md:col-span-2"
        />
        <input
          placeholder="Tech Stack (comma separated)"
          value={form.techStackText}
          onChange={(e) => setForm({ ...form, techStackText: e.target.value })}
          className="border border-cream/20 bg-charcoal px-3 py-2.5 text-cream"
        />
        <input
          placeholder="Live Project URL (optional)"
          value={form.liveUrl}
          onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
          className="border border-cream/20 bg-charcoal px-3 py-2.5 text-cream"
        />
        <select
          aria-label="Interactive Three.js 3D Experience Theme"
          value={form.previewTheme}
          onChange={(e) => setForm({ ...form, previewTheme: e.target.value })}
          className="border border-cream/20 bg-charcoal px-3 py-2.5 text-cream md:col-span-2"
        >
          <option value="chronograph">3D Theme: Interactive Product Configurator (Chronograph)</option>
          <option value="ledger">3D Theme: SaaS Global Liquidity Sphere (Ledger)</option>
          <option value="telemetry">3D Theme: AI Logistics Terrain & Routes (Telemetry)</option>
          <option value="monolith">3D Theme: Spatial Architecture Monograph (Monolith)</option>
        </select>
        <div className="flex flex-wrap items-center justify-between gap-4 md:col-span-2">
          <div className="flex flex-wrap gap-5 text-cream/85">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isDemo}
                onChange={(e) => setForm({ ...form, isDemo: e.target.checked })}
                className="accent-sage"
              />
              Mark as Demo Concept
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="accent-sage"
              />
              Publish Immediately
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-sage px-5 py-2.5 font-mono text-xs font-semibold uppercase text-charcoal hover:bg-cream"
          >
            <Plus className="h-3.5 w-3.5" /> Add Project
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {projects.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-4 border border-cream/15 bg-charcoal-deep p-5 text-xs"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base font-bold text-cream">
                  {p.title}
                </h3>
                <span className="border border-sage/40 px-2 py-0.5 font-mono text-[10px] text-sage">
                  {p.is_demo ? "Demo Concept" : "Verified Client"}
                </span>
                <span className="border border-cream/15 px-2 py-0.5 font-mono text-[10px] text-ash">
                  {p.published ? "Published" : "Draft"}
                </span>
              </div>
              <p className="mt-1 text-ash">
                {p.category} · {p.industry}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toggleFlag(p, "published")}
                className="border border-cream/20 px-3 py-1.5 font-mono text-[11px] text-cream hover:border-sage"
              >
                {p.published ? "Unpublish" : "Publish"}
              </button>
              <button
                type="button"
                onClick={() => toggleFlag(p, "isDemo")}
                className="border border-cream/20 px-3 py-1.5 font-mono text-[11px] text-cream hover:border-earth-light"
              >
                {p.is_demo ? "Mark as Client Work" : "Mark as Demo"}
              </button>
              <button
                type="button"
                onClick={() => deleteProject(p.id)}
                className="border border-cream/15 p-1.5 text-ash hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
