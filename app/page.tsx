import Link from "next/link";
import Script from "next/script";
import Header from "@/components/Header";
import { POSTS } from "@/lib/posts";
import SwapTerminal from "@/components/SwapTerminal";
import HomePairs from "@/components/HomePairs";
import RouteCosts from "@/components/RouteCosts";
import { computeRouteCostsWithin } from "@/lib/routeCosts";
import { FEE_PROMO_LINE } from "@/lib/fees";
import { ASSETS } from "@/lib/assets";

export const metadata = {
  alternates: { canonical: "/" },
};

// Auto-derived from lib/posts.ts — the homepage always links the two newest
// posts. This matters beyond looks: the homepage is the most-crawled page, so
// a link here is how new posts get discovered and indexed fastest.
const LATEST_POSTS = POSTS.slice(0, 2).map((p) => ({
  title: p.title,
  href: "/blog/" + p.slug,
}));

// Rebuild the page at most every 5 minutes, so it carries recent route costs.
export const revalidate = 300;

export default async function Home() {
  // Latest route costs, rendered into the page so the table is never empty on
  // first load. Gives up after 8 seconds; the table then loads them live.
  const rc = await computeRouteCostsWithin(8000);
  const initialCosts = rc && Object.keys(rc.costs).length ? { costs: rc.costs, updatedAt: rc.updatedAt } : null;
  return (
    <main className="wrap hp">
      <Header />

      <section className="hp-head">
        <h1>Swap crypto without an account</h1>
        <p>
          Bitcoin, Monero, Ethereum and more, from your own wallet to your own wallet. Compare live
          quotes and pick the one you want. No KYC for standard swaps, and we never hold your funds.
        </p>
      </section>

      <div className="hp-swap" id="swap">
        <SwapTerminal />
        <p className="hp-facts">
          {FEE_PROMO_LINE}. On Tor Browser&apos;s Safest setting, use the{" "}
          <a href="/lite">version without JavaScript</a>.
        </p>
      </div>

      <RouteCosts initial={initialCosts} />

      <section className="hp-sec">
        <h2>Popular swaps</h2>
        <HomePairs />
        <p className="hp-note">Market rates by CoinGecko. Your quote already includes every fee, so it will be a little lower.</p>
      </section>

      <section className="hp-sec" id="how">
        <h2>How a swap works</h2>
        <ol className="hp-steps">
          <li><h3>Enter the amount and your address</h3><p>Choose from {ASSETS.length} coins. Add a refund address too, in case the swap can&apos;t be completed.</p></li>
          <li><h3>Compare the quotes</h3><p>Look at the amount you will receive. Our fee is already in that number.</p></li>
          <li><h3>Send one deposit</h3><p>Use your own wallet. The new coin goes straight to your address, and you can follow it on your order page.</p></li>
        </ol>
      </section>

      <section className="hp-sec hp-two">
        <div>
          <h2>Free Monero tools</h2>
          <ul className="hp-links">
            <li><a href="/monero/markets">Which exchanges still list Monero</a></li>
            <li><a href="/monero/explorer">Check a Monero payment</a></li>
            <li><a href="/monero">Wallets and places to spend XMR</a></li>
          </ul>
        </div>
        <div>
          <h2>From the blog</h2>
          <ul className="hp-links">
            {LATEST_POSTS.map((p) => (
              <li key={p.href}><Link href={p.href}>{p.title}</Link></li>
            ))}
            <li><Link href="/blog">All posts</Link></li>
          </ul>
        </div>
      </section>

      {/* Monerica's official badge, exactly as their listing provides it. */}
      <div className="reviews-strip">
        <div className="reviews-strip-row">
          <a
            href="https://monerica.com/site/tokensfund"
            target="_blank"
            rel="noopener"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              padding: "8px 14px",
              fontFamily: "Arial,Helvetica,sans-serif",
              fontSize: "14px",
              fontWeight: "bold",
              lineHeight: 1.2,
              color: "#ffffff",
              backgroundColor: "#1d1d1d",
              border: "1px solid #ff6600",
              borderRadius: "8px",
              textDecoration: "none",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                background: "#ffffff",
                borderRadius: "4px",
                padding: "3px 5px",
                lineHeight: 0,
              }}
            >
              <img
                src="https://cdn.monerica.com/directorycontent/images/monerica-logo.png"
                alt="Monerica"
                height={18}
                style={{ height: "18px", width: "auto", display: "block", border: 0 }}
              />
            </span>
            Review Tokensfund on Monerica
          </a>
          {/* Trustpilot's official Review Collector. The free plan only has the
              light theme, so it sits on its own row under the Monerica badge. */}
          <div
            className="trustpilot-widget"
            data-locale="en-US"
            data-template-id="56278e9abfbbba0bdcd568bc"
            data-businessunit-id="6a3d464b9af2e359f1a069ec"
            data-style-height="52px"
            data-style-width="100%"
            data-token="31a2e6b0-8262-46b2-88ee-ddddf3c5cee4"
            style={{ width: "240px", flex: "0 0 auto" }}
          >
            <a href="https://www.trustpilot.com/review/tokensfund.xyz" target="_blank" rel="noopener">
              Trustpilot
            </a>
          </div>
        </div>
      </div>
      <Script
        src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
        strategy="afterInteractive"
      />

    </main>
  );
}
