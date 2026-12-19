import { NextRequest, NextResponse } from "next/server";
import { createAffiliate } from "@/lib/affiliates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Form POST from /affiliate. On success, redirects to the new affiliate's
// private stats page (the key in that URL is shown only this once).
export async function POST(req: NextRequest) {
  const f = await req.formData();
  const code = String(f.get("code") ?? "");
  const r = await createAffiliate(code, String(f.get("coin") ?? ""), String(f.get("address") ?? ""));
  if (!r.ok) {
    const u = new URL("/affiliate", req.url);
    u.searchParams.set("error", r.error);
    u.searchParams.set("code", code);
    return NextResponse.redirect(u, 303);
  }
  const u = new URL("/affiliate/stats", req.url);
  u.searchParams.set("key", r.key);
  u.searchParams.set("new", "1");
  return NextResponse.redirect(u, 303);
}
