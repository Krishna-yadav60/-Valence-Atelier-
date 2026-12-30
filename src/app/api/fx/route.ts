import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { getLiveFxRates } from "@/lib/engines/fx";

export async function GET() {
  try {
    const db = await getDb();
    const fx = await getLiveFxRates(db);
    return NextResponse.json(fx, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  } catch {
    return NextResponse.json(
      {
        available: false,
        base: "INR",
        rates: { INR: 1 },
        source: "unavailable",
        rateDate: null,
        fetchedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  }
}
