import Link from "next/link";
import Header from "@/components/Header";
import MoneroTabs from "@/components/MoneroTabs";
import { OWN_NODE } from "@/lib/moneroNode";
import "@/app/monero/explorer/explorer.css";

// Shared parts of the /monero/explorer pages. No JavaScript is needed.

export function ExplorerPage({ children }: { children: React.ReactNode }) {
  return (
    <main className="wrap">
      <Header />
      <section className="xe">
        <MoneroTabs active="/monero/explorer" />
        {children}
        <div className="xe-get">
          <div><b>Need XMR?</b> <span>Compare live routes. No account.</span></div>
          <div className="xe-get-b">
            <Link href="/swap/btc-to-xmr" className="atl-bt">BTC → XMR</Link>
            <Link href="/swap/usdt-trc20-to-xmr" className="atl-bt o">USDT → XMR</Link>
          </div>
        </div>
        <p className="xe-src">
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

export function SearchBox() {
  return (
    <form action="/api/xmr-search" method="post" className="xe-search">
      <input
        name="q" aria-label="Transaction ID, block height or block hash"
        placeholder="Transaction ID, block height or block hash"
        autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} maxLength={400}
      />
      <button type="submit">Search</button>
    </form>
  );
}

export function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return <div className="xe-r"><span>{k}</span><b>{children}</b></div>;
}

export function Down() {
  return (
    <div className="xe-card">
      <h2>Can&apos;t reach the Monero network right now</h2>
      <p className="xe-mut">
        None of the nodes we use answered. This doesn&apos;t mean anything is wrong with your transaction.
        Reload this page in a minute.
      </p>
    </div>
  );
}
