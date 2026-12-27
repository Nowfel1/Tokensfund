import { getAsset } from "../assets";
import { prepareMemolessDeposit } from "../thorMemoless";
import { memolessBlockedReason, recordMemolessRegistration, MEMOLESS_MIN_USD } from "../memolessGuard";
import { CanonicalAsset, NormalizedQuote, QuoteRequest, SwapInstruction, SwapStatus } from "../types";

// THORChain integration via the public THORNode REST API.
// Docs: https://dev.thorchain.org/swap-guide/quickstart-guide.html
// Everything on THORChain is quoted in 1e8 base units regardless of the asset's
// real decimals, so we scale to/from 1e8 here.
const THORNODE = process.env.THORNODE_URL || "https://gateway.liquify.com/chain/thorchain_api";

// Optional: earn revenue by setting an affiliate THORName + bps in env.
const AFFILIATE = process.env.THOR_AFFILIATE; // e.g. "TKF"
const AFFILIATE_BPS = process.env.THOR_AFFILIATE_BPS; // e.g. "100" (1%)

// Thin pools (new ones like ZEC) can't fill within a 1% limit: normal pool
// fees and price impact alone exceed it, so THORChain refuses with "emit
// asset ... less than price limit". In that case we ask once more with this
// wider limit. The amount shown to the user is still THORChain's own
// expected output; the limit only sets the floor the swap may fill at.
const FALLBACK_TOLERANCE_BPS = 500; // 5%

function toThorBase(humanAmount: string): string {
  const [whole, frac = ""] = humanAmount.split(".");
  const fracPadded = (frac + "0".repeat(8)).slice(0, 8);
  return (BigInt(whole || "0") * 100_000_000n + BigInt(fracPadded || "0")).toString();
}

function fromThorBase(base: string | number): number {
  return Number(base) / 100_000_000;
}

async function requestQuote(
  fromAsset: string,
  toAsset: string,
  req: QuoteRequest,
  toleranceBps: number | undefined
): Promise<any> {
  const params = new URLSearchParams({
    from_asset: fromAsset,
    to_asset: toAsset,
    amount: toThorBase(req.amount),
  });
  if (req.destinationAddress) params.set("destination", req.destinationAddress);
  if (toleranceBps) params.set("tolerance_bps", String(toleranceBps));
  if (AFFILIATE && AFFILIATE_BPS) {
    params.set("affiliate", AFFILIATE);
    params.set("affiliate_bps", AFFILIATE_BPS);
  }
  const url = `${THORNODE}/thorchain/quote/swap?${params.toString()}`;
  const res = await fetch(url, { cache: "no-store", headers: { accept: "application/json" } });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`THORChain quote failed (${res.status}): ${body.slice(0, 200)}`);
  }
  const data = await res.json();
  if (data.error) throw new Error(`THORChain: ${data.error}`);
  return data;
}

function isPriceLimitError(e: unknown): boolean {
  return /less than price limit/i.test(String((e as any)?.message ?? e));
}

export async function getQuote(
  from: CanonicalAsset,
  to: CanonicalAsset,
  req: QuoteRequest
): Promise<NormalizedQuote> {
  const fromRef = from.providerIds.thorchain!;
  const toRef = to.providerIds.thorchain!;

  let data: any;
  try {
    data = await requestQuote(fromRef.asset!, toRef.asset!, req, req.slippageBps);
  } catch (e) {
    if (!isPriceLimitError(e) || (req.slippageBps ?? 0) >= FALLBACK_TOLERANCE_BPS) throw e;
    try {
      data = await requestQuote(fromRef.asset!, toRef.asset!, req, FALLBACK_TOLERANCE_BPS);
    } catch (e2) {
      if (isPriceLimitError(e2)) {
        throw new Error(
          "THORChain: price impact too high for this amount on the current pool — try a smaller amount."
        );
      }
      throw e2;
    }
  }

  const expectedOut = fromThorBase(data.expected_amount_out ?? data.expected_amount_out_streaming ?? 0);
  if (!expectedOut) throw new Error("THORChain quote returned no expected_amount_out");
  const feeOut = data.fees?.total ? fromThorBase(data.fees.total) : undefined;
  return {
    provider: "thorchain",
    providerLabel: "THORChain",
    expectedOut,
    feeOut,
    estimatedSeconds:
      (data.total_swap_seconds as number) ||
      (data.inbound_confirmation_seconds ?? 0) + (data.outbound_delay_seconds ?? 0) ||
      undefined,
    raw: data,
  };
}

