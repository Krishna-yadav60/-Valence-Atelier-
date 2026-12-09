import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";
import type { PortfolioProjectRecord } from "@/lib/types";

export async function GET() {
  const db = await getDb();
  const projects = await db.queryAll<PortfolioProjectRecord>(
    "SELECT * FROM portfolio_projects ORDER BY sort_order ASC, created_at DESC"
  );
  return NextResponse.json({ projects });
}

const projectSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2),
  subtitle: z.string().min(2),
  category: z.string().min(2),
  industry: z.string().min(2),
  summary: z.string().min(5),
  challenge: z.string().optional().default(""),
  solution: z.string().optional().default(""),
  techStack: z.array(z.string()).default([]),
  objectives: z.array(z.string()).default([]),
  isDemo: z.boolean().default(false),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
  accentColor: z.string().default("#899D73"),
  previewTheme: z
    .enum(["chronograph", "ledger", "telemetry", "monolith"])
    .optional()
    .default("monolith"),
  liveUrl: z.string().optional().default(""),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = projectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project payload" }, { status: 400 });
  }

  const db = await getDb();
  const d = parsed.data;
  const now = new Date().toISOString();
  const id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const slug = `${d.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}-${Date.now().toString().slice(-4)}`;

  await db.execute(
    `INSERT INTO portfolio_projects (
      id, slug, title, subtitle, category, industry, summary, challenge, solution,
      tech_stack_json, objectives_json, metrics_json, is_demo, published, featured,
      accent_color, preview_theme, live_url, sort_order, created_at, updated_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9,
      $10, $11, $12, $13, $14, $15,
      $16, $17, $18, $19, $20, $21
    )`,
    [
      id,
      slug,
      d.title.trim(),
      d.subtitle.trim(),
      d.category.trim(),
      d.industry.trim(),
      d.summary.trim(),
      d.challenge.trim(),
      d.solution.trim(),
      JSON.stringify(d.techStack),
      JSON.stringify(d.objectives),
      JSON.stringify([
        { label: "Status", value: d.isDemo ? "Demo Studio Showcase" : "Client Production" },
        { label: "Industry", value: d.industry.trim() },
      ]),
      d.isDemo ? 1 : 0,
      d.published ? 1 : 0,
      d.featured ? 1 : 0,
      d.accentColor,
      d.previewTheme,
      d.liveUrl.trim(),
      10,
      now,
      now,
    ]
  );

  const project = await db.queryOne<PortfolioProjectRecord>(
    "SELECT * FROM portfolio_projects WHERE id = $1",
    [id]
  );
  revalidatePath("/");
  revalidatePath("/work");
  return NextResponse.json({ project }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const id = String(body.id || "");
  if (!id) {
    return NextResponse.json({ error: "Project id required" }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.queryOne<PortfolioProjectRecord>(
    "SELECT * FROM portfolio_projects WHERE id = $1",
    [id]
  );
  if (!existing) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const now = new Date().toISOString();
  await db.execute(
    `UPDATE portfolio_projects
     SET title = $1, subtitle = $2, category = $3, industry = $4, summary = $5,
         published = $6, featured = $7, is_demo = $8, updated_at = $9
     WHERE id = $10`,
    [
      body.title ?? existing.title,
      body.subtitle ?? existing.subtitle,
      body.category ?? existing.category,
      body.industry ?? existing.industry,
      body.summary ?? existing.summary,
      body.published !== undefined ? (body.published ? 1 : 0) : existing.published,
      body.featured !== undefined ? (body.featured ? 1 : 0) : existing.featured,
      body.isDemo !== undefined ? (body.isDemo ? 1 : 0) : existing.is_demo,
      now,
      id,
    ]
  );

  const project = await db.queryOne<PortfolioProjectRecord>(
    "SELECT * FROM portfolio_projects WHERE id = $1",
    [id]
  );
  revalidatePath("/");
  revalidatePath("/work");
  return NextResponse.json({ project });
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id") || "";
  if (!id) {
    return NextResponse.json({ error: "Project id required" }, { status: 400 });
  }
  const db = await getDb();
  const res = await db.execute("DELETE FROM portfolio_projects WHERE id = $1", [id]);
  revalidatePath("/");
  revalidatePath("/work");
  return NextResponse.json({ deleted: res.changes > 0 });
}
