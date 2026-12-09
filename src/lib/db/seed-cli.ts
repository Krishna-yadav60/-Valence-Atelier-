import { getDb } from "./client";

async function main() {
  const db = await getDb();
  const projects = await db.queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM portfolio_projects"
  );
  const admins = await db.queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM admin_users"
  );
  console.log(
    `Database initialized (${db.dialect}). Admin users: ${admins?.count ?? 0}, Portfolio items: ${projects?.count ?? 0}`
  );
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