// How long a memoless deposit is invited for (see buildSwap).
const MEMOLESS_WINDOW_SECONDS = 60 * 60;

export async function buildSwap(
  quote: NormalizedQuote,
  req: QuoteRequest,
  opts: { clientIp?: string; amountUsd?: number } = {}
): Promise<SwapInstruction> {
  const data = quote.raw as any;
  if (!data.inbound_address) {
    throw new Error("THORChain quote did not include an inbound_address. Re-quote with a destination address.");
  }
  // NOTE: THORChain has no order id. A swap is tracked by the user's INBOUND
  // DEPOSIT TX HASH, which doesn't exist until they broadcast the deposit. The
  // `trackingId` below is the vault (inbound) address purely as a placeholder —
  // it CANNOT be used to query status. Live tracking requires the user's
  // deposit tx hash (captured from the wallet send if you add that).
  // ---- EVM routes need a contract call, not a transfer ----------------
  // THORChain returns `router` for EVM chains. On those chains the deposit is
  // made by calling Router.depositWithExpiry(vault, asset, amount, memo,
  // expiry) — there is no memo field in a normal transfer, so a plain send
  // from MetaMask cannot carry the routing instruction and the funds are
  // stranded. Surface everything the user needs to execute correctly.
  const fromAsset = getAsset(req.fromAssetId);
  const thorRef = fromAsset?.providerIds.thorchain?.asset ?? "";

  // ---- Memoless deposit: a plain send of an exact amount, from any wallet ----
  // Only used when THORChain's own check confirms the amount (see thorMemoless.ts);
  // otherwise we fall through to the normal memo / contract-call instructions.
  // Each registration spends RUNE, so it is rate-limited (lib/memolessGuard.ts)
  // and skipped for very small swaps. Blocked requests get the memo flow.
  let memolessAllowed = Boolean(fromAsset && data.memo);
  if (memolessAllowed && opts.amountUsd !== undefined && opts.amountUsd < MEMOLESS_MIN_USD) {
    memolessAllowed = false;
  }
  if (memolessAllowed) {
    const blocked = await memolessBlockedReason(opts.clientIp ?? "", req.destinationAddress ?? "");
    if (blocked) {
      console.warn(`memoless skipped (${blocked}); using memo deposit.`);
      memolessAllowed = false;
    }
  }
  if (memolessAllowed && fromAsset) {
    await recordMemolessRegistration(opts.clientIp ?? "", req.destinationAddress ?? "");
    const memoless = await prepareMemolessDeposit(thorRef, data.memo, req.amount, fromAsset.decimals);
    if (memoless) {
      return {
        provider: "thorchain",
        depositAddress: data.inbound_address,
        depositAmount: memoless.amountHuman,
        memoless: true,
        // The reference itself lasts about 6 hours; we ask for the deposit
        // within one hour so the rate hasn't drifted far from the quote.
        expiresAt: Math.floor(Date.now() / 1000) + MEMOLESS_WINDOW_SECONDS,
        trackingId: data.inbound_address,
        // Server-only: lets the order page find the deposit by its reference.
        privateTrackingId: ["memoless", thorRef, memoless.reference, data.memo].join("~"),
        notes:
          "Send this exact amount in a single payment, from any wallet — no memo needed. Its last digits identify your swap, so don't round it, split it or send it twice. These instructions work once — send within an hour.",
      };
    }
  }
  const isEvm = Boolean(data.router) && /^(ETH|AVAX|BSC)\./i.test(thorRef);

  let execution: SwapInstruction["execution"];
  if (isEvm && fromAsset) {
    // Token address: "ETH.USDT-0XDAC17..." -> the part after the dash.
    // Native coin (e.g. "ETH.ETH") has no dash and uses the zero address.
    const dash = thorRef.indexOf("-");
    const tokenAddress =
      dash === -1
        ? "0x0000000000000000000000000000000000000000"
        : thorRef.slice(dash + 1).toLowerCase();
    const isNative = dash === -1;

    // Amount in base units of the SOURCE token (not THORChain's 1e8 units).
    const [whole, frac = ""] = String(req.amount).split(".");
    const d = fromAsset.decimals;
    const amountBaseUnits = (
      BigInt(whole || "0") * 10n ** BigInt(d) +
      BigInt((frac + "0".repeat(d)).slice(0, d) || "0")
    ).toString();

    execution = {
      type: "evm_contract_call",
      chain: fromAsset.chain,
      router: data.router,
      functionName: "depositWithExpiry",
      vault: data.inbound_address,
      tokenAddress,
      amountBaseUnits,
      memo: data.memo,
      expiry: Number(data.expiry),
      nativeValue: isNative ? amountBaseUnits : "0",
      helperUrl: "https://app.thorswap.finance/",
    };
  }

  return {
    provider: "thorchain",
    depositAddress: data.inbound_address,
    memo: data.memo,
    execution,
    depositAmount: req.amount,
    expiresAt: data.expiry,
    trackingId: data.inbound_address,
    notes: execution
      ? "This route requires a contract call — a plain wallet transfer will not work. Follow the instructions below."
      : undefined,
  };
}

