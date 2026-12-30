import fs from "node:fs";
import path from "node:path";
import type { DbClient } from "./client";

const BACKUP_TABLES = [
  "inquiries",
  "leads",
  "website_audits",
  "lead_communications",
  "outreach_drafts",
  "portfolio_projects",
  "automation_schedules",
  "payment_orders",
  "payment_transactions",
  "agency_settings",
] as const;

export function getPrivateBackupDir(customDir?: string): string {
  return customDir || path.resolve(process.cwd(), "data", "backups");
}

export async function createDatabaseBackup(
  db: DbClient,
  options?: { backupDir?: string; maxRetained?: number }
): Promise<{
  filePath: string;
  fileName: string;
  createdAt: string;
  counts: Record<string, number>;
}> {
  const dir = getPrivateBackupDir(options?.backupDir);
  fs.mkdirSync(dir, { recursive: true });

  const createdAt = new Date().toISOString();
  const safeStamp = createdAt.replace(/[:.]/g, "-");
  const fileName = `valence-backup-${safeStamp}.json`;
  const filePath = path.join(dir, fileName);

  const tables: Record<string, Record<string, unknown>[]> = {};
  const counts: Record<string, number> = {};

  for (const table of BACKUP_TABLES) {
    const rows = await db.queryAll<Record<string, unknown>>(`SELECT * FROM ${table}`);
    tables[table] = rows;
    counts[table] = rows.length;
  }

  fs.writeFileSync(
    filePath,
    JSON.stringify({ version: 1, createdAt, dialect: db.dialect, tables }, null, 2),
    "utf8"
  );

  // Retention pruning
  const maxRetained = options?.maxRetained ?? 14;
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.startsWith("valence-backup-") && f.endsWith(".json"))
    .sort()
    .reverse();

  for (const oldFile of files.slice(maxRetained)) {
    try {
      fs.unlinkSync(path.join(dir, oldFile));
    } catch {
      // ignore locked file during cleanup
    }
  }

  return { filePath, fileName, createdAt, counts };
}

export async function restoreDatabaseBackup(
  db: DbClient,
  backupFilePath: string
): Promise<{ restoredCounts: Record<string, number> }> {
  const raw = fs.readFileSync(backupFilePath, "utf8");
  const parsed = JSON.parse(raw) as {
    tables?: Record<string, Record<string, unknown>[]>;
  };
  if (!parsed.tables) {
    throw new Error("Invalid backup archive structure.");
  }

  const restoredCounts: Record<string, number> = {};

  for (const table of BACKUP_TABLES) {
    const rows = parsed.tables[table] || [];
    let restored = 0;

    for (const row of rows) {
      const cols = Object.keys(row).filter((k) => /^[a-z0-9_]+$/i.test(k));
      if (cols.length === 0) continue;

      const placeholders = cols.map((_, idx) => `$${idx + 1}`).join(", ");
      const values = cols.map((c) => {
        const val = row[c];
        if (val === undefined) return null;
        return val as string | number | boolean | null;
      });

      const conflictCol = table === "agency_settings" ? "key" : "id";
      const updates = cols
        .filter((c) => c !== conflictCol)
        .map((c) => `${c} = excluded.${c}`)
        .join(", ");

      await db.execute(
        `INSERT INTO ${table} (${cols.join(", ")}) VALUES (${placeholders})
         ON CONFLICT(${conflictCol}) DO UPDATE SET ${updates}`,
        values
      );
      restored++;
    }
    restoredCounts[table] = restored;
  }

  return { restoredCounts };
}
