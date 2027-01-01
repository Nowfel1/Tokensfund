import { marketPrices } from "@/lib/marketPrices";
import CoinIcon from "@/components/CoinIcon";
import { PAIR_BY_SLUG, displaySym } from "@/lib/pairs";

// The most searched swaps, with today's market rate. Each row links to its own
// swap page. Change the list here; a pair without a live route is skipped.
const SLUGS = [
  "btc-to-zec", "btc-to-eth", "btc-to-xmr", "eth-to-btc",
  "usdt-to-btc", "doge-to-btc", "xmr-to-btc", "ltc-to-xmr",
];

const short = (label: string) => (label.startsWith("Tether") ? "USDT" : label);
const fmt = (n: number) =>
  n.toLocaleString("en-US", n >= 1000 ? { maximumFractionDigits: 0 } : n >= 1 ? { maximumFractionDigits: 2 } : { maximumSignificantDigits: 3 });

export default async function HomePairs() {
  const p = await marketPrices();
  const pairs = SLUGS.map((s) => PAIR_BY_SLUG.get(s)).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <ul className="hx-pairs">
      {pairs.map((x) => {
        const a = p[x.fromId];
        const b = p[x.toId];
        return (
          <li key={x.slug}>
            <a href={"/swap/" + x.slug}>
              <span className="hx-two"><CoinIcon id={x.fromId} size={33} /><CoinIcon id={x.toId} size={33} /></span>
              <span>
                <b>{short(x.fromLabel)} to {short(x.toLabel)}</b>
                {a && b ? <small>1 {displaySym(x.fromId)} ≈ {fmt(a / b)} {displaySym(x.toId)}</small> : null}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
