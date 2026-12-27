import { sql, OrderRecord } from "@/lib/db";
import { getAsset } from "@/lib/assets";
import { SwapStatus } from "@/lib/types";
import { statusFromTx } from "@/lib/providers/thorchain";

// Makes sure a THORChain transaction really belongs to an order before we
// trust its status. The transaction ID can be pasted by anyone holding the
// order link, so nothing about it is taken on trust. An order only becomes
// "success" when THORChain's own record shows ALL of these:
//   1. the right coin was sent
//   2. the right amount was sent (memoless: exact, its last digits identify it)
//   3. orders with a memo: exactly the memo we gave this customer
//   4. the deposit was made after the order was created
//   5. a payout went to this order's destination address
// If THORChain can't be reached, or a check can't be completed, the order is
// left open and looked at again later. It is never marked "success" on a guess.

const THORNODE = process.env.THORNODE_URL || "https://gateway.liquify.com/chain/thorchain_api";

export type TxCheck =
  | { result: "match"; data: any }
  | { result: "pending" } // THORChain hasn't seen the transaction yet
  | { result: "unavailable" } // THORChain couldn't be asked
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

async function getJson(path: string): Promise<{ status: number; data: any } | null> {
  try {
    const res = await fetch(`${THORNODE}${path}`, {
      cache: "no-store",
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    return { status: res.status, data: res.ok ? await res.json() : null };
  } catch {
    return null;
  }
}

const same = (a: unknown, b: unknown) =>
  String(a ?? "").trim().toLowerCase() === String(b ?? "").trim().toLowerCase();

/** Checks 1-3: coin, amount and memo. */
export async function checkThorTx(order: OrderRecord, hash: string): Promise<TxCheck> {
  const r = await getJson(`/thorchain/tx/status/${hash}`);
  if (!r) return { result: "unavailable" };
  if (r.status === 404) return { result: "pending" };
  if (!r.data) return { result: "unavailable" };
  const data = r.data;
  const coin = data?.tx?.coins?.[0];
  if (!coin) return { result: "pending" };

  const asset = getAsset(order.from_asset)?.providerIds.thorchain?.asset;
  if (!asset || !same(coin.asset, asset)) {
    return { result: "mismatch", reason: "This transaction sent a different coin than this order." };
  }

  const memoless = String(order.tracking_id ?? "").startsWith("memoless~");
  const sent = Number(coin.amount) / 1e8; // THORChain uses 8 decimals for every coin
  const expected = Number(order.amount);
  const allowed = memoless ? 0.000000015 : expected * 0.02;
  if (!(expected > 0) || !(Math.abs(sent - expected) <= allowed)) {
    return { result: "mismatch", reason: `This transaction sent ${sent}, but this order was for ${expected}.` };
  }

  if (!memoless) {
    const memo = String(data.tx.memo ?? "").trim();
    // Older orders have no saved memo: compare the destination inside it.
    const ok = order.deposit_memo
      ? same(memo, order.deposit_memo)
      : same(memo.split(":")[2]?.split("/")[0], order.destination_address);
    if (!ok) {
      return { result: "mismatch", reason: "This transaction doesn't carry this order's memo." };
    }
  }
  return { result: "match", data };
}

/** Check 4. null = couldn't be checked right now. */
async function madeAfterOrder(order: OrderRecord, hash: string): Promise<boolean | null> {
  const [tx, last] = await Promise.all([
    getJson(`/thorchain/tx/${hash}`),
    getJson(`/thorchain/lastblock`),
  ]);
  const seenAt = Number(tx?.data?.consensus_height ?? 0);
  const now = Math.max(0, ...(Array.isArray(last?.data) ? last!.data : []).map((c: any) => Number(c?.thorchain) || 0));
  if (!(seenAt > 0) || !(now > 0)) return null;
  // THORChain makes a block about every 6 seconds. Allow for that not being
  // exact: 15 minutes, plus 3% of the transaction's age.
  const ageMs = Math.max(0, now - seenAt) * 6000;
  const orderAgeMs = Date.now() - new Date(order.created_at).getTime();
  return ageMs <= orderAgeMs + 15 * 60_000 + ageMs * 0.03;
}

/** All checks together: the status to show for this order and transaction. */
export async function verifiedThorStatus(order: OrderRecord, hash: string): Promise<SwapStatus & { needsTx?: boolean }> {
  const base = { provider: "thorchain" as const };
  const reject = (detail: string) => ({ ...base, state: "unverified" as any, detail, needsTx: true });

  const check = await checkThorTx(order, hash);
  if (check.result === "unavailable") {
    return { ...base, state: "unknown", detail: "THORChain can't be reached right now. Try again shortly." };
  }
  if (check.result === "pending") {
    return {
      ...base,
      state: "awaiting_deposit",
      detail: "Deposit not yet observed by THORChain (awaiting confirmations).",
    };
  }
  if (check.result === "mismatch") return reject(check.reason);

  const status = statusFromTx(check.data);
  if (status.state !== "success" && status.state !== "refunded") return status;

  // About to become final, so finish the remaining checks.
  const after = await madeAfterOrder(order, hash);
  if (after === false) return reject("This transaction was made before this order was created.");
  if (after === null) {
    return { ...base, state: "processing", detail: "Confirming the deposit's date with THORChain." };
  }
  if (status.state === "success") {
    const outs: any[] = Array.isArray(check.data.out_txs) ? check.data.out_txs : [];
    if (!outs.length) return { ...base, state: "processing", detail: "Swap complete — sending outbound" };
    const paid = outs.find((t) => same(t?.to_address, order.destination_address));
    if (!paid) return reject("The payout went to a different address than this order's destination.");
    return { ...status, outboundTxHash: paid.id || status.outboundTxHash };
  }
  return status;
}