// THORChain tracks a swap by the user's INBOUND DEPOSIT TX HASH — the hash of
// the transaction they broadcast when sending the deposit. Pass that hash here
// (not the vault address, and not an order id — THORChain has neither).
export async function getStatus(trackingId: string): Promise<SwapStatus> {
  // Normalize: strip "0x"/whitespace. THORNode stores observed hashes upper-cased.
  const hash = String(trackingId).trim().replace(/^0x/i, "").toUpperCase();

  if (!hash || hash.length < 32) {
    return {
      provider: "thorchain",
      state: "unknown",
      detail: "Enter your deposit transaction hash to track a THORChain swap.",
    };
  }

  let res: Response;
  try {
    res = await fetch(`${THORNODE}/thorchain/tx/status/${hash}`, {
      cache: "no-store",
      headers: { accept: "application/json" },
    });
  } catch (e: any) {
    return { provider: "thorchain", state: "unknown", detail: e?.message ?? "Network error" };
  }

  if (!res.ok) {
    // 404 / not-found usually means THORChain hasn't observed the deposit yet
    // (still in mempool or awaiting confirmations) — or the hash is wrong.
    return {
      provider: "thorchain",
      state: "awaiting_deposit",
      detail: "Deposit not yet observed by THORChain (awaiting confirmations).",
    };
  }

  return statusFromTx(await res.json());
}

// Reads THORChain's /tx/status answer. This says what happened to the
// TRANSACTION, not whether it belongs to an order: see lib/thorTxCheck.ts.
export function statusFromTx(data: any): SwapStatus {
  const stages = data.stages ?? {};

  const outTxs: any[] = Array.isArray(data.out_txs) ? data.out_txs : [];
  const firstOut = outTxs[0];
  const isRefund =
    typeof firstOut?.memo === "string" && /^REFUND/i.test(firstOut.memo);

  const outboundSigned = stages.outbound_signed?.completed === true;
  const swapFinalised = stages.swap_finalised?.completed === true;
  const inboundFinalised = stages.inbound_finalised?.completed === true;
  const inboundObserved =
    stages.inbound_observed?.completed === true ||
    stages.inbound_observed?.started === true;

  let state: SwapStatus["state"];
  let detail: string;

  if (outboundSigned || outTxs.length > 0) {
    state = isRefund ? "refunded" : "success";
    detail = isRefund ? "Refunded to your address" : "Outbound sent";
  } else if (swapFinalised) {
    state = "processing";
    detail = "Swap complete — sending outbound";
  } else if (inboundFinalised) {
    state = "processing";
    detail = "Swapping";
  } else if (inboundObserved) {
    state = "deposit_detected";
    detail = "Deposit observed — confirming";
  } else {
    state = "awaiting_deposit";
    detail = "Awaiting deposit confirmation";
  }

  const outboundTxHash = firstOut?.id || firstOut?.hash || undefined;

  return { provider: "thorchain", state, detail, outboundTxHash };
}
