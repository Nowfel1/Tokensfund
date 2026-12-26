import { CanonicalAsset, NormalizedQuote, QuoteRequest, SwapInstruction, SwapStatus } from "../types";
import { SwapSDK } from "@chainflip/sdk/swap";

// Chainflip: quotes and status come from Chainflip's own service (via its SDK);
// deposit addresses come from TokensFund's broker (CHAINFLIP_BROKER_URL).
//
// Settings (Vercel env vars):
//   CHAINFLIP_BROKER_URL       required to open deposit addresses
//   CHAINFLIP_COMMISSION_BPS   TokensFund's fee, 50 = 0.5%

const NETWORK = (process.env.CHAINFLIP_NETWORK as "mainnet" | "perseverance") || "mainnet";

// The site promises a fee of at most 0.5%, so an old, higher setting left in
// Vercel can never charge more than that.
const MAX_COMMISSION_BPS = 50;
function commissionBps(): number {
  const n = Math.round(Number(process.env.CHAINFLIP_COMMISSION_BPS ?? "0"));
  return Number.isFinite(n) ? Math.min(MAX_COMMISSION_BPS, Math.max(0, n)) : 0;
}

let sdk: SwapSDK | null = null;
function getSdk(): SwapSDK {
  if (!sdk) sdk = new SwapSDK({ network: NETWORK });
  return sdk;
}

function toBase(humanAmount: string, decimals: number): string {
  const [whole, frac = ""] = humanAmount.split(".");
  const fracPadded = (frac + "0".repeat(decimals)).slice(0, decimals);
  return (BigInt(whole || "0") * 10n ** BigInt(decimals) + BigInt(fracPadded || "0")).toString();
}

function fromBase(base: string, decimals: number): number {
  return Number(base) / 10 ** decimals;
}

/**
 * The lowest price the customer accepts, in the form Chainflip expects
 * (output per input in smallest units, times 2^128, as hex). If the market
 * moves further than this, Chainflip refunds instead of filling at a bad rate.
 */
export function minPriceHex(estimatedPrice: unknown, tolerancePct: number, fromDecimals: number, toDecimals: number): string {
  const price = Number(estimatedPrice);
  if (!(price > 0) || !Number.isFinite(price)) {
    throw new Error("Chainflip returned no usable price. Please try again.");
  }
  // 18 decimals of precision, done in whole numbers from here on.
  const scaled = BigInt(toBase((price * (1 - tolerancePct / 100)).toFixed(18), 18));
  let x = scaled * 2n ** 128n * 10n ** BigInt(toDecimals);
  x = x / 10n ** BigInt(18 + fromDecimals);
  return "0x" + x.toString(16);
}

/** Chainflip's suggested tolerance, kept between 1% and 5%; 3% if it gives none. */
function tolerance(quote: any): number {
  const n = Number(quote?.recommendedSlippageTolerancePercent);
  return n > 0 ? Math.min(5, Math.max(1, n)) : 3;
}

export async function getQuote(
  from: CanonicalAsset,
  to: CanonicalAsset,
  req: QuoteRequest
): Promise<NormalizedQuote> {
  const fromRef = from.providerIds.chainflip!;
  const toRef = to.providerIds.chainflip!;

  const { quotes } = await getSdk().getQuoteV2({
    srcChain: fromRef.chain!,
    srcAsset: fromRef.asset,
    destChain: toRef.chain!,
    destAsset: toRef.asset,
    amount: toBase(req.amount, from.decimals),
    brokerCommissionBps: commissionBps(),
  } as any);

  // Only single-fill quotes: buildSwap opens a regular channel, so a split
  // ("DCA") quote would promise a price the customer doesn't get.
  const quote = (quotes as any[]).find((q) => q.type === "REGULAR");
  if (!quote) throw new Error("Chainflip returned no quotes for this pair.");

  return {
    provider: "chainflip",
    providerLabel: "Chainflip",
    expectedOut: fromBase(String(quote.egressAmount), to.decimals),
    estimatedSeconds: quote.estimatedDurationSeconds ?? undefined,
    raw: quote,
  };
}

