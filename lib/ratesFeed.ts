import { aggregateQuotes } from "./aggregator";
import { ASSETS } from "./assets";
import { marketPrices } from "./marketPrices";
import { PAIRS } from "./pairs";

// Rates file for exchanger monitoring sites such as AntiSwap: /rates.xml
// Format: https://en.antiswap.io/for-exchangers (the same one BestChange uses).
//
// Every rate is a real quote for about MIN_USD worth of coins, with all fees
// already taken off. MIN_USD is also the listed minimum: fixed network fees
// weigh more on small swaps, so a smaller swap could get less than the listed rate.
const MIN_USD = 200;
const MAX_USD = 2000;

// Each refresh asks the routes for one quote per pair. These limits keep that
// from getting in the way of customers' own quotes.
const AT_ONCE = 4;
const PAIR_TIMEOUT_MS = 8_000;
const TOTAL_MS = 45_000;

// Our coin id -> the code monitoring sites use. A coin without a code here is left out.
const CODES: Record<string, string> = {
  BTC: "BTC",
  ETH: "ETH",
  USDT: "USDTERC20",
  USDT_TRC20: "USDTTRC20",
  USDT_BSC: "USDTBEP20",
  USDC: "USDCERC20",
  USDC_SOL: "USDCSOL",
  DAI: "DAI",
  XMR: "XMR",
  ZEC: "ZEC",
  SOL: "SOL",
  XRP: "XRP",
  DOGE: "DOGE",
  TRX: "TRX",
  BNB: "BNBBEP20",
  LTC: "LTC",
  TON: "TON",
};
const DOLLARS = new Set(["USDT", "USDT_TRC20", "USDT_BSC", "USDC", "USDC_SOL", "DAI"]);

export type Rate = { from: string; to: string; out: string; min: string; max: string };

/** Plain decimal number: a dot, no exponent, no trailing zeros. Rounded down. */
export function plain(n: number, decimals: number): string {
  const s = n.toFixed(decimals + 2).slice(0, -2);
  return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
}

/** About this many dollars' worth of a coin, as a tidy two-digit amount. */
function amountFor(usd: number, price: number, decimals: number): string {
  return plain(Number((usd / price).toPrecision(2)), Math.min(8, decimals));
}

async function rateFor(fromId: string, toId: string, prices: Record<string, number>): Promise<Rate | null> {
  const price = (id: string) => prices[id] ?? (DOLLARS.has(id) ? 1 : undefined);
  const pFrom = price(fromId);
  const pTo = price(toId);
  const from = ASSETS.find((a) => a.id === fromId);
  if (!pFrom || !pTo || !from) return null;

  const amount = amountFor(MIN_USD, pFrom, from.decimals);
  const r = await Promise.race([
    aggregateQuotes({ fromAssetId: fromId, toAssetId: toId, amount, slippageBps: 100 }),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), PAIR_TIMEOUT_MS)),
  ]);
  const best = r && r.quotes[r.bestIndex];
  if (!best) return null;

  // A quote far from the market price is a mistake somewhere. Never list it.
  const value = (best.expectedOut * pTo) / (Number(amount) * pFrom);
  if (!(value > 0.85 && value < 1.05)) return null;

  const out = plain(best.expectedOut / Number(amount), 12);
  if (!(Number(out) > 0)) return null;
  return { from: CODES[fromId], to: CODES[toId], out, min: amount, max: amountFor(MAX_USD, pFrom, from.decimals) };
}

export async function getRates(): Promise<Rate[]> {
  const prices = await marketPrices();
  if (!Object.keys(prices).length) return [];
  const todo = PAIRS.filter((p) => CODES[p.fromId] && CODES[p.toId]);
  const found: (Rate | null)[] = todo.map(() => null);
  const end = Date.now() + TOTAL_MS;
  let next = 0;
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (next < todo.length && Date.now() < end) {
        const i = next++;
        found[i] = await rateFor(todo[i].fromId, todo[i].toId, prices).catch(() => null);
      }
    })
  );
  return found.filter((r): r is Rate => r !== null);
}

export function ratesXml(rates: Rate[]): string {
  const items = rates.map(
    (r) =>
      `  <item>\n    <from>${r.from}</from>\n    <to>${r.to}</to>\n    <in>1</in>\n    <out>${r.out}</out>\n` +
      `    <minamount>${r.min}</minamount>\n    <maxamount>${r.max}</maxamount>\n  </item>\n`
  );
  return `<?xml version="1.0"?>\n<rates>\n${items.join("")}</rates>\n`;
}
