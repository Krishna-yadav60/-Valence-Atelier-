import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import type { PortfolioProjectRecord } from "@/lib/types";

export async function GET() {
  try {
    const db = await getDb();
    const projects = await db.queryAll<PortfolioProjectRecord>(
      "SELECT * FROM portfolio_projects WHERE published = 1 ORDER BY sort_order ASC, created_at DESC"
    );
    return NextResponse.json({ projects });
  } catch (err) {
    console.error("Portfolio GET error:", err);
    return NextResponse.json({ projects: [] }, { status: 500 });
  }
}
