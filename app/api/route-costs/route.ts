import { NextResponse } from "next/server";
import { computeRouteCosts } from "@/lib/routeCosts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Live "what does each route cost right now" table for the homepage.
// Cached by Vercel's network for 5 minutes (s-maxage), so every visitor in
// that window shares one result and providers see only a couple of quote
// requests per 5 minutes, whatever the traffic. ?debug=1 adds prices, errors
// and each route's fee breakdown.

export async function GET(req: Request) {
  const debug = new URL(req.url).searchParams.get("debug") === "1";
  try {
    const r = await computeRouteCosts();
    return NextResponse.json(
      {
        updatedAt: r.updatedAt,
        amount: r.amount,
        costs: r.costs,
        ...(debug ? { prices: r.prices, errors: r.errors, breakdown: r.breakdown } : {}),
      },
      { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Route costs are unavailable right now." },
      { status: 503, headers: { "Cache-Control": "public, s-maxage=60" } }
    );
  }
}
