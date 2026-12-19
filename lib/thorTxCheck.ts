import { sql, OrderRecord } from "@/lib/db";

// Makes sure a THORChain transaction really belongs to an order before we
// trust its status. Without this, any finished THORChain swap pasted into an
// order page (or the same one pasted into several orders) would mark that
// order "success", even if this customer never sent anything.

const THORNODE = process.env.THORNODE_URL || "https://gateway.liquify.com/chain/thorchain_api";

export type TxCheck =
  | { result: "match" }
  | { result: "pending" } // THORChain hasn't seen the transaction yet, so it can't be checked
  | { result: "mismatch"; reason: string };

/**
 * Another order already using this transaction? Returns its code.
 * With onlyEarlier, only orders created before this one count, so the first
 * order to claim a transaction keeps it.
 */
export async function txUsedByOtherOrder(
  order: OrderRecord,
  hash: string,
  onlyEarlier = false
): Promise<string | null> {
  const rows = (onlyEarlier
    ? await sql`
        SELECT order_code FROM orders
        WHERE deposit_tx = ${hash} AND order_code IS DISTINCT FROM ${order.order_code}
          AND created_at < ${order.created_at}
        ORDER BY created_at ASC LIMIT 1`
    : await sql`
        SELECT order_code FROM orders
        WHERE deposit_tx = ${hash} AND order_code IS DISTINCT FROM ${order.order_code}
        ORDER BY created_at ASC LIMIT 1`) as any[];
  return rows[0]?.order_code ?? null;
}

/**
 * Checks that THORChain's record of the transaction sends to this order's
 * destination address. Memoless orders are skipped: their transaction is
 * found through the order's own reference, and the on-chain memo is empty.
 */
export async function checkThorTx(order: OrderRecord, hash: string): Promise<TxCheck> {
  if (String(order.tracking_id ?? "").startsWith("memoless~")) return { result: "match" };

  let res: Response;
  try {
    res = await fetch(`${THORNODE}/thorchain/tx/status/${hash}`, {
      cache: "no-store",
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return { result: "pending" };
  }
  if (!res.ok) return { result: "pending" };

  let data: any;
  try {
    data = await res.json();
  } catch {
    return { result: "pending" };
  }
  const memo = String(data?.tx?.memo ?? "").toLowerCase();
  if (!memo) return { result: "pending" };

  const dest = String(order.destination_address ?? "").trim().toLowerCase();
  if (dest && !memo.includes(dest)) {
    return {
      result: "mismatch",
      reason: "This transaction sends to a different address than this order's destination.",
    };
  }
  // The amount sent should be close to the amount the order was made for.
  // (THORChain reports amounts with 8 decimals.)
  const sent = Number(data?.tx?.coins?.[0]?.amount ?? NaN) / 1e8;
  const expected = Number(order.amount);
  if (Number.isFinite(sent) && Number.isFinite(expected) && expected > 0) {
    if (Math.abs(sent - expected) / expected > 0.02) {
      return {
        result: "mismatch",
        reason: `This transaction sent ${sent}, but this order was for ${expected}.`,
      };
    }
  }
  return { result: "match" };
}
