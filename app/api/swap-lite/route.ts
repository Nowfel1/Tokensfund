import { NextRequest, NextResponse } from "next/server";
import { POST as createSwap } from "../swap/route";

// Form handler for the no-JavaScript swap page (/lite). It passes the form to
// the normal /api/swap handler, so every check and limit is the same, then
// redirects to the order page (or back to /lite with the error).

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const f = await req.formData();
  const get = (k: string) => String(f.get(k) ?? "").trim();
  const from = get("from");
  const to = get("to");
  const amount = get("amount");
  const back = (error: string) => {
    const u = new URL("/lite", req.url);
    u.searchParams.set("from", from);
    u.searchParams.set("to", to);
    u.searchParams.set("amount", amount);
    u.searchParams.set("error", error);
    return NextResponse.redirect(u, 303);
  };

  const inner = new NextRequest(new URL("/api/swap", req.url), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": req.headers.get("x-forwarded-for") ?? "",
      "x-real-ip": req.headers.get("x-real-ip") ?? "",
      // Passes on the affiliate referral cookie, if any.
      cookie: req.headers.get("cookie") ?? "",
    },
    body: JSON.stringify({
      fromAssetId: from,
      toAssetId: to,
      amount,
      destinationAddress: get("destination"),
      refundAddress: get("refund") || undefined,
      provider: get("provider"),
    }),
  });

  try {
    const res = await createSwap(inner);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return back(data?.error ?? "The swap couldn't be created. Please try again.");
    if (!data?.orderCode) return back("The swap was created but its order page couldn't be saved. Please try again.");
    return NextResponse.redirect(new URL(`/order/${data.orderCode}`, req.url), 303);
  } catch {
    return back("The swap couldn't be created. Please try again.");
  }
}