export async function buildSwap(
  quote: NormalizedQuote,
  req: QuoteRequest,
  from: CanonicalAsset,
  to: CanonicalAsset
): Promise<SwapInstruction> {
  if (!req.destinationAddress) throw new Error("Chainflip needs a destination address.");

  // Refunds go to this address, so it must be one for the coin being sent.
  // The swap form falls back to the destination address when the box is empty,
  // which is only right when both coins are on the same chain.
  const refund = req.refundAddress?.trim();
  if (!refund || (from.chain !== to.chain && refund === req.destinationAddress.trim())) {
    throw new Error(`Chainflip needs a ${from.symbol} refund address, in case the swap can't be filled.`);
  }

  const brokerUrl = process.env.CHAINFLIP_BROKER_URL;
  if (!brokerUrl) {
    throw new Error("The Chainflip route is unavailable right now. Please choose another route.");
  }

  const fromRef = from.providerIds.chainflip!;
  const toRef = to.providerIds.chainflip!;

  const rpcBody = {
    jsonrpc: "2.0",
    id: 1,
    method: "broker_request_swap_deposit_address",
    params: {
      source_asset: { chain: fromRef.chain, asset: fromRef.asset },
      destination_asset: { chain: toRef.chain, asset: toRef.asset },
      destination_address: req.destinationAddress,
      broker_commission: commissionBps(),
      refund_parameters: {
        retry_duration: 100, // blocks, about 10 minutes
        refund_address: refund,
        min_price: minPriceHex((quote.raw as any)?.estimatedPrice, tolerance(quote.raw), from.decimals, to.decimals),
      },
    },
  };

  let rpcRes: any;
  try {
    const res = await fetch(brokerUrl, {
      cache: "no-store",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rpcBody),
      signal: AbortSignal.timeout(25000),
    });
    const text = await res.text();
    // A broker that is down answers with an HTML error page, not JSON.
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
    rpcRes = JSON.parse(text);
  } catch (e: any) {
    console.error("chainflip broker unreachable:", e?.message);
    throw new Error("The Chainflip route is unavailable right now. Please choose another route.");
  }

  if (rpcRes.error || !rpcRes.result?.address) {
    console.error("chainflip broker error:", JSON.stringify(rpcRes.error ?? rpcRes).slice(0, 500));
    const why = rpcRes.error?.data ?? rpcRes.error?.message ?? "no deposit address returned";
    throw new Error(`Chainflip couldn't open a deposit address: ${String(why).slice(0, 200)}`);
  }

  const result = rpcRes.result;

  // CRITICAL: status lookups need the FULL channel id
  // (`${issuedBlock}-${chain}-${channelId}`). The bare channel number can match
  // someone else's swap.
  const issuedBlock = result.issued_block ?? result.issuedBlock;
  const channelId = result.channel_id ?? result.channelId;
  if (channelId == null || issuedBlock == null) {
    throw new Error("Chainflip returned an incomplete deposit address. Please try again.");
  }

  return {
    provider: "chainflip",
    depositAddress: result.address,
    depositAmount: req.amount,
    expiresAt: result.source_chain_expiry_block ?? undefined,
    trackingId: `${issuedBlock}-${fromRef.chain}-${channelId}`,
    notes:
      "This address is for one deposit only and expires after about a day. Send soon, and don't reuse it: a late deposit may be lost. If the price moves too far before your swap fills, Chainflip refunds you, minus network fees.",
  };
}

// Chainflip swap states (SDK v2).
const STATES: Record<string, SwapStatus["state"]> = {
  WAITING: "awaiting_deposit",
  RECEIVING: "deposit_detected",
  SWAPPING: "processing",
  SENDING: "processing",
  SENT: "processing",
  COMPLETED: "success",
  FAILED: "failed",
};

export function readStatus(status: any): SwapStatus {
  const phase = String(status?.state ?? "").toUpperCase();
  let state: SwapStatus["state"] = STATES[phase] ?? "unknown";

  // "COMPLETED" also covers refunds, so look at what was actually paid out.
  if (state === "success") {
    if (status?.swapEgress) state = "success";
    else if (status?.refundEgress) state = "refunded";
    else state = "unknown";
  }
  return { provider: "chainflip", state, detail: phase || "no state" };
}

export async function getStatus(trackingId: string): Promise<SwapStatus> {
  try {
    return readStatus(await getSdk().getStatusV2({ id: trackingId } as any));
  } catch (e: any) {
    return { provider: "chainflip", state: "unknown", detail: e?.message ?? "status lookup failed" };
  }
}
