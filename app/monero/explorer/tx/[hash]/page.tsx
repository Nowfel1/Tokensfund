import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getTx, getBlock, num, xmr, utc, ago, Tx, Block } from "@/lib/moneroNode";
import { ExplorerPage, SearchBox, Row, Down } from "@/components/XmrExplorer";

export const dynamic = "force-dynamic";
export const maxDuration = 60;
export const metadata = { title: "Monero Transaction", robots: { index: false, follow: false } };

const UNLOCK = 10;
const UNLOCK_MINED = 60;

export default async function TxPage({ params }: { params: { hash: string } }) {
  const hash = params.hash.toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(hash)) notFound();

  let tx: Tx | null = null;
  let block: Block | null = null;
  let down = false;
  try {
    tx = await getTx(hash);
    // Block hashes look exactly like transaction IDs, so try that too.
    if (!tx) block = await getBlock(hash);
  } catch {
    down = true;
  }
  if (block) redirect(`/monero/explorer/block/${block.height}`);

  const need = tx?.coinbase ? UNLOCK_MINED : UNLOCK;
  return (
    <ExplorerPage>
      <Link href="/monero/explorer" className="xe-k">← MONERO EXPLORER</Link>
      <h1>Transaction</h1>
      <p className="xe-hash">{hash}</p>
      <SearchBox />

      {down && <Down />}

      {!down && !tx && (
        <div className="xe-card">
          <h2>Transaction not found</h2>
          <p className="xe-mut">
            Two Monero nodes don&apos;t know this ID. If it was sent in the last few minutes, wait and reload this page.
            Otherwise, check that you copied the whole ID and that it&apos;s a Monero transaction, not one from another coin.
            If your wallet shows it as failed, the XMR never left your wallet.
          </p>
        </div>
      )}

      {tx && (
        <>
          <div className="xe-card">
            {tx.doubleSpend ? (
              <div className="xe-bad">Warning: conflicting transaction seen. Don&apos;t accept this payment until it confirms.</div>
            ) : tx.pending ? (
              <div className="xe-wait">Waiting for a block</div>
            ) : (
              <div className="xe-ok">✓ Confirmed</div>
            )}
            <div className="xe-big">
              {tx.pending ? "0 confirmations" : `${num(tx.confirmations)} confirmation${tx.confirmations === 1 ? "" : "s"}`}
            </div>
            <div className="xe-mut" style={{ margin: 0 }}>
              {tx.pending
                ? "The network has seen it. A new block comes about every 2 minutes. Reload to update."
                : tx.confirmations >= need
                ? `Past the ${need} confirmations needed before it can be spent.`
                : `It can be spent after ${need} confirmations, in about ${(need - tx.confirmations) * 2} minutes. Reload to update.`}
            </div>
            <div className="xe-bar"><i style={{ width: `${Math.min(100, (tx.confirmations / need) * 100)}%` }} /></div>
            {tx.height !== null && (
              <Row k="Block"><Link href={`/monero/explorer/block/${tx.height}`} rel="nofollow" prefetch={false}>{num(tx.height)}</Link></Row>
            )}
            {tx.time !== null && <Row k="Time">{utc(tx.time)} ({ago(tx.time)})</Row>}
            {tx.coinbase && <Row k="Type">Mining reward</Row>}
            {tx.fee !== null && <Row k="Fee">{xmr(tx.fee)} XMR</Row>}
            {tx.size !== null && <Row k="Size">{num(tx.size)} bytes</Row>}
            {tx.inputs !== null && tx.outputs !== null && !tx.coinbase && <Row k="Inputs / outputs">{tx.inputs} in, {tx.outputs} out</Row>}
            {tx.ringSize !== null && <Row k="Ring size">{tx.ringSize}</Row>}
          </div>
          {!tx.coinbase && (
            <div className="xe-card xe-hid">
              <h2>What nobody can see here</h2>
              <Row k="Sender">Hidden by Monero</Row>
              <Row k="Receiver">Hidden by Monero</Row>
              <Row k="Amount">Hidden by Monero</Row>
              <p className="xe-mut">
                That&apos;s normal. To prove you paid someone, give them the transaction key from your wallet, and they can check it
                in theirs. Never paste a seed or private key into a website.
              </p>
            </div>
          )}
        </>
      )}
    </ExplorerPage>
  );
}
