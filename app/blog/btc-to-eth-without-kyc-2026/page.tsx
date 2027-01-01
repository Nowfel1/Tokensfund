import Header from "@/components/Header";
import Link from "next/link";
import PairRate from "@/components/PairRate";

// Built on each visit, so the price in the article is always fresh.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "How to Swap BTC to ETH Without KYC, Wallet to Wallet (2027)",
  description: "Swap Bitcoin to Ethereum from your own wallet, with no account and no bridge. Live BTC to ETH price, the steps, the real costs, and when a service can still ask for ID.",
  keywords: ["swap BTC to ETH without KYC", "BTC to ETH no KYC", "bitcoin to ethereum wallet to wallet", "bitcoin to ethereum swap", "non custodial BTC ETH swap"],
  alternates: { canonical: "/blog/btc-to-eth-without-kyc-2026" },
  openGraph: {
    type: "article",
    url: "/blog/btc-to-eth-without-kyc-2026",
    title: "How to Swap BTC to ETH Without KYC, Wallet to Wallet (2027)",
    description: "From your own wallet, with no account and no bridge. The steps, the real costs, and the risks.",
    images: [{ url: "https://tokensfund.xyz/blog/banner_btc_eth_v2.png", width: 1200, height: 400 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "How to Swap BTC to ETH Without KYC, Wallet to Wallet (2027)",
    description: "From your own wallet, with no account and no bridge. The steps, the real costs, and the risks.",
    images: ["https://tokensfund.xyz/blog/banner_btc_eth_v2.png"],
  },
};

const ctaStyle = {
  display: "inline-block",
  textDecoration: "none",
  background: "var(--gold)",
  color: "#000",
  fontWeight: "700",
  padding: "12px 28px",
  borderRadius: "8px",
  fontSize: "1rem",
};

const brandStyle = {
  textDecoration: "none",
  color: "inherit",
};

const bannerStyle = {
  width: "100%",
  height: "auto",
  borderRadius: "12px",
  marginBottom: "2rem",
};

export default function Post() {
  return (
    <main className="wrap">
      <Header />

      <article className="blog-post">
        <div className="blog-post-meta">
          <span className="blog-tag">Guide</span>
          <span className="blog-date">Updated January 1, 2027</span>
        </div>

        <h1>How to Swap BTC to ETH Without KYC, Wallet to Wallet</h1>

        <img
          src="/blog/banner_btc_eth_v2.png"
          alt="How to swap BTC to ETH without KYC"
          className="blog-banner"
          style={bannerStyle}
        />

        <p>
          <strong>Short answer:</strong> open <Link href="/swap/btc-to-eth">BTC to ETH</Link>, paste your
          Ethereum address, pick a quote, and send Bitcoin from your own wallet to the one-time address
          shown. The ETH goes straight to your wallet. There is no account, no bridge and no wrapped token,
          and standard swaps need no ID.
        </p>

        <PairRate fromId="BTC" toId="ETH" from="BTC" to="ETH" />

        <h2>What you need</h2>
        <ul>
          <li><strong>Bitcoin in a wallet you control.</strong> Don&apos;t send straight from an exchange, because a refund may not reach you there.</li>
          <li><strong>An Ethereum address.</strong> It starts with 0x. Any normal Ethereum wallet works.</li>
          <li><strong>A Bitcoin refund address</strong>, in case the swap can&apos;t be completed.</li>
        </ul>

        <h2>How to swap BTC to ETH, step by step</h2>
        <ol>
          <li>Open <Link href="/swap/btc-to-eth">the BTC to ETH page</Link> and enter the amount of Bitcoin.</li>
          <li>Paste your Ethereum address and your Bitcoin refund address.</li>
          <li>Press <strong>Compare routes</strong>, and look at how much ETH each one pays.</li>
          <li>Choose a route and create the swap. Save your order code.</li>
          <li>Send the exact amount, once, to the address shown. If the page shows a memo, include it.</li>
          <li>Wait for Bitcoin to confirm. The ETH then arrives in your wallet.</li>
        </ol>

        <h2>Which type of route should you choose?</h2>
        <ul>
          <li><strong>A protocol</strong>, such as THORChain or Chainflip. No company holds your coins during the swap, and no support desk can ask you for documents.</li>
          <li><strong>An instant exchanger</strong>, such as Changee or CCE.Cash. Usually simple, and sometimes cheaper. It&apos;s a company, so it can hold a deposit that its anti-money-laundering check flags, and then ask for ID.</li>
        </ul>
        <p>
          If avoiding any ID request matters most to you, choose a protocol, even if it pays slightly less.
        </p>

        <h2>What it costs</h2>
        <p>
          Three things decide how much ETH you receive: the route&apos;s own fee, its spread, and the
          TokensFund fee of at most 0.5%. All three are already inside the quote. You also pay a normal
          Bitcoin network fee to send your deposit. For small amounts, that network fee can matter more than
          everything else, so check it in your wallet first.
        </p>
        <p>
          Our <Link href="/">homepage</Link> shows what each route really costs on BTC to ETH, compared with
          the market price.
        </p>

        <h2>Questions</h2>
        <h3>How long does it take?</h3>
        <p>Usually 10 to 60 minutes. Most of that is waiting for Bitcoin confirmations, so a very low network fee makes it slower.</p>
        <h3>Is there a minimum?</h3>
        <p>Yes, and each route sets its own. If your amount is too small, the route won&apos;t give a quote.</p>
        <h3>Do I need MetaMask, or to connect a wallet?</h3>
        <p>No. You only paste an address. TokensFund never asks to connect to your wallet, and never needs your seed phrase.</p>
        <h3>What if the swap fails?</h3>
        <p>The Bitcoin goes back to your refund address, minus network fees. That&apos;s why you should always enter one.</p>
        <h3>Can I swap ETH back to BTC?</h3>
        <p>Yes, the same way: <Link href="/swap/eth-to-btc">ETH to BTC</Link>.</p>

        <h2>A note on risk</h2>
        <p>
          Nothing here is financial advice. Crypto payments can&apos;t be reversed, so check the address and
          start with a small amount. Swaps can be taxed, and you are responsible for following the rules
          where you live. Our{" "}
          <Link href="/blog/how-to-swap-crypto-anonymously-2026">guide to swapping privately</Link> explains
          what a swap still reveals about you.
        </p>

        <div className="blog-cta">
          <p>Ready to swap BTC to ETH without KYC?</p>
          <a href="/swap/btc-to-eth" style={ctaStyle}>
            Swap BTC to ETH Now
          </a>
        </div>
      </article>
    </main>
  );
}
