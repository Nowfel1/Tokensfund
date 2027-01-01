import Link from "next/link";
import Header from "@/components/Header";
import MoneroTabs from "@/components/MoneroTabs";
import { OWN_NODE } from "@/lib/moneroNode";
import "@/app/monero/explorer/explorer.css";

// Shared parts of the /monero/explorer pages. No JavaScript is needed.

export function ExplorerPage({ title, sub, hash, back, children, extra }: {
  title: string; sub?: string; hash?: string; back?: boolean; children: React.ReactNode; extra?: React.ReactNode;
}) {
  return (
    <main className="wrap">
      <Header />
      <MoneroTabs active="/monero/explorer" />
      <section className="hx in one mo">
        <div className="hx-text">
          {back
            ? <Link href="/monero/explorer" className="hx-live">← Monero Explorer</Link>
            : <span className="hx-live">Monero Explorer</span>}
          <h1>{title}</h1>
          {sub && <p className="hx-sub">{sub}</p>}
          {hash && <p className="xe-hash">{hash}</p>}
        </div>
        <SearchBox />
        {extra}
      </section>
      <section className="xe">
        {children}
        <GetXmr text="Compare live routes. No account." />
        <p className="end-note">
          {OWN_NODE
            ? "Data comes from our own Monero node."
            : "Data comes from public Monero nodes run by volunteers. Our server asks them for you: they see what was looked up, but not your IP address."}{" "}
          For a large payment, always confirm it in your own wallet. See also{" "}
          <Link href="/monero/markets">Monero Markets</Link> and the <Link href="/monero">Monero Atlas</Link>.
        </p>
      </section>
    </main>
  );
}

/** The "Need XMR?" strip at the end of the Monero pages. */
export function GetXmr({ text }: { text: string }) {
  return (
    <div className="xe-get">
      <div><b>Need XMR?</b> <span>{text}</span></div>
      <div className="btns">
        <Link href="/swap/btc-to-xmr" className="btn">BTC → XMR</Link>
        <Link href="/swap/usdt-trc20-to-xmr" className="btn o">USDT → XMR</Link>
      </div>
    </div>
  );
}

function SearchBox() {
  return (
    <form action="/api/xmr-search" method="post" className="xe-search">
      <input
        name="q" aria-label="Transaction ID, block height or block hash"
        placeholder="Transaction ID, block height or block hash"
        autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={400}
      />
      <button type="submit" className="btn">Search</button>
    </form>
  );
}

export function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return <div className="xe-r"><span>{k}</span><b>{children}</b></div>;
}

export function Down() {
  return (
    <div className="bx">
      <h2>Can&apos;t reach the Monero network right now</h2>
      <p className="xe-mut">
        None of the nodes we use answered. This doesn&apos;t mean anything is wrong with your transaction.
        Reload this page in a minute.
      </p>
    </div>
  );
}
