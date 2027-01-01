import { NextResponse } from "next/server";
import { marketPrices } from "@/lib/marketPrices";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await marketPrices(), { headers: { "Access-Control-Allow-Origin": "*" } });
}
