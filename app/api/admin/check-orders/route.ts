import { NextRequest, NextResponse } from "next/server";
import { sql, ensureOrdersTable, OrderRecord } from "@/lib/db";
import { checkOrderStatus, saveOrderStatus, FINAL_STATES } from "@/lib/orderStatus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Admin only. Checks orders that don't have a final result yet (success,
// refunded, failed, expired, unverified) with their provider and saves the
// result. Body: { key, id? }. With "id", checks just that one order.
// Without it, checks up to BATCH open orders, starting with those never
// checked (newest first), then the ones checked longest ago.
const BATCH = 25;
const PARALLEL = 4;

export async function POST(req: NextRequest) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    // empty body
  }
  const password = process.env.ADMIN_PASSWORD;
  if (!password || body.key !== password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  await ensureOrdersTable();

  let orders: OrderRecord[];
  if (body.id) {
    orders = (await sql`SELECT * FROM orders WHERE id = ${Number(body.id)} LIMIT 1`) as any;
  } else if (body.code) {
    const clean = String(body.code).replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    orders = (await sql`SELECT * FROM orders WHERE order_code = ${clean} LIMIT 1`) as any;
  } else {
    orders = (await sql`
      SELECT * FROM orders
      WHERE status IS NULL OR NOT (status = ANY(${FINAL_STATES}))
      ORDER BY status_checked_at ASC NULLS FIRST, created_at DESC
      LIMIT ${BATCH}`) as any;
  }

  const results: Record<string, number> = {};
  let lastState: string | null = null;
  let lastDetail: string | null = null;
  let checked = 0;
  for (let i = 0; i < orders.length; i += PARALLEL) {
    await Promise.all(
      orders.slice(i, i + PARALLEL).map(async (o) => {
        const r = await checkOrderStatus(o);
        let saved: string | null = null;
        try {
          saved = await saveOrderStatus(o, r);
        } catch {
          // leave it for the next run
        }
        const key = saved ?? "unknown";
        lastState = key;
        lastDetail = r?.detail ?? null;
        results[key] = (results[key] ?? 0) + 1;
        checked++;
      })
    );
  }

  const [{ open }] = (await sql`
    SELECT COUNT(*)::int AS open FROM orders
    WHERE status IS NULL OR NOT (status = ANY(${FINAL_STATES}))`) as any[];

  return NextResponse.json({ checked, results, stillOpen: open, state: lastState, detail: lastDetail });
}
