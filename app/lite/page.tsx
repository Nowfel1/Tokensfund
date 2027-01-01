import Header from "@/components/Header";
import XmrWalletHelp from "@/components/XmrWalletHelp";
import { ASSETS, getAsset, providersForPair } from "@/lib/assets";
import { aggregateQuotes } from "@/lib/aggregator";

// No-JavaScript swap page. Works in Tor Browser on "Safest" and in any browser
// with scripts off: plain HTML forms, quotes fetched on the server, and the
// swap is created by /api/swap-lite, which redirects to the order page.

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Swap without JavaScript — TokensFund",
  description:
    "A no-JavaScript version of the TokensFund swap: compare routes and create a swap with plain HTML forms. Works in Tor Browser on the Safest setting.",
  alternates: { canonical: "/lite" },
};

const label = (id: string) => {
  const a = ASSETS.find((x) => x.id === id);
  return a ? `${a.symbol} — ${a.name}` : id;
};

const box: React.CSSProperties = { background: "#0e1424", border: "1px solid #25304d", borderRadius: 14, padding: 18, marginTop: 18 };
const input: React.CSSProperties = { width: "100%", padding: "10px 12px", background: "#11182b", color: "#f1f3fa", border: "1px solid #25304d", borderRadius: 8, font: "inherit", marginTop: 4 };
const btn: React.CSSProperties = { padding: "11px 20px", background: "#f4c64e", color: "#000", border: 0, borderRadius: 8, fontWeight: 700, cursor: "pointer", font: "inherit" };

export default async function Lite({
  searchParams,
}: {
  searchParams: { from?: string; to?: string; amount?: string; error?: string };
}) {
  const from = searchParams.from && getAsset(searchParams.from) ? searchParams.from : "BTC";
  const to = searchParams.to && getAsset(searchParams.to) ? searchParams.to : "XMR";
  const amount = (searchParams.amount ?? "").trim();
  const asked = Boolean(searchParams.amount);
  const valid = asked && Number(amount) > 0 && from !== to;
  const routes = providersForPair(from, to);

  const agg = valid && routes.length ? await aggregateQuotes({ fromAssetId: from, toAssetId: to, amount }).catch(() => null) : null;
  const quotes = agg ? agg.quotes.filter((q) => !q.error && q.expectedOut > 0) : [];
  const toSym = getAsset(to)?.symbol ?? to;
  const fromSym = getAsset(from)?.symbol ?? from;

  return (
    <main className="wrap">
      <Header />
      <section style={{ maxWidth: 620, margin: "24px auto" }}>
        <h1 style={{ fontSize: 26 }}>Swap without JavaScript</h1>
        <p style={{ color: "#8a93b8", marginTop: 6 }}>
          The same routes and rates as the main swap, using plain forms. Works in Tor Browser on the Safest setting.
        </p>

        {searchParams.error && (
          <p style={{ ...box, borderColor: "#ff6b7d", color: "#ff9aa6" }}>{searchParams.error}</p>
        )}

        <form method="get" action="/lite" style={box}>
          <label>You send
            <select name="from" defaultValue={from} style={input}>
              {ASSETS.map((a) => <option key={a.id} value={a.id}>{label(a.id)}</option>)}
            </select>
          </label>
          <label style={{ display: "block", marginTop: 12 }}>Amount
            <input name="amount" defaultValue={amount} inputMode="decimal" placeholder="0.01" style={input} required />
          </label>
          <label style={{ display: "block", marginTop: 12 }}>You receive
            <select name="to" defaultValue={to} style={input}>
              {ASSETS.map((a) => <option key={a.id} value={a.id}>{label(a.id)}</option>)}
            </select>
          </label>
          <button type="submit" style={{ ...btn, marginTop: 16 }}>Compare routes</button>
        </form>

        {asked && !valid && <p style={box}>Enter an amount above zero and two different coins.</p>}
        {valid && !routes.length && <p style={box}>No route supports {fromSym} → {toSym} right now.</p>}
        {valid && routes.length > 0 && !quotes.length && (
          <p style={box}>No route could give a quote for this amount just now. Try a different amount, or check again in a few minutes.</p>
        )}

        {quotes.length > 0 && (
          <form method="post" action="/api/swap-lite" style={box}>
            <input type="hidden" name="from" value={from} />
            <input type="hidden" name="to" value={to} />
            <input type="hidden" name="amount" value={amount} />
            <p style={{ fontWeight: 700, marginBottom: 8 }}>Choose a route for {amount} {fromSym} → {toSym}</p>
            {quotes.map((q, i) => (
              <label key={q.provider} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderTop: i ? "1px solid #1f2840" : 0 }}>
                <input type="radio" name="provider" value={q.provider} defaultChecked={i === 0} required />
                <span style={{ flex: 1 }}>{q.providerLabel}{i === 0 ? " · best rate" : ""}</span>
                <span style={{ fontFamily: "monospace" }}>≈ {q.expectedOut.toLocaleString("en-US", { maximumFractionDigits: 8 })} {toSym}</span>
              </label>
            ))}
            <label style={{ display: "block", marginTop: 14 }}>Your {toSym} receiving address
              <input name="destination" style={input} required autoComplete="off" />
            </label>
            {to === "XMR" && <div style={{ marginTop: 8 }}><XmrWalletHelp /></div>}
            <label style={{ display: "block", marginTop: 12 }}>Your {fromSym} refund address (recommended; required for Chainflip)
              <input name="refund" style={input} autoComplete="off" />
            </label>
            <button type="submit" style={{ ...btn, marginTop: 16 }}>Create swap</button>
            <p style={{ color: "#8a93b8", fontSize: 13, marginTop: 10 }}>
              You&apos;ll be taken to your order page with the deposit address. Amounts are estimates until the swap completes.
            </p>
          </form>
        )}
      </section>
    </main>
  );
}
