import Header from "@/components/Header";
import Link from "next/link";

const TITLE = "Bitcoin Bounced as Quantum Fear Faded. The Bigger Story Is the Coins That Moved";
const DESC =
  "Bitcoin touched $50,000 again on Christmas Day after falling to about $41,000 in the December quantum scare. But the price isn't the main change: about 1.7 million BTC left quantum-exposed addresses in 30 days, and developers have promised draft upgrades by the end of January. What's fixed, what isn't, and what to do.";
const SHORT =
  "The price bounced. More importantly, about 1.7M BTC left exposed addresses in 30 days. What's fixed, what isn't, and what to do.";
const URL = "/blog/bitcoin-rebound-quantum-exposed-coins-2026";
const BANNER = "https://tokensfund.xyz/blog/banner_bitcoin_quantum_rebound.png";

export const metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "bitcoin quantum",
    "bitcoin rebound December 2026",
    "quantum exposed bitcoin",
    "BIP-360",
    "BIP-361",
    "is my bitcoin quantum safe",
  ],
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    url: URL,
    title: TITLE,
    description: SHORT,
    images: [{ url: BANNER, width: 1200, height: 400 }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT, images: [BANNER] },
};

const ext = { target: "_blank", rel: "noopener noreferrer nofollow" } as const;

