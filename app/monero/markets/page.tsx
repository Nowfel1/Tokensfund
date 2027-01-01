import Link from "next/link";
import Header from "@/components/Header";
import MoneroTabs from "@/components/MoneroTabs";
import XmrChart from "@/components/XmrChart";
import { getMarkets, getChart, RANGES, RangeId, Chart, Markets } from "@/lib/xmrMarkets";
import "@/app/monero/explorer/explorer.css";
import "./markets.css";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const TITLE = "Which Exchanges Still List Monero (XMR)? Live Prices";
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
const DROPPED: Array<{ when: string; who: string; links: Array<[string, string]> }> = [
  { when: "30 Nov 2026", who: "", links: [["KuCoin", "https://www.kucoin.com/announcement/en-kucoin-will-delist-xmr-on-2026-11-30"]] },
  { when: "17 Nov 2026", who: "", links: [["MEXC", "https://www.mexc.com/announcements/article/delisting-of-xmr-and-dash-spot-pairs-17827791539687"]] },
  {
    when: "2024–2026", who: "Kraken in: ",
    links: [
      ["UAE", "https://support.kraken.com/articles/notice-of-delistings-uae"],
      ["India", "https://support.kraken.com/articles/asset-delistings-india"],
      ["Canada", "https://support.kraken.com/articles/notice-of-delisting-xmr-canada"],
      ["EEA", "https://support.kraken.com/articles/support-for-monero-xmr-in-europe"],
    ],
  },
  { when: "Feb 2024", who: "", links: [["Binance", "https://www.binance.com/en/support/articles/f73b083ba6834771b07dbe5319917ae5"]] },
  { when: "Jan 2024", who: "", links: [["OKX", "https://www.okx.com/help/okx-to-delist-several-spot-trading-pairs-12-29"]] },
];

const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const big = (n: number) => (n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(0)}K` : `$${n.toFixed(0)}`);

// Ways to get XMR without an exchange account.
// To add a paid spot: only a service you have tested yourself, with
// sponsored: true. It then gets a "Sponsored" label, its link gets
// rel="sponsored" (Google requires this), and the note below explains it.
type Option = { name: string; url: string; what: string; note: string; warn?: boolean; sponsored?: boolean };
const OPTIONS: Option[] = [
  { name: "eigenwallet", url: "https://eigenwallet.org/", what: "BTC → XMR atomic swap", note: "Trustless" },
  { name: "Bisq", url: "https://bisq.network/", what: "Trade with a person", note: "Slower, deposit needed" },
  { name: "Haveno networks", url: "https://haveno.exchange/", what: "Trade with a person", note: "Exploited in 2026: check first", warn: true },
];

function chartProps(chart: Chart, id: RangeId) {
  const ps = chart.points.map((x) => x.p);
  const pad = (Math.max(...ps) - Math.min(...ps)) * 0.06 || 1;
  const lo = Math.min(...ps) - pad;
  const hi = Math.max(...ps) + pad;
  const t0 = chart.points[0].t;
  const t1 = chart.points[chart.points.length - 1].t;
  const label = (t: number) =>
    new Date(t).toLocaleString("en-GB", id === "24h"
      ? { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }
      : id === "1y" ? { month: "short", year: "2-digit", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" });
  return {
    points: chart.points, lo, hi, daily: id === "1y", words: RANGES[id].words,
    grid: [0, 1, 2, 3].map((k) => ({ at: k / 3, text: "$" + (hi - (k / 3) * (hi - lo)).toFixed(hi - lo < 6 ? 1 : 0) })),
    xLabels: [0, 0.25, 0.5, 0.75, 1].map((f) => label(t0 + f * (t1 - t0))),
  };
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
      <section className="xe xm">
        <MoneroTabs active="/monero/markets" />
        <div className="xe-k">MONERO MARKETS</div>
        <h1>Which exchanges still list Monero?</h1>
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
          {chart ? <XmrChart {...chartProps(chart, id)} key={id} /> : <p className="xe-mut">The chart can&apos;t be loaded right now.</p>}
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
            Updated {age < 5 ? "just now" : `${age} seconds ago`}. Expect ID checks on all of them. Country rules last checked: {RULES_CHECKED}.
            <span className="xm-phone"> Kraken doesn&apos;t offer XMR in the EEA, UK, Canada, Australia, India or UAE.</span>
          </p>
        </div>

        <div className="xm-g2">
          <div className="xe-card">
            <h2>Without an exchange account</h2>
            <div className="xe-r"><span><strong>TokensFund swap</strong>Compare live routes, fees included</span><b><Link href="/swap/btc-to-xmr">Get a quote</Link></b></div>
            {OPTIONS.map((o) => (
              <div className="xe-r" key={o.name}>
                <span>
                  <strong>
                    <a href={o.url} target="_blank" rel={o.sponsored ? "noopener noreferrer sponsored" : "noopener noreferrer nofollow"}>{o.name}</a>
                    {o.sponsored && <em className="xm-spon">Sponsored</em>}
                  </strong>
                  {o.what}
                </span>
                <b className={o.warn ? "xm-warn" : undefined}>{o.note}</b>
              </div>
            ))}
            <p className="xe-mut">These usually cost a little more than the exchange price above.</p>
          </div>
          <div className="xe-card">
            <h2>Who dropped XMR</h2>
            {DROPPED.map((d) => (
              <div className="xe-r" key={d.when}>
                <span>{d.when}</span>
                <b>{d.who}{d.links.map(([name, url], n) => (
                  <span key={name} className="xm-d">{n > 0 && ", "}<a href={url} target="_blank" rel="noopener noreferrer nofollow">{name}</a></span>
                ))}</b>
              </div>
            ))}
            <p className="xe-mut">
              If your XMR is still on one of these, contact its support. EU crypto companies can&apos;t offer Monero from 10
              July 2027.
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
          Our server asks the exchanges for these prices, so they don&apos;t see your IP address. USDT is counted as $1
          {chart ? `, and the chart shows XMR/USD on ${chart.source}` : ""}. Prices can be delayed. This isn&apos;t financial advice.
          {OPTIONS.some((o) => o.sponsored) && " Services marked Sponsored paid for their place here."}
        </p>
      </section>
    </main>
  );
}
