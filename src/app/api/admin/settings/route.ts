import fs from "node:fs";
import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/session";
import { createDatabaseBackup, getPrivateBackupDir } from "@/lib/db/backup";
import { getDb } from "@/lib/db/client";
import { hashPassword, verifyPassword } from "@/lib/db/seed";

export async function GET(req: NextRequest) {
  const db = await getDb();
  const exportMode = req.nextUrl.searchParams.get("export") === "backup";

  if (exportMode) {
    const [leads, audits, inquiries, projects, schedules, drafts, settings] =
      await Promise.all([
        db.queryAll("SELECT * FROM leads"),
        db.queryAll("SELECT * FROM website_audits"),
        db.queryAll("SELECT * FROM inquiries"),
        db.queryAll("SELECT * FROM portfolio_projects"),
        db.queryAll("SELECT * FROM automation_schedules"),
        db.queryAll("SELECT * FROM outreach_drafts"),
        db.queryAll("SELECT * FROM agency_settings"),
      ]);

    const backup = {
      exportedAt: new Date().toISOString(),
      dialect: db.dialect,
      data: { leads, audits, inquiries, projects, schedules, drafts, settings },
    };

    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="valence-backup-${new Date()
          .toISOString()
          .slice(0, 10)}.json"`,
      },
    });
  }

  const [settingsRows, notifications, session, paymentOrders] = await Promise.all([
    db.queryAll<{ key: string; value: string }>("SELECT key, value FROM agency_settings"),
    db.queryAll("SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT 30"),
    getAdminSession(),
    db.queryAll("SELECT order_code, package_name, base_amount_inr, transaction_currency, transaction_amount, gateway, gateway_mode, status, created_at FROM payment_orders ORDER BY created_at DESC LIMIT 20"),
  ]);

  let backups: string[] = [];
  try {
    const dir = getPrivateBackupDir();
    if (fs.existsSync(dir)) {
      backups = fs
        .readdirSync(dir)
        .filter((f) => f.startsWith("valence-backup-") && f.endsWith(".json"))
        .sort()
        .reverse();
    }
  } catch {
    backups = [];
  }

  const settings: Record<string, string> = {};
  for (const row of settingsRows) settings[row.key] = row.value;

  return NextResponse.json({
    settings,
    notifications,
    admin: session,
    dbDialect: db.dialect,
    backups,
    paymentOrders,
  });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const db = await getDb();
  const now = new Date().toISOString();

  if (body.action === "update_settings" && body.settings) {
    for (const [key, val] of Object.entries(body.settings as Record<string, string>)) {
      const existing = await db.queryOne<{ key: string }>(
        "SELECT key FROM agency_settings WHERE key = $1",
        [key]
      );
      if (existing) {
        await db.execute(
          "UPDATE agency_settings SET value = $1, updated_at = $2 WHERE key = $3",
          [String(val), now, key]
        );
      } else {
        await db.execute(
          "INSERT INTO agency_settings (key, value, updated_at) VALUES ($1, $2, $3)",
          [key, String(val), now]
        );
      }
    }
    return NextResponse.json({ ok: true });
  }

  if (body.action === "create_backup") {
    const backup = await createDatabaseBackup(db);
    return NextResponse.json({ ok: true, fileName: backup.fileName, counts: backup.counts });
  }

  if (body.action === "mark_notifications_read") {
    await db.execute("UPDATE admin_notifications SET is_read = 1");
    return NextResponse.json({ ok: true });
  }

  if (body.action === "change_password") {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { currentPassword, newPassword } = body as {
      currentPassword?: string;
      newPassword?: string;
    };
    if (!currentPassword || !newPassword || newPassword.length < 8) {
      return NextResponse.json(
        { error: "New password must be at least 8 characters." },
        { status: 400 }
      );
    }
    const admin = await db.queryOne<{ id: string; password_hash: string }>(
      "SELECT id, password_hash FROM admin_users WHERE id = $1",
      [session.sub]
    );
    if (!admin || !verifyPassword(currentPassword, admin.password_hash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 403 }
      );
    }
    await db.execute(
      "UPDATE admin_users SET password_hash = $1, updated_at = $2 WHERE id = $3",
      [hashPassword(newPassword), now, admin.id]
    );
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
