import { unstable_cache } from "next/cache";
import { aggregateQuotes } from "./aggregator";

// Shared by /api/route-costs and the homepage, which renders the latest costs
// on the server so first-time visitors never see an empty table.
//
// For two reference swaps we ask every route for a quote and compare the
// output with the market price. The difference is the all-in cost: provider
// fee, our fee, network fee and spread together.

export const ROUTE_COST_AMOUNT = "0.01"; // BTC — large enough to clear every route's minimum
const PAIRS = [
  { key: "btcXmr", from: "BTC", to: "XMR" },
  { key: "btcEth", from: "BTC", to: "ETH" },
] as const;

const CG_IDS: Record<string, string> = { BTC: "bitcoin", XMR: "monero", ETH: "ethereum" };
const CG_KEY = process.env.COINGECKO_API_KEY;

export type RouteCostResult = {
  updatedAt: string;
  amount: string;
  costs: Record<string, Record<string, number | null>>;
  prices: Record<string, number>;
  errors: Record<string, Record<string, string>>;
  breakdown: Record<string, Record<string, unknown>>;
};

async function getPrices(): Promise<Record<string, number>> {
  const ids = Object.values(CG_IDS).join(",");
  const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`, {
    cache: "no-store",
    headers: { accept: "application/json", ...(CG_KEY ? { "x-cg-demo-api-key": CG_KEY } : {}) },
  });
  const raw = await res.json().catch(() => null);
  const out: Record<string, number> = {};
  for (const [asset, id] of Object.entries(CG_IDS)) {
    const usd = raw?.[id]?.usd;
    if (typeof usd === "number" && usd > 0) out[asset] = usd;
  }
  return out;
}

export async function computeRouteCosts(): Promise<RouteCostResult> {
  const prices = await getPrices();
  const costs: RouteCostResult["costs"] = {};
  const errors: RouteCostResult["errors"] = {};
  const breakdown: RouteCostResult["breakdown"] = {};

  await Promise.all(
    PAIRS.map(async (pair) => {
      const pFrom = prices[pair.from];
      const pTo = prices[pair.to];
      if (!pFrom || !pTo) return;
      const agg = await aggregateQuotes({
        fromAssetId: pair.from,
        toAssetId: pair.to,
        amount: ROUTE_COST_AMOUNT,
        slippageBps: 100,
      });
      const valueIn = Number(ROUTE_COST_AMOUNT) * pFrom;
      for (const q of agg.quotes) {
        costs[q.provider] ??= {};
        if (q.error || !q.expectedOut) {
          costs[q.provider][pair.key] = null;
          errors[q.provider] ??= {};
          errors[q.provider][pair.key] = q.error ?? "No amount returned";
          continue;
        }
        const raw: any = q.raw;
        const fees = raw?.fees ?? raw?.feeBreakdown;
        if (fees) {
          breakdown[q.provider] ??= {};
          breakdown[q.provider][pair.key] = fees;
        }
        const cost = (1 - (q.expectedOut * pTo) / valueIn) * 100;
        // A slightly negative cost just means the market price lagged the
        // quote; anything absurd is bad data and is hidden.
        costs[q.provider][pair.key] = cost > 50 ? null : Math.max(0, Math.round(cost * 10) / 10);
      }
    })
  );

  return { updatedAt: new Date().toISOString(), amount: ROUTE_COST_AMOUNT, costs, prices, errors, breakdown };
}

/**
 * For the homepage: the last known costs, straight away. When they are more
 * than 5 minutes old, the server gets new ones in the background, so no visitor
 * waits for the routes to answer. (The table then also refreshes itself in the
 * browser.) Only the very first visit, with nothing saved yet, has to wait.
 */
const savedRouteCosts = unstable_cache(
  async () => {
    const r = await computeRouteCosts();
    // Never save an empty result over good numbers.
    if (!Object.keys(r.costs).length) throw new Error("No route costs to save");
    return r;
  },
  ["route-costs"],
  { revalidate: 300 }
);

export async function lastRouteCosts(): Promise<RouteCostResult | null> {
  try {
    return await Promise.race([
      savedRouteCosts(),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
    ]);
  } catch {
    return null;
  }
}
