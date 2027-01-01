import Link from "next/link";
import Script from "next/script";
import Header from "@/components/Header";
import { POSTS } from "@/lib/posts";
import SwapTerminal from "@/components/SwapTerminal";
import HomePairs from "@/components/HomePairs";
import CoinIcon from "@/components/CoinIcon";
import RouteCosts from "@/components/RouteCosts";
import { lastRouteCosts } from "@/lib/routeCosts";
import { FEE_PCT } from "@/lib/fees";
import { ASSETS, LIVE_PROVIDERS } from "@/lib/assets";

export const metadata = {
  alternates: { canonical: "/" },
};

// Coins shown as icons under the headline. The "+" counts the rest.
const HERO_COINS = ["BTC", "XMR", "ETH", "ZEC", "SOL", "LTC", "USDT"];

// Auto-derived from lib/posts.ts — the homepage always links the two newest
// posts. This matters beyond looks: the homepage is the most-crawled page, so
// a link here is how new posts get discovered and indexed fastest. Chip titles
// are truncated to keep the strip compact.
function chipTitle(title: string, max = 48): string {
  if (title.length <= max) return title;
  const cut = title.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")) + "\u2026";
}

const LATEST_POSTS = POSTS.slice(0, 2).map((p) => ({
  tag: p.tag,
  title: chipTitle(p.title),
  href: "/blog/" + p.slug,
}));

// Built on each visit, so the market rates are fresh. Nothing slow may run here:
// the route costs come from a saved copy (see lib/routeCosts.ts).
export const dynamic = "force-dynamic";

export default async function Home() {
  // The last known costs, so the table is never empty while it loads new ones.
  const rc = await lastRouteCosts();
  const initialCosts = rc && Object.keys(rc.costs).length ? { costs: rc.costs, updatedAt: rc.updatedAt } : null;
  return (
    <main className="wrap">
      <Header />

      <section className="hx">
        <div className="hx-text">
          <div>
            <span className="hx-live"><i />Comparing {LIVE_PROVIDERS.length} routes live</span>
            <h1>
              Swap crypto.<br />
              No account.<br />
              <span>Your own wallet.</span>
            </h1>
            <p className="hx-sub">
              Compare live quotes, pick the one you want, and the coins go straight to you. No KYC
              for standard swaps, and we never hold your funds.
            </p>
          </div>

          <div className="hx-foot">
            <div className="hx-coins">
              {HERO_COINS.map((id) => <CoinIcon key={id} id={id} size={40} />)}
              <span className="hx-more">+{ASSETS.length - HERO_COINS.length}</span>
            </div>
            <ul className="hx-facts">
              <li><b>{FEE_PCT} or less</b>our fee, already in the quote</li>
              <li><b>Works on Tor</b>with our own .onion address</li>
              <li><b>No JavaScript?</b><a href="/lite">Use the simple version</a></li>
            </ul>
          </div>
        </div>

        <div className="hx-card" id="swap">
          <SwapTerminal />
          <noscript>
            <p className="hx-nojs">This form needs JavaScript. <a href="/lite">Use the simple version</a>.</p>
          </noscript>
        </div>
      </section>

      <section className="hx-sec">
        <div className="hx-row">
          <h2>Popular swaps</h2>
          <span>Market rates by <a href="https://www.coingecko.com/" target="_blank" rel="noopener noreferrer">CoinGecko</a>. Your quote includes every fee.</span>
        </div>
        <HomePairs />
      </section>

      <RouteCosts initial={initialCosts} />

      <section className="hiw2" id="how">
        <h2 className="hiw2-title">How a swap works</h2>
        <div className="hiw2-grid">
          <div className="hiw2-card">
            <span className="hx-n">1</span>
            <h3>Pick your pair</h3>
            <p>Choose the coin you have and the coin you want. There are {ASSETS.length}, including Monero and Zcash.</p>
          </div>
          <div className="hiw2-card">
            <span className="hx-n">2</span>
            <h3>Compare routes</h3>
            <p>See every live quote side by side. Our fee is already in the number, so compare what you will receive.</p>
          </div>
          <div className="hiw2-card">
            <span className="hx-n">3</span>
            <h3>Receive in your wallet</h3>
            <p>Send one deposit, and the new coin comes straight to your address. If a swap can&apos;t be completed, you get a refund.</p>
          </div>
        </div>
      </section>

      <div className="blog-chips">
        {LATEST_POSTS.map((p) => (
          <Link key={p.href} href={p.href} className="blog-chip">
            <span className="blog-chip-tag">{p.tag}</span> {p.title}
          </Link>
        ))}
        <Link href="/blog" className="blog-chip more">All posts →</Link>
      </div>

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
