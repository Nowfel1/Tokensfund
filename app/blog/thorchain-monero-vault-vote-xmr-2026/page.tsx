import Header from "@/components/Header";
import Link from "next/link";

const TITLE = "THORChain Nodes Vote Yes on a Monero Vault: How Close Are Native XMR Swaps?";
const DESC =
  "On December 18, 2026, 67 of THORChain's 93 active nodes voted to let the network build its own Monero vault. What the vote switches on, why Monero needs a separate vault, the steps still left before native XMR swaps, and what could slow it down.";
const SHORT =
  "67 of 93 nodes voted yes. What the Monero vault vote means, what's still left, and what could slow it down.";
const BANNER = "https://tokensfund.xyz/blog/banner_thorchain_monero_vault.png";

export const metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "THORChain Monero vault",
    "THORChain XMR",
    "native XMR swap",
    "decentralized Monero swap",
    "ENABLEMONOVAULTKEYGEN",
    "swap BTC to XMR without KYC",
  ],
  alternates: { canonical: "/blog/thorchain-monero-vault-vote-xmr-2026" },
  openGraph: {
    type: "article",
    url: "/blog/thorchain-monero-vault-vote-xmr-2026",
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
          <span className="blog-tag">Privacy</span>
          <span className="blog-date">December 21, 2026</span>
        </div>

        <h1>{TITLE}</h1>

        <img
          src="/blog/banner_thorchain_monero_vault.png"
          alt="THORChain nodes approve a Monero vault: 67 of 93 votes"
          className="blog-banner"
          style={{ width: "100%", height: "auto", borderRadius: "12px", marginBottom: "2rem" }}
        />

        <p>
          THORChain&apos;s node operators have voted to let the network build its own{" "}
          <strong>Monero (XMR) vault</strong>. The vote crossed the two-thirds threshold at 15:56 UTC on{" "}
          <strong>December 18, 2026</strong>, and <strong>67 of the 93 active nodes</strong> now back it.
        </p>
        <p>
          It is the biggest step yet towards something the Monero community has wanted for years: swapping
          into and out of XMR on a decentralised protocol, with no company in the middle that could ask for
          ID, freeze a deposit or disappear. But the swaps are <strong>not live yet</strong>, and there are
          still several steps to go. Here is what the vote does, what&apos;s left, and what could slow it down.
        </p>

        <h2>What the vote switches on</h2>
        <p>
          The setting the nodes voted on is called <code>ENABLEMONOVAULTKEYGEN</code>. THORChain&apos;s
          documentation describes it as an economic setting that lets the network generate the key for a
          dedicated Monero &quot;monovault&quot;. The 62nd yes vote, the two-thirds mark, landed at block
          29,151,591, and the setting switched on there.
        </p>
        <p>
          Approving key generation is not the same as having a vault. As of December 20, the vault had not
          been built, there was no XMR pool, and XMR did not appear among THORChain&apos;s deposit addresses.
        </p>

        <h2>Why Monero needs its own vault</h2>
        <p>
          THORChain holds the funds for each blockchain in vaults whose keys are shared between the active
          nodes, so no single node can move them. Monero uses a different signing method from the one
          behind THORChain&apos;s main vaults, so it can&apos;t simply be added to the existing ones. It needs
          a separate vault, and the whole active node set takes part in creating its key.
        </p>

        <h2>The steps still left</h2>
        <p>THORChain set out the order on December 9, when nodes approved its v3.22 release:</p>
        <ol>
          <li><strong>Every node starts its Monero scanner.</strong> Part of the 3.22 rollout, though the scanner was halted again as of December 20.</li>
          <li><strong>Nodes vote to enable Monero vault key generation</strong> with two-thirds consensus. <em>Passed on December 18.</em></li>
          <li><strong>The vault is created during a later churn.</strong> A churn is THORChain&apos;s regular rotation of the nodes that hold its vaults.</li>
          <li><strong>The Treasury seeds a small amount of liquidity</strong>, so the first trades can be tested.</li>
        </ol>
        <p>
          Only after that, and once the Monero chain halt is lifted, can native XMR swaps open. Expect the
          first pool to be small: it is meant for testing, not for large trades.
        </p>

        <h2>What could slow it down</h2>
        <ul>
          <li>
            <strong>Churning is paused.</strong> The vault is created during a churn, and churning has been
            paused on-chain since 12:32 UTC on December 19. Until it resumes, the vault can&apos;t be built.
          </li>
          <li>
            <strong>Monero is still halted.</strong> As of December 20, the Monero chain and the XMR scanner
            were halted, and the network listed the Monero vault as not ready.
          </li>
          <li>
            <strong>The first attempt failed.</strong> A July 7 code change says the first full-set key
            generation, across about 95 nodes, failed at scale and jailed about 79 of them. Monero key
            generation was switched off so churns could restart. This time should go better, but it is a
            hard technical step, and a retry is possible.
          </li>
        </ul>
        <p>
          No date has been given. The honest answer is &quot;after the next successful churn that includes
          Monero key generation&quot;: possibly days, possibly longer.
        </p>

        <h2>Why this matters for Monero users</h2>
        <p>
          Over the past two years, Monero has been delisted from one large exchange after another, most
          recently <Link href="/blog/monero-cex-delisting-kucoin-2026">KuCoin</Link>. What&apos;s left is mostly
          instant exchanges: they need no account, but a company runs each one, and it can hold a deposit it
          flags, or, as the{" "}
          <Link href="/blog/pablo-cash-exit-scam-swap-safely-2026">Pablo.Cash reports</Link> showed, stop paying
          out altogether.
        </p>
        <p>
          A THORChain Monero pool would be different. Swaps would run on a protocol secured by its nodes, with
          no company that could ask for ID or keep your coins. Together with atomic swaps such as{" "}
          <a href="https://eigenwallet.org/" {...ext}>eigenwallet</a>, it would give XMR users a second
          route that doesn&apos;t depend on trusting an operator.
        </p>
        <p>
          It won&apos;t be risk-free. THORChain has had exploits and halts before, and a new chain integration
          is when bugs are most likely. Starting with small amounts makes sense for anyone, wherever they swap.
        </p>

        <h2>What TokensFund will do</h2>
        <p>
          THORChain is already one of the routes TokensFund compares, including deposits that need no memo
          for BTC, LTC, DOGE, ETH and XRP. When the Monero pool opens, we&apos;ll add XMR to that route, test it
          with a small swap, and announce it. Until then, XMR swaps on TokensFund go through the instant-exchange
          routes, and our <Link href="/monero">Monero Atlas</Link> lists other ways to get XMR, including
          trustless atomic swaps.
        </p>

        <h2>Sources</h2>
        <ul>
          <li><a href="https://bsc.news/news/thorchain-rune-monero-xmr-vault-approved" {...ext}>BSC News: THORChain nodes approve Monero vault with 67 votes</a></li>
          <li><a href="https://www.hokanews.com/2026/12/thorchain-nodes-approve-monero-vault.html" {...ext}>Hokanews: native XMR swaps remain pending</a></li>
          <li><a href="https://www.tokenpost.com/news/technology/79006" {...ext}>TokenPost: THORChain nodes vote to approve Monero vault</a></li>
          <li><a href="https://www.lookonchain.com/feeds/86769" {...ext}>Lookonchain: THORWallet&apos;s announcement</a></li>
        </ul>

        <h2>A note on risk</h2>
        <p>
          This post describes the state of THORChain&apos;s Monero integration as of December 21, 2026, based on
          public reports. Timelines can change, and nothing here is financial advice. Swap small amounts first
          on any new route.
        </p>

        <div className="blog-cta">
          <p>Compare XMR routes now, and get THORChain&apos;s the day it opens</p>
          <Link
            href="/swap/btc-to-xmr"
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
            Compare BTC → XMR →
          </Link>
        </div>
      </article>
    </main>
  );
}
