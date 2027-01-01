import Header from "@/components/Header";
import XmrWalletHelp from "@/components/XmrWalletHelp";
import { ASSETS, getAsset, providersForPair } from "@/lib/assets";
import { aggregateQuotes } from "@/lib/aggregator";
import { refundNote } from "@/lib/providerNames";

// No-JavaScript swap page. Works in Tor Browser on "Safest" and in any browser
// with scripts off: plain HTML forms, quotes fetched on the server, and the
// swap is created by /api/swap-lite, which redirects to the order page.

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Swap without JavaScript",
  description:
    "A no-JavaScript version of the TokensFund swap: compare routes and create a swap with plain HTML forms. Works in Tor Browser on the Safest setting.",
  alternates: { canonical: "/lite" },
};

const label = (id: string) => {
  const a = ASSETS.find((x) => x.id === id);
  return a ? `${a.symbol} — ${a.name}` : id;
};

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
  const refundHint = refundNote(quotes.map((q) => q.provider), from);
  const toSym = getAsset(to)?.symbol ?? to;
  const fromSym = getAsset(from)?.symbol ?? from;

  const form = (
    <form method="get" action="/lite#routes" className="bx">
      <label className="fl">You send
        <select name="from" defaultValue={from}>
          {ASSETS.map((a) => <option key={a.id} value={a.id}>{label(a.id)}</option>)}
        </select>
      </label>
      <label className="fl">Amount
        <input name="amount" defaultValue={amount} inputMode="decimal" placeholder="0.01" required />
      </label>
      <label className="fl">You receive
        <select name="to" defaultValue={to}>
          {ASSETS.map((a) => <option key={a.id} value={a.id}>{label(a.id)}</option>)}
        </select>
      </label>
      <button type="submit" className="btn">Compare routes</button>
    </form>
  );

  return (
    <main className="wrap">
      <Header />
      <section className="hx in hx-g">
        <div className="hx-text">
          <h1>Swap without JavaScript</h1>
          <p className="hx-sub">
            The same routes and rates as the main swap, using plain forms. Works in Tor Browser on the Safest setting.
          </p>
        </div>

        {asked && form}

        {/* The card on the right: the form first, then the quotes for it. */}
        <div className="hx-card" id="routes">
          {searchParams.error && <p className="bad">{searchParams.error}</p>}
          {!asked && form}
          {asked && !valid && <p className="bx">Enter an amount above zero and two different coins.</p>}
          {valid && !routes.length && <p className="bx">No route supports {fromSym} → {toSym} right now.</p>}
          {valid && routes.length > 0 && !quotes.length && (
            <p className="bx">No route could give a quote for this amount just now. Try a different amount, or check again in a few minutes.</p>
          )}

          {quotes.length > 0 && (
            <form method="post" action="/api/swap-lite" className="bx">
              <input type="hidden" name="from" value={from} />
              <input type="hidden" name="to" value={to} />
              <input type="hidden" name="amount" value={amount} />
              <h2>Choose a route for {amount} {fromSym} → {toSym}</h2>
              {quotes.map((q, i) => (
                <label key={q.provider} className="lt-q">
                  <input type="radio" name="provider" value={q.provider} defaultChecked={i === 0} required />
                  <span>{q.providerLabel}{i === 0 && <small>best rate</small>}</span>
                  <b>≈ {q.expectedOut.toLocaleString("en-US", { maximumFractionDigits: 8 })} {toSym}</b>
                </label>
              ))}
              <label className="fl">Your {toSym} receiving address
                <input name="destination" required autoComplete="off" />
              </label>
              {to === "XMR" && <div className="lt-w"><XmrWalletHelp /></div>}
              <label className="fl">Your {fromSym} refund address (recommended{quotes.some((q) => q.provider === "chainflip") && "; required for Chainflip"})
                <input name="refund" autoComplete="off" />
              </label>
              {refundHint && <p className="hint">{refundHint}</p>}
              <button type="submit" className="btn">Create swap</button>
              <p className="hint">
                You&apos;ll be taken to your order page with the deposit address. Amounts are estimates until the swap completes.
              </p>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
