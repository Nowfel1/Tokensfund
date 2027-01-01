import Header from "@/components/Header";
import { LIVE_PROVIDERS_ORDERED, PROVIDER_INFO, PROVIDERS_AND, isProtocol } from "@/lib/providerNames";
import type { ProviderId } from "@/lib/types";

const OG = {
  title: "Powered By — The Routes Behind TokensFund",
  description: `Every TokensFund swap is carried out by an independent route: ${PROVIDERS_AND}.`,
};

export const metadata = {
  title: "Powered By",
  description: `TokensFund is a non-custodial aggregator. Every swap is executed by an established provider — ${PROVIDERS_AND} — and you choose which one.`,
  keywords: ["tokensfund powered by", "THORChain aggregator", "non custodial swap infrastructure"],
  alternates: { canonical: "/partners" },
  openGraph: {
    type: "website",
    url: "/partners",
    ...OG,
    images: [{ url: "https://tokensfund.xyz/og-image-v4.jpg", width: 1200, height: 630, alt: "TokensFund — Powered By" }],
  },
  twitter: { card: "summary_large_image", ...OG, images: ["https://tokensfund.xyz/og-image-v4.jpg"] },
};

// Only the routes in LIVE_PROVIDERS (lib/assets.ts) are shown.
const ABOUT: Record<ProviderId, { url: string; bg: string; text: string }> = {
  thorchain: {
    url: "https://thorchain.org",
    bg: "linear-gradient(135deg,#13e8a8,#0fb37e)",
    text: "Swaps native coins such as BTC and ETH across blockchains, with no wrapped tokens.",
  },
  chainflip: {
    url: "https://chainflip.io",
    bg: "linear-gradient(135deg,#2775ca,#46a3ff)",
    text: "Swaps native coins directly, using its own on-chain liquidity.",
  },
  cce: {
    url: "https://cce.cash",
    bg: "linear-gradient(135deg,#f4c64e,#f0a63a)",
    text: "Supports many coins and networks, including Monero and USDT on Tron.",
  },
  changee: {
    url: "https://changee.com",
    bg: "linear-gradient(135deg,#b79cff,#8f6bff)",
    text: "Supports many coins, including Monero and Zcash.",
  },
};

export default function Partners() {
  return (
    <main className="wrap">
      <Header />

      <section className="hx in one">
        <div className="hx-text">
          <h1>Powered By</h1>
          <p className="hx-sub">
            TokensFund is an aggregator, not an exchange. It doesn&apos;t hold your funds or run its own order
            book. Every swap is carried out by one of these routes. We compare their quotes live, and you choose.
          </p>
        </div>
      </section>

      <div className="g2 pw">
        {LIVE_PROVIDERS_ORDERED.map((id) => (
          <a key={id} href={ABOUT[id].url} target="_blank" rel="noopener noreferrer" className="bx">
            <span className="coin-ic" style={{ width: 46, height: 46, color: "#04121f", background: ABOUT[id].bg }}>
              {PROVIDER_INFO[id].mark}
            </span>
            <h2>{PROVIDER_INFO[id].name}</h2>
            <p>{isProtocol(id) ? "Decentralised protocol." : "Instant exchanger."} {ABOUT[id].text}</p>
          </a>
        ))}
      </div>

      <p>
        On a decentralised protocol, no company holds your coins during the swap. An instant exchanger is a company: it
        holds them for the minutes the swap takes, and it can stop a deposit that its anti-money-laundering check
        flags. TokensFund never holds them.
      </p>

      <section className="blog-cta">
        <p>See the rates for yourself</p>
        <a href="/" className="btn">Compare a Swap</a>
      </section>
    </main>
  );
}
