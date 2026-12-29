import Link from "next/link";
import { notFound } from "next/navigation";
import { getBlock, num, utc, ago, kb, xmr, Block } from "@/lib/moneroNode";
import { ExplorerPage, SearchBox, Row, Down } from "@/components/XmrExplorer";

export const dynamic = "force-dynamic";
export const maxDuration = 30;
export const metadata = { title: "Monero Block", robots: { index: false, follow: false } };

const MAX_LIST = 300;

export default async function BlockPage({ params }: { params: { id: string } }) {
  const id = params.id.toLowerCase();
  if (!/^(\d{1,9}|[0-9a-f]{64})$/.test(id)) notFound();

  let b: Block | null = null;
  let down = false;
  try {
    b = await getBlock(id);
  } catch {
    down = true;
  }
  const tx = (h: string) => <Link href={`/monero/explorer/tx/${h}`} rel="nofollow" prefetch={false}>{h}</Link>;
  return (
    <ExplorerPage>
      <Link href="/monero/explorer" className="xe-k">← MONERO EXPLORER</Link>
      <h1>{b ? `Block ${num(b.height)}` : "Block"}</h1>
      {b && <p className="xe-hash">{b.hash}</p>}
      <SearchBox />
      {down && <Down />}
      {!down && !b && (
        <div className="xe-card">
          <h2>Block not found</h2>
          <p className="xe-mut">No block has this height or hash yet. A new block comes about every 2 minutes.</p>
        </div>
      )}
      {b && (
        <>
          <div className="xe-nav">
            {b.height > 0 ? <Link href={`/monero/explorer/block/${b.height - 1}`} rel="nofollow" prefetch={false}>← Previous</Link> : <span />}
            {b.confirmations > 1 ? <Link href={`/monero/explorer/block/${b.height + 1}`} rel="nofollow" prefetch={false}>Next →</Link> : <span />}
          </div>
          <div className="xe-card">
            <Row k="Time">{utc(b.time)} ({ago(b.time)})</Row>
            <Row k="Confirmations">{num(b.confirmations)}</Row>
            <Row k="Transactions">{num(b.txHashes.length)}</Row>
            <Row k="Size">{kb(b.size)}</Row>
            <Row k="Reward, including fees">{xmr(b.reward, 6)} XMR</Row>
            {b.minerTx && <Row k="Reward transaction">{tx(b.minerTx)}</Row>}
          </div>
          <div className="xe-card">
            <h2>Transactions</h2>
            {b.txHashes.length === 0 && <p className="xe-mut">This block has no transactions besides the mining reward.</p>}
            <ul className="xe-list">{b.txHashes.slice(0, MAX_LIST).map((h) => <li key={h}>{tx(h)}</li>)}</ul>
            {b.txHashes.length > MAX_LIST && <p className="xe-mut">And {num(b.txHashes.length - MAX_LIST)} more.</p>}
          </div>
        </>
      )}
    </ExplorerPage>
  );
}
