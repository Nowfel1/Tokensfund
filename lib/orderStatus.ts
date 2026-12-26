import { sql, setOrderDepositTx, OrderRecord } from "@/lib/db";
import { lookupReference } from "@/lib/thorMemoless";
import * as thorchain from "@/lib/providers/thorchain";
import { checkThorTx, txUsedByOtherOrder } from "@/lib/thorTxCheck";
import * as chainflip from "@/lib/providers/chainflip";
import * as cce from "@/lib/providers/cce";
import * as changee from "@/lib/providers/changee";

// One place that answers "what happened to this order?". Used by the public
// order page (/api/order-status) and by the admin "Check open orders" button.
// Every successful lookup is saved on the order (status, status_detail,
// status_checked_at), so the admin page can show results without calling
// the providers again.

// Providers that have been removed fall through to "unknown".
const PROVIDERS: Record<string, { getStatus: (id: string) => Promise<any> }> = {
  chainflip,
  cce,
  changee,
};

/** Final states never change again, so they are not re-checked. */
// "unverified" = an old THORChain order with no deposit transaction on record:
// its memoless reference has expired, so there is nothing left to look up.
export const FINAL_STATES = ["success", "refunded", "failed", "expired", "unverified"];

/** An order with no deposit after this long is marked "expired" (never paid). */
const EXPIRE_AFTER_MS = 48 * 60 * 60 * 1000;

const TX_HASH = /^[0-9A-F]{64}$/;

function cleanHash(v: unknown): string | null {
  const h = String(v ?? "").trim().replace(/^0x/i, "").toUpperCase();
  return TX_HASH.test(h) ? h : null;
}

/** Collapse the duplicate names providers use into one set. */
function normalize(state: unknown): string {
  const s = String(state ?? "unknown");
  if (s === "completed") return "success";
  if (s === "pending") return "awaiting_deposit";
  return s;
}

// Memoless references are recycled by THORChain after about 6 hours, so a
// lookup is only trusted while the order is young AND the memo it returns is
// the one we registered for this order.
const REFERENCE_TRUST_MS = 7 * 60 * 60 * 1000;

/** For a memoless order, ask THORChain whether its reference has been used. */
async function memolessDeposit(order: OrderRecord): Promise<{ hash: string | null; used: boolean }> {
  const none = { hash: null, used: false };
  const parts = String(order.tracking_id ?? "").split("~");
  if (parts[0] !== "memoless" || parts.length < 4) return none;
  if (Date.now() - new Date(order.created_at).getTime() > REFERENCE_TRUST_MS) return none;
  const [, asset, reference] = parts;
  const memo = parts.slice(3).join("~");
  try {
    const r = await lookupReference(asset, reference);
    const d: any = r.data ?? {};
    if (!r.ok || d.memo !== memo) return none;
    const used = Number(d.usage_count ?? 0) > 0;
    const txs: unknown[] = Array.isArray(d.used_by_txs) ? d.used_by_txs : [];
    for (const t of txs) {
      const h = cleanHash(t);
      if (h) return { hash: h, used: true };
    }
    return { hash: null, used };
  } catch {
    return none;
  }
}

// THORChain has no order id: a swap is followed by the user's own deposit
// transaction. We get that either from the memoless reference (automatic) or
// from the user pasting it on the order page.
async function thorchainStatus(order: OrderRecord) {
  let hash = cleanHash(order.deposit_tx);
  let seen = false;
  if (!hash) {
    const found = await memolessDeposit(order);
    seen = found.used;
    if (found.hash) {
      hash = found.hash;
      if (order.order_code) {
        try {
          await setOrderDepositTx(order.order_code, hash);
        } catch {
          // not fatal: it is looked up again next time
        }
      }
    }
  }
  if (!hash && !seen && Date.now() - new Date(order.created_at).getTime() > REFERENCE_TRUST_MS) {
    return {
      provider: "thorchain",
      state: "unverified",
      detail: "No deposit transaction on record, and the memoless reference has expired. Check the deposit address on a block explorer.",
      needsTx: true,
    };
  }
  if (!hash) {
    return {
      provider: "thorchain",
      state: seen ? "deposit_detected" : "awaiting_deposit",
      // Tells the order page to offer the "paste your transaction ID" box.
      needsTx: true,
    };
  }
  // Only trust the transaction if it belongs to this order: right
  // destination and amount, and not already claimed by an earlier order.
  const check = await checkThorTx(order, hash);
  if (check.result === "mismatch") {
    return { provider: "thorchain", state: "unverified", detail: check.reason, needsTx: true };
  }
  const other = await txUsedByOtherOrder(order, hash, true);
  if (other) {
    return {
      provider: "thorchain",
      state: "unverified",
      detail: `This transaction is also attached to order ${other}. One transaction can only pay for one order.`,
      needsTx: true,
    };
  }
  const s = await thorchain.getStatus(hash);
  return { ...s, hasTx: true };
}

/** Ask the provider for the order's live status. Never throws. */
export async function checkOrderStatus(order: OrderRecord): Promise<any> {
  let result: any;
  try {
    if (order.provider === "thorchain") {
      result = await thorchainStatus(order);
    } else {
      const mod = PROVIDERS[order.provider];
      if (!mod || !order.tracking_id) {
        result = {
          provider: order.provider,
          state: "unknown",
          detail: "Live status isn't available for this route. Check your destination wallet.",
        };
      } else {
        result = await mod.getStatus(order.tracking_id);
      }
    }
  } catch (e: any) {
    result = { provider: order.provider, state: "unknown", detail: e?.message ?? "Status lookup failed" };
  }
  return result;
}

/**
 * Save a lookup result on the order. "unknown" (a failed lookup) is not
 * saved, so a temporary provider error never overwrites a real status.
 * An order still waiting for a deposit after 48 hours is saved as "expired"
 * (the customer never paid). This only affects the admin view; the
 * customer's order page keeps its own countdown.
 */
export async function saveOrderStatus(
  order: { id?: number; created_at: string | Date; provider: string },
  result: any
): Promise<string | null> {
  if (!order.id) return null;
  let state = normalize(result?.state);
  let detail = result?.detail ? String(result.detail).slice(0, 300) : null;
  // A route that has since been removed can't be looked up any more.
  if (order.provider !== "thorchain" && !PROVIDERS[order.provider]) {
    state = "unverified";
    detail = "This route was removed, so its live status can't be checked.";
  }
  const age = Date.now() - new Date(order.created_at).getTime();
  if (state === "awaiting_deposit" && age > EXPIRE_AFTER_MS) {
    state = "expired";
    detail = "No deposit seen within 48 hours.";
  }
  if (state === "unknown") {
    // Lookup failed: keep the last real status, just note when we tried,
    // so the next batch moves on to other orders.
    await sql`UPDATE orders SET status_checked_at = NOW() WHERE id = ${order.id}`;
    return null;
  }
  await sql`
    UPDATE orders
    SET status = ${state}, status_detail = ${detail}, status_checked_at = NOW()
    WHERE id = ${order.id}`;
  return state;
}