export default function Post() {
  return (
    <main className="wrap">
      <Header />

      <article className="blog-post">
        <div className="blog-post-meta">
          <span className="blog-tag">Markets</span>
          <span className="blog-date">December 27, 2026</span>
        </div>

        <h1>{TITLE}</h1>

        <img
          src="/blog/banner_bitcoin_quantum_rebound.png"
          alt="Bitcoin in quantum-exposed addresses fell from 7.19 million to 5.59 million BTC in a month"
          className="blog-banner"
          style={{ width: "100%", height: "auto", borderRadius: "12px", marginBottom: "2rem" }}
        />

        <p>
          Three weeks ago we wrote about{" "}
          <Link href="/blog/bitcoin-quantum-sell-off-december-2026">bitcoin&apos;s quantum sell-off</Link>.
          The fall went on for a few more days, to about <strong>$41,000</strong> on the weekend of
          December 5. On Christmas Day bitcoin went back above{" "}
          <strong>$50,000</strong> for a short time, reaching about $50,650, then slipped below it again.
        </p>
        <p>
          The headlines say the fear has faded. That&apos;s half right. The panic has faded, but the
          problem hasn&apos;t been fixed. What has changed is that the biggest holders have started to
          act on it, and that matters more than whether the price is just above or just below $50,000.
        </p>

        <h2>Why the price came back</h2>
        <ul>
          <li>
            <strong>December 5:</strong> OpenAI and Anthropic said in a joint statement that the newly
            found cryptographic weaknesses pose no current threat to public safety and don&apos;t affect
            the NIST post-quantum standards. Bitcoin jumped about 9% on the Monday after.
          </li>
          <li>
            <strong>December 22:</strong> Anthropic posted 222 technical notes on GitHub, including a
            review of one design for adding post-quantum backup signatures to bitcoin. Bitcoin rose from
            about $45,500 to $48,300 in under two hours.
          </li>
          <li>
            <strong>Short sellers were caught out.</strong> About $237.6 million of positions were
            liquidated on December 22–23, and around $198.5 million of that was shorts. Forced buying
            makes a rally look stronger than the news behind it.
          </li>
          <li>
            <strong>December 24–25:</strong> US spot bitcoin ETFs took in $281.7 million on Christmas
            Eve, after losing about $902 million the week before. The move above $50,000 came the next
            day, in thin holiday trading, and didn&apos;t hold.
          </li>
        </ul>
        <p>
          The notes are reviews of ideas. They aren&apos;t an upgrade, and they changed nothing on the
          bitcoin network. The price also remains well below the roughly $60,000 of late November.
        </p>

        <h2>The number that matters: 1.7 million BTC</h2>
        <p>
          A quantum attacker would need your <em>public key</em>, so the coins at risk first are those
          whose key is already visible on the blockchain. Glassnode&apos;s count of those coins has fallen
          sharply:
        </p>
        <ul>
          <li><strong>November 21:</strong> about 7.19 million BTC exposed.</li>
          <li><strong>December 22:</strong> about 5.59 million BTC, or 27.7% of supply.</li>
          <li><strong>Largest 30-day drop:</strong> about 1.73 million BTC, reported as the biggest on record.</li>
        </ul>
        <p>
          Much of this is exchanges tidying up. CryptoQuant&apos;s data shows Binance moving about
          506,400 BTC into new cold wallets between December 6 and 12, and Upbit said it moved coins on
          December 10 as a precaution. So this isn&apos;t proof that ordinary holders have acted, and the
          number can climb again whenever an address is reused. Still, it shows that a large share of
          the exposure can be removed today, before any upgrade exists.
        </p>

        <h2>What developers have promised</h2>
        <p>
          On December 3, nine bitcoin developers, signing as individuals, called post-quantum signatures
          their &quot;top priority&quot;. They plan to publish drafts by the <strong>end of January
          2027</strong>, and said they know of no concrete attack. Two proposals already have numbers:
        </p>
        <ul>
          <li>
            <strong>BIP-360</strong> adds a new type of output that keeps public keys off the chain until
            coins are spent. It is a draft, and it does not add quantum-resistant signatures by itself.
          </li>
          <li>
            <strong>BIP-361</strong> would phase out the old signatures over several years. It is also a
            draft, and it depends on a signature upgrade that doesn&apos;t exist yet.
          </li>
        </ul>

        <h2>What is not solved</h2>
        <ul>
          <li>
            <strong>Nothing is active.</strong> There is no activation date for any of this. SegWit took
            about 20 months from proposal to activation, and Taproot about 22.
          </li>
          <li>
            <strong>The oldest coins can&apos;t defend themselves.</strong> About 1.71 million BTC sit in
            early pay-to-public-key outputs, including coins linked to Satoshi. If the owners are gone,
            nobody can move them.
          </li>
          <li>
            <strong>There is no agreement on what to do about that.</strong> Freezing old coins could lock
            out real owners. Leaving them could hand them to whoever builds the first capable machine.
            This argument, more than the maths, is what could slow an upgrade down.
          </li>
        </ul>
        <p>
          The threat itself hasn&apos;t moved either way. No quantum computer able to break
          bitcoin&apos;s signatures has been publicly demonstrated.
        </p>

        <h2>What to do now</h2>
        <ul>
          <li><strong>Use a new receiving address every time.</strong> It&apos;s the simplest protection there is, and most wallets do it for you.</li>
          <li><strong>If you&apos;ve spent from an address that still holds coins,</strong> move the rest to a fresh address when fees are low. There&apos;s no need to rush.</li>
          <li><strong>If your coins sit on a fresh address you&apos;ve never spent from,</strong> you gain nothing by moving them today.</li>
          <li><strong>Expect one planned move later,</strong> once a quantum-resistant address type is live and your wallet supports it.</li>
          <li><strong>Ignore &quot;quantum-safe&quot; wallets and migrations.</strong> No official one exists. Anyone asking for your seed phrase is stealing from you.</li>
        </ul>

        <h2>What to watch next</h2>
        <p>
          The date that counts is the end of January. If the drafts arrive on time and developers broadly
          back one design, the recovery has something solid under it. If they slip, or the frozen-coins
          argument takes over, expect the fear to return. In our last post we said a price bounce
          wouldn&apos;t answer the bear case, and only a concrete upgrade plan would. That&apos;s still true.
        </p>

        <h2>Sources</h2>
        <ul>
          <li><a href="https://shattered.io/bitcoin-quantum-exposed-supply-drops-1-73m-btc-record-glassnode-dec-24/" {...ext}>Shattered: exposed supply falls 1.73M BTC (Glassnode data)</a></li>
          <li><a href="https://www.coindesk.com/markets/2026/12/21/bitcoin-s-quantum-exposed-supply-falls-by-1-56-million-btc-in-a-month" {...ext}>CoinDesk: which exchanges moved their coins</a></li>
          <li><a href="https://en.coinotag.com/bitcoin-below-50k-christmas-rally-retracement" {...ext}>COINOTAG: the move above $50,000 and back</a></li>
          <li><a href="https://www.archynewsy.com/bitcoin-holds-near-50-000-inflows-reach-281/" {...ext}>Archynewsy: ETF inflows on December 24</a></li>
          <li><a href="https://www.fxleaders.com/news/2026/12/23/bitcoin-rebounds-amid-quantum-relief-and-short-squeeze-bracing-for-10b-holiday-expiry/" {...ext}>FX Leaders: rebound and short liquidations</a></li>
          <li><a href="https://tldrdailynews.com/news/business/markets/bitcoin-rebounds-to-dollar48300-as-anthropic-notes-ease-quantum-threat-fears-cx4d7eyaco" {...ext}>TLDR Daily News: the December 22 notes</a></li>
          <li><a href="https://www.byteseu.com/2573560/" {...ext}>Bytes Europe: the December 7 rebound</a></li>
          <li><a href="https://knowingbitcoin.com/bitcoin-post-quantum-proposals/" {...ext}>Knowing Bitcoin: BIP-360, BIP-361 and what comes next</a></li>
        </ul>

        <h2>A note on risk</h2>
        <p>
          Nothing here is financial advice. Prices and figures come from public reports up to December 27,
          2026 and differ slightly between sources. Always check an address before you send, and never
          share a seed phrase.
        </p>

        <div className="blog-cta">
          <p>Swap bitcoin wallet to wallet, without an account</p>
          <Link
            href="/swap/btc-to-usdt"
            style={{
              display: "inline-block",
              textDecoration: "none",
              background: "var(--gold)",
              color: "#000",
              fontWeight: "700",
              padding: "12px 28px",
              borderRadius: "8px",
              fontSize: "1rem",
            }}
          >
            Compare BTC routes →
          </Link>
        </div>
      </article>
    </main>
  );
}
