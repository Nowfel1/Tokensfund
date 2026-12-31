import Link from "next/link";
import Header from "@/components/Header";
import { getMarkets, getChart, RANGES, RangeId, Chart, Markets } from "@/lib/xmrMarkets";
import "@/app/monero/explorer/explorer.css";
import "./markets.css";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const TITLE = "Monero Markets — Live XMR Price and Where It Still Trades";
const DESC =
  "Live XMR prices from the exchanges that still list Monero, which exchanges dropped it and when, and how to get XMR without an account.";
export const metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/monero/markets" },
  openGraph: {
    type: "website", url: "/monero/markets", title: TITLE, description: DESC,
    images: [{ url: "https://tokensfund.xyz/og-monero-markets.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["https://tokensfund.xyz/og-monero-markets.png"] },
};

// Checked by hand, about once a month. Update the date when you do, here and
// in lib/siteUrls.ts. The country notes are in lib/xmrMarkets.ts.
const RULES_CHECKED = "31 December 2026";
const DROPPED: Array<{ when: string; who: string; url: string }> = [
  { when: "30 Nov 2026", who: "KuCoin", url: "https://www.kucoin.com/announcement/en-kucoin-will-delist-xmr-on-2026-11-30" },
  { when: "17 Nov 2026", who: "MEXC", url: "https://www.mexc.com/announcements/article/delisting-of-xmr-and-dash-spot-pairs-17827791539687" },
  { when: "Jun 2026", who: "Kraken, UAE", url: "https://support.kraken.com/articles/notice-of-delistings-uae" },
  { when: "Apr 2026", who: "Kraken, India", url: "https://support.kraken.com/articles/asset-delistings-india" },
  { when: "Sep 2025", who: "Kraken, Canada", url: "https://support.kraken.com/articles/notice-of-delisting-xmr-canada" },
  { when: "Oct 2024", who: "Kraken, EEA", url: "https://support.kraken.com/articles/support-for-monero-xmr-in-europe" },
  { when: "Feb 2024", who: "Binance", url: "https://www.binance.com/en/support/articles/f73b083ba6834771b07dbe5319917ae5" },
  { when: "Jan 2024", who: "OKX", url: "https://www.okx.com/help/okx-to-delist-several-spot-trading-pairs-12-29" },
];

const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const big = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(0)}K` : `$${n.toFixed(0)}`);

function Plot({ chart, id }: { chart: Chart; id: RangeId }) {
  const pts = chart.points;
  const ps = pts.map((x) => x.p);
  const pad = (Math.max(...ps) - Math.min(...ps)) * 0.06 || 1;
  const lo = Math.min(...ps) - pad;
  const hi = Math.max(...ps) + pad;
  const t0 = pts[0].t;
  const t1 = pts[pts.length - 1].t;
  const W = 1000, H = 230;
  const line = pts
    .map((x) => `${(((x.t - t0) / (t1 - t0)) * W).toFixed(1)},${(((hi - x.p) / (hi - lo)) * H).toFixed(1)}`)
    .join(" L");
  const label = (t: number) =>
    new Date(t).toLocaleString("en-GB", id === "24h"
      ? { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }
      : id === "1y" ? { month: "short", year: "2-digit", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" });
  const grid = [0, 1, 2, 3].map((k) => k / 3);
  return (
    <>
      <div className="xm-plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img"
          aria-label={`XMR price over ${RANGES[id].words}: from ${usd(ps[0])} to ${usd(ps[ps.length - 1])}. Low ${usd(Math.min(...ps))}, high ${usd(Math.max(...ps))}.`}>
          {grid.map((g) => <line key={g} x1="0" x2={W} y1={g * H} y2={g * H} stroke="var(--border-soft)" vectorEffect="non-scaling-stroke" />)}
          <path d={`M${line} L${W},${H} L0,${H} Z`} fill="#ff7a1a" fillOpacity="0.1" />
          <path d={`M${line}`} fill="none" stroke="#ff7a1a" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {grid.map((g) => <span key={g} className="xm-y" style={{ top: `${g * 100}%` }}>${(hi - g * (hi - lo)).toFixed(hi - lo < 6 ? 1 : 0)}</span>)}
      </div>
      <div className="xm-x">{[0, 0.25, 0.5, 0.75, 1].map((f) => <span key={f}>{label(t0 + f * (t1 - t0))}</span>)}</div>
    </>
  );
}

export default async function MarketsPage({ searchParams }: { searchParams: { r?: string } }) {
  const id: RangeId = Object.prototype.hasOwnProperty.call(RANGES, String(searchParams?.r)) ? (searchParams.r as RangeId) : "7d";
  const [m, chart]: [Markets, Chart | null] = await Promise.all([getMarkets(), getChart(id)]);
  const price = m.price ?? (chart ? chart.points[chart.points.length - 1].p : null);
  const change = chart && price ? (price / chart.points[0].p - 1) * 100 : null;
  const age = Math.max(0, Math.round((Date.now() - m.at) / 1000));

  return (
    <main className="wrap">
      <Header />
      <section className="xe">
        <div className="xe-k">MONERO MARKETS</div>
        <h1>XMR price and where it trades</h1>
        <p className="xe-p">Live prices from the exchanges that still list Monero, and the ways to get it without one.</p>

        <div className="xe-card">
          <div className="xm-top">
            <div>
              <div className="xm-price">
                {price ? usd(price) : "Price unavailable"}{" "}
                {change !== null && (
                  <em className={change >= 0 ? "up" : "down"}>{change >= 0 ? "+" : "−"}{Math.abs(change).toFixed(1)}% in {RANGES[id].words}</em>
                )}
              </div>
              <div className="xm-sub">
                {m.live > 0
                  ? `Middle price of ${m.live} exchange${m.live === 1 ? "" : "s"} · 24h volume ${big(m.volumeUsd)}`
                  : "None of the exchanges answered. Reload this page in a minute."}
              </div>
            </div>
            <nav className="xm-chips" aria-label="Chart period">
              {(Object.keys(RANGES) as RangeId[]).map((k) => (
                <a key={k} href={k === "7d" ? "/monero/markets" : `/monero/markets?r=${k}`} rel="nofollow"
                  className={"xm-chip" + (k === id ? " on" : "")} aria-current={k === id ? "true" : undefined}>{RANGES[k].label}</a>
              ))}
            </nav>
          </div>
          {chart ? <Plot chart={chart} id={id} /> : <p className="xe-mut">The chart can&apos;t be loaded right now.</p>}
          {chart && <p className="xe-mut" style={{ fontSize: 13 }}>Chart: XMR/USD on {chart.source}, times in UTC.</p>}
        </div>

        <div className="xe-card">
          <h2>Exchanges</h2>
          <table className="xe-tb">
            <thead><tr><th>Exchange</th><th className="h">Pairs</th><th>Price</th><th>24h volume</th><th className="h">Spread</th><th className="h">Good to know</th></tr></thead>
            <tbody>
              {m.rows.map((r) => (
                <tr key={r.name}>
                  <td><a href={r.url} target="_blank" rel="noopener noreferrer nofollow">{r.name}</a></td>
                  <td className="h">{r.pairs}</td>
                  {r.price !== null ? (
                    <><td><b>{usd(r.price)}</b></td><td>{big(r.volumeUsd ?? 0)}</td><td className="h">{r.spreadPct !== null ? r.spreadPct.toFixed(2) + "%" : "—"}</td></>
                  ) : (
                    <><td className="xm-note">No answer</td><td className="xm-note">—</td><td className="h xm-note">—</td></>
                  )}
                  <td className="h"><span className="xm-note">{r.note}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="xe-mut">
            Updated {age < 5 ? "just now" : `${age} seconds ago`}. USDT is counted as $1. All of them need an account, and you should
            expect ID checks. Kraken doesn&apos;t offer XMR in the EEA, UK, Canada, Australia, India or UAE. Country rules last
            checked: {RULES_CHECKED}.
          </p>
        </div>

        <div className="xm-g2">
          <div className="xe-card">
            <h2>Without an exchange account</h2>
            <div className="xe-r"><span><strong>TokensFund swap</strong>Compare live routes, fees included</span><b><Link href="/swap/btc-to-xmr">Get a quote</Link></b></div>
            <div className="xe-r"><span><strong><a href="https://eigenwallet.org/" target="_blank" rel="noopener noreferrer">eigenwallet</a></strong>BTC → XMR atomic swap</span><b>Trustless</b></div>
            <div className="xe-r"><span><strong><a href="https://bisq.network/" target="_blank" rel="noopener noreferrer">Bisq</a></strong>Trade with a person</span><b>Slower, deposit needed</b></div>
            <div className="xe-r"><span><strong><a href="https://haveno.exchange/" target="_blank" rel="noopener noreferrer">Haveno networks</a></strong>Trade with a person</span><b className="xm-warn">Exploited in 2026: check first</b></div>
            <p className="xe-mut">These usually cost more than the exchange price above, because fees are included or offers are fewer.</p>
          </div>
          <div className="xe-card">
            <h2>Who dropped XMR</h2>
            {DROPPED.map((d) => (
              <div className="xe-r" key={d.who}><span>{d.when}</span><b><a href={d.url} target="_blank" rel="noopener noreferrer nofollow">{d.who}</a></b></div>
            ))}
            <p className="xe-mut">
              Each name links to the exchange&apos;s own notice. If your XMR is still on one of them, contact its support.
              In the EU, a new law bars crypto companies from offering Monero from 10 July 2027.
            </p>
          </div>
        </div>

        <div className="xe-get">
          <div><b>Need XMR?</b> <span>No account. Compare live routes.</span></div>
          <div className="xe-get-b">
            <Link href="/swap/btc-to-xmr" className="atl-bt">BTC → XMR</Link>
            <Link href="/swap/usdt-trc20-to-xmr" className="atl-bt o">USDT → XMR</Link>
          </div>
        </div>
        <p className="xe-src">
          Our server asks the exchanges for these prices, so they don&apos;t see your IP address. We aren&apos;t paid to list any
          of them. Prices can be delayed and this isn&apos;t financial advice. See also the{" "}
          <Link href="/monero/explorer">Monero Explorer</Link> and the <Link href="/monero">Monero Atlas</Link>.
        </p>
      </section>
    </main>
  );
}
