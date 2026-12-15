import { NextRequest, NextResponse } from "next/server";
import { getOrderByCode } from "@/lib/db";
import { checkOrderStatus, saveOrderStatus } from "@/lib/orderStatus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Status by TokensFund order code. The provider's tracking details (which,
// for some providers, include a private credential) are looked up on the
// server and never sent to the browser or placed in a URL.
// Each check is also saved on the order, so the admin orders page shows it.
export async function GET(req: NextRequest) {
  const code = new URL(req.url).searchParams.get("code") ?? "";
  const order = await getOrderByCode(code);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const result = await checkOrderStatus(order);
  try {
    await saveOrderStatus(order, result);
  } catch {
    // saving is best-effort; the customer still gets the live status
  }
  // The customer's page doesn't use "unverified" (an admin-only label):
  // it keeps showing the paste-your-transaction box as before.
  if (result?.state === "unverified") {
    return NextResponse.json({ ...result, state: "awaiting_deposit", detail: undefined });
  }
  return NextResponse.json(result);
}
