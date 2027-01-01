import { marketPrices, marketPricesAt } from "@/lib/marketPrices";

// "1 BTC = x ZEC" on the swap pair pages, with a small table of amounts.
// Shows the market price, not a quote. Hidden when no fresh price is available.

function amounts(usd: number): number[] {
  if (usd > 10000) return [0.01, 0.05, 0.1, 1];
  if (usd > 500) return [0.1, 0.5, 1, 5];
  if (usd > 20) return [1, 5, 10, 50];
  return [100, 500, 1000, 5000];
}

export const fmtRate = (n: number) =>
  n.toLocaleString("en-US", n >= 1000 ? { maximumFractionDigits: 0 } : n >= 1 ? { maximumFractionDigits: 3 } : { maximumSignificantDigits: 4 });

export default async function PairRate({ fromId, toId, from, to }: { fromId: string; toId: string; from: string; to: string }) {
  if (from === to) return null;
  const p = await marketPrices();
  const a = p[fromId];
  const b = p[toId];
  if (!a || !b) return null;
  const rate = a / b;
  const at = new Date(marketPricesAt()).toLocaleString("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

  return (
    <>
      <h2>How much is 1 {from} in {to}?</h2>
      <p className="pair-rate">
        <b>1 {from} ≈ {fmtRate(rate)} {to}</b> at the market price on {at} UTC.
      </p>
      <table className="pair-tb">
        <thead><tr><th>{from}</th><th>{to}</th></tr></thead>
        <tbody>
          {amounts(a).map((n) => (
            <tr key={n}><td>{n.toLocaleString("en-US")} {from}</td><td>≈ {fmtRate(n * rate)} {to}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="pair-rate">
        A swap pays a little less than this, because each route&apos;s fee and spread are already inside its
        quote. Compare live quotes to see what you would receive. Prices by{" "}
        <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer">CoinGecko</a>.
      </p>
    </>
  );
}
