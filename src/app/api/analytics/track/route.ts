import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db/client";

const trackSchema = z.object({
  eventType: z.enum(["page_view", "estimator_calculated", "cta_click", "inquiry_started"]),
  path: z.string().max(240),
  country: z.string().max(80).optional().default(""),
  referrer: z.string().max(300).optional().default(""),
  metadata: z.record(z.unknown()).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const db = await getDb();
    await db.execute(
      `INSERT INTO analytics_events (id, event_type, path, country, referrer, metadata_json, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        parsed.data.eventType,
        parsed.data.path,
        parsed.data.country,
        parsed.data.referrer,
        JSON.stringify(parsed.data.metadata || {}),
        new Date().toISOString(),
      ]
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
