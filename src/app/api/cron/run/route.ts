import { NextResponse, type NextRequest } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { runDueSchedules } from "@/lib/engines/scheduler";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET?.trim();
  const session = await getAdminSessionFromRequest(req);

  const authorizedBySecret =
    Boolean(cronSecret) && authHeader === `Bearer ${cronSecret}`;

  if (!session && !authorizedBySecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = await getDb();
    const results = await runDueSchedules(db);
    return NextResponse.json({ ok: true, executed: results.length, results });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Cron execution failed" },
      { status: 500 }
    );
  }
}
