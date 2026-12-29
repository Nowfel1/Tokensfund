import { NextRequest, NextResponse } from "next/server";
import { recordPayout, setActive, setApproved, isApproved, cleanCode } from "@/lib/affiliates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Admin form actions for /admin/affiliates: record a payout, pause or
// resume a code. Plain form POSTs that redirect back to the admin page.
export async function POST(req: NextRequest) {
  const f = await req.formData();
  const key = String(f.get("key") ?? "");
  const password = process.env.ADMIN_PASSWORD;
  if (!password || key !== password) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const back = new URL("/admin/affiliates", req.url);
  back.searchParams.set("key", key);
  const code = cleanCode(f.get("code"));
  if (!code) {
    back.searchParams.set("msg", "Unknown code.");
    return NextResponse.redirect(back, 303);
  }

  const action = String(f.get("action") ?? "");
  if (action === "payout") {
    const amount = Number(f.get("amount"));
    if (!(amount > 0)) {
      back.searchParams.set("msg", "Enter a payout amount in USD.");
      return NextResponse.redirect(back, 303);
    }
    if (!(await isApproved(code))) {
      back.searchParams.set("msg", `Approve ${code} before recording a payout.`);
      return NextResponse.redirect(back, 303);
    }
    const note = String(f.get("note") ?? "").trim().slice(0, 200) || null;
    await recordPayout(code, amount, note);
    back.searchParams.set("msg", `Recorded a $${amount} payout for ${code}.`);
  } else if (action === "approve") {
    await setApproved(code);
    back.searchParams.set("msg", `${code} approved for payouts.`);
  } else if (action === "pause" || action === "resume") {
    await setActive(code, action === "resume");
    back.searchParams.set("msg", `${code} ${action === "resume" ? "resumed" : "paused"}.`);
  }
  return NextResponse.redirect(back, 303);
}
