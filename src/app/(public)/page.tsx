import { HomeClient } from "@/components/public/HomeClient";
import { getDb } from "@/lib/db/client";
import type { PortfolioProjectRecord } from "@/lib/types";

export const revalidate = 60;

export default async function HomePage() {
  const db = await getDb();
  const projects = await db.queryAll<PortfolioProjectRecord>(
    "SELECT * FROM portfolio_projects WHERE published = 1 ORDER BY sort_order ASC, created_at DESC LIMIT 6"
  );

  return <HomeClient featuredProjects={projects} />;
}
