import Link from "next/link";
import { getOverview, num, xmr, kb, ago, Overview } from "@/lib/moneroNode";
import { ExplorerPage, SearchBox, Down } from "@/components/XmrExplorer";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const TITLE = "Monero Explorer — Check an XMR Transaction or Block";
const DESC =
  "Look up a Monero transaction ID and see its confirmations, fee and block. Live hashrate, fees and latest blocks. Works without JavaScript and on Tor.";
export const metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: "/monero/explorer" },
  openGraph: {
    type: "website", url: "/monero/explorer", title: TITLE, description: DESC,
    images: [{ url: "https://tokensfund.xyz/og-monero-explorer.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC, images: ["https://tokensfund.xyz/og-monero-explorer.png"] },
};

const NOTES: Record<string, { bad?: boolean; text: string }> = {
  seed: {
    bad: true,
    text: "That looked like a seed phrase. We didn't look it up or save it, but never paste a seed into any website. If it's a real one, the safest step is to move your XMR to a new wallet.",
  },
  address: {
    text: "That's a wallet address. Monero addresses never appear on the blockchain, so no explorer can look one up. Search for the transaction ID instead: your wallet shows it in the payment's details.",
  },
  bad: { text: "That doesn't look like a transaction ID, block height or block hash. A transaction ID has 64 characters, using only 0-9 and a-f." },
};

export default async function Explorer({ searchParams }: { searchParams: { e?: string } }) {
  const note = NOTES[String(searchParams?.e ?? "")];
  let o: Overview | null = null;
  try {
    o = await getOverview();
  } catch {
    // shown below
  }
  return (
    <ExplorerPage>
      <div className="xe-k">MONERO EXPLORER</div>
      <h1>Look up any Monero transaction</h1>
      <p className="xe-p">
        Check that a payment exists and how many confirmations it has. Works without JavaScript, and on Tor.
      </p>
      <SearchBox />
      {note && <div className={"xe-note" + (note.bad ? " bad" : "")}>{note.text}</div>}

      {!o ? <Down /> : (
        <>
          <div className="xe-sts">
            <div className="xe-st"><span>Block height</span><b>{num(o.height)}</b><span>{ago(o.blocks[0].time)}</span></div>
            <div className="xe-st"><span>Hashrate</span><b>{(o.hashrate / 1e9).toFixed(2)} GH/s</b><span>network estimate</span></div>
            <div className="xe-st"><span>Waiting</span><b>{num(o.waiting)}</b><span>unconfirmed transactions</span></div>
            <div className="xe-st"><span>Typical fee</span><b>{o.feeXmr ? xmr(o.feeXmr, 5) + " XMR" : "—"}</b><span>normal priority</span></div>
          </div>
          <div className="xe-card">
            <h2>Latest blocks</h2>
            <table className="xe-tb">
              <thead><tr><th>Height</th><th>Age</th><th>Transactions</th><th className="h">Size</th><th className="h">Reward (XMR)</th></tr></thead>
              <tbody>
                {o.blocks.map((b) => (
                  <tr key={b.height}>
                    <td><Link href={`/monero/explorer/block/${b.height}`} rel="nofollow" prefetch={false}>{num(b.height)}</Link></td>
                    <td>{ago(b.time)}</td><td>{num(b.txs)}</td><td className="h">{kb(b.size)}</td><td className="h">{b.reward.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      <div className="xe-card xe-faq">
        <h2>Common questions</h2>
        <h3>Where do I find my transaction ID?</h3>
        <p>In your wallet, open the payment&apos;s details. It has 64 characters and may be called TXID or transaction hash.</p>
        <h3>Why can&apos;t I see the amount or the addresses?</h3>
        <p>Monero hides them for everyone. An explorer can only show that a transaction exists, when it was confirmed, and its fee and size.</p>
        <h3>How many confirmations do I need?</h3>
        <p>Received XMR can be spent after 10 confirmations, about 20 minutes. A new block comes roughly every 2 minutes.</p>
        <h3>How do I prove I paid someone?</h3>
        <p>
          Give them the transaction ID, their address and the transaction key from your wallet. They can check it in their own
          wallet. Don&apos;t paste keys into a website.
        </p>
      </div>
    </ExplorerPage>
  );
}
