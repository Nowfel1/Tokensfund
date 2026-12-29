import { NextRequest, NextResponse } from "next/server";
import { getAsset, LIVE_PROVIDERS } from "@/lib/assets";
import { ProviderId, QuoteRequest } from "@/lib/types";
import * as thorchain from "@/lib/providers/thorchain";
import * as chainflip from "@/lib/providers/chainflip";
import * as cce from "@/lib/providers/cce";
import * as changee from "@/lib/providers/changee";
import { sql, ensureOrdersTable, generateOrderCode } from "@/lib/db";
import { mayCreateOrder, clientIp as getClientIp } from "@/lib/visitorLimit";
import { ensureAffiliateTables, isActiveCode, cleanCode, REF_COOKIE } from "@/lib/affiliates";

export const runtime = "nodejs";
// THORChain memoless registration waits for a block, which can take ~10-25s.
export const maxDuration = 60;
export const dynamic = "force-dynamic";

// Returns the short order code so it can be handed back to the client for the
// /order/<code> URL, where the user pays and tracks the swap. Returns null if
// logging failed — the swap still works and the instructions are shown inline.
async function logOrder(
  result: any,
  body: any,
  expectedOut?: number,
  extra: { amountUsd?: number; refCode?: string | null } = {}
): Promise<string | null> {
  try {
    await ensureOrdersTable();
    await ensureAffiliateTables();
    const orderCode = generateOrderCode();
    // Only a real clock time is a usable deadline (some providers report a block number).
    const exp = Number(result.expiresAt);
    const expiresAt = Number.isFinite(exp) && exp > 1_000_000_000 ? Math.floor(exp) : null;
    await sql`
      INSERT INTO orders (provider, from_asset, to_asset, amount, destination_address, refund_address, deposit_address, tracking_id, order_code, expected_out,
                          details_saved, memoless, deposit_memo, expires_at, execution, notes, amount_usd, ref_code)
      VALUES (${result.provider}, ${body.fromAssetId}, ${body.toAssetId}, ${result.depositAmount ?? body.amount}, ${body.destinationAddress}, ${body.refundAddress ?? null}, ${result.depositAddress}, ${result.privateTrackingId ?? result.trackingId}, ${orderCode}, ${expectedOut ? String(expectedOut) : null},
              ${true}, ${Boolean(result.memoless)}, ${result.memo ?? null}, ${expiresAt}, ${result.execution ? JSON.stringify(result.execution) : null}, ${result.notes ?? null},
              ${extra.amountUsd ?? null}, ${extra.refCode ?? null})
    `;
    return orderCode;
  } catch (e) {
    console.error("Failed to log order:", e);
    return null;
  }
}

// Rough USD value of the deposit. Used to skip memoless for dust-sized swaps
// and to count affiliate volume. Returns undefined if the price can't be
// fetched (then no memoless minimum applies, and the order has no USD value).
const COINGECKO_IDS: Record<string, string> = {
  BTC: "bitcoin", ETH: "ethereum", LTC: "litecoin", DOGE: "dogecoin", XRP: "ripple",
  XMR: "monero", ZEC: "zcash", SOL: "solana", TRX: "tron", BNB: "binancecoin",
  TON: "the-open-network",
};
const STABLES = new Set(["USDT", "USDT_TRC20", "USDT_BSC", "USDC", "USDC_SOL", "DAI"]);
async function usdValue(assetId: string, amount: string): Promise<number | undefined> {
  if (STABLES.has(assetId)) {
    const a = Number(amount);
    return a > 0 ? a : undefined;
  }
  const id = COINGECKO_IDS[assetId];
  if (!id) return undefined;
  try {
    const r = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`, {
      signal: AbortSignal.timeout(3000),
    });
    const j = await r.json();
    const p = Number(j?.[id]?.usd);
    const a = Number(amount);
    return p > 0 && a > 0 ? p * a : undefined;
  } catch {
    return undefined;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as QuoteRequest & { provider: ProviderId };
    const from = getAsset(body.fromAssetId);
    const to = getAsset(body.toAssetId);
    if (!from || !to) return NextResponse.json({ error: "Unknown asset." }, { status: 400 });
    if (!body.destinationAddress) {
      return NextResponse.json(
        { error: "A destination address is required to open a deposit address." },
        { status: 400 }
      );
    }

    if (!LIVE_PROVIDERS.includes(body.provider)) {
      return NextResponse.json(
        { error: "This route is no longer available on TokensFund. Please choose another route." },
        { status: 400 }
      );
    }

    if (!(await mayCreateOrder(req.headers))) {
      return NextResponse.json(
        { error: "Too many swaps were opened from your connection in the last hour. Orders you already opened still work. Please try again later." },
        { status: 429 }
      );
    }

    // Affiliate referral (cookie set by middleware.ts from a ?ref= link).
    const ref = cleanCode(req.cookies.get(REF_COOKIE)?.value);
    const refCode = ref && (await isActiveCode(ref)) ? ref : null;
    const amountUsd = await usdValue(from.id, body.amount);

    let result;
    let expectedOut: number | undefined;
    if (body.provider === "thorchain") {
      const quote = await thorchain.getQuote(from, to, body);
      expectedOut = quote.expectedOut;
      const clientIp = getClientIp(req.headers);
      result = await thorchain.buildSwap(quote, body, { clientIp, amountUsd });
    } else if (body.provider === "chainflip") {
      const quote = await chainflip.getQuote(from, to, body);
      expectedOut = quote.expectedOut;
      result = await chainflip.buildSwap(quote, body, from, to);
    } else if (body.provider === "cce") {
      const quote = await cce.getQuote(from, to, body);
      expectedOut = quote.expectedOut;
      result = await cce.buildSwap(quote, body, from, to);
    } else if (body.provider === "changee") {
      const quote = await changee.getQuote(from, to, body);
      expectedOut = quote.expectedOut;
      result = await changee.buildSwap(quote, body, from, to);
    } else {
      return NextResponse.json({ error: "Unknown provider." }, { status: 400 });
    }

    const orderCode = await logOrder(result, body, expectedOut, { amountUsd, refCode });
    // Never send server-only tracking details to the browser.
    const { privateTrackingId: _private, ...publicResult } = result as any;
    return NextResponse.json({ ...publicResult, orderCode });
  } catch (e: any) {
    console.error("SWAP ERROR:", JSON.stringify(e, null, 2), e.message);
    return NextResponse.json(
      { error: e.message ?? "Could not open deposit address" },
      { status: 500 }
    );
  }
}
