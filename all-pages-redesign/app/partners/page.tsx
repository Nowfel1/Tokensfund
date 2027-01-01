import Header from "@/components/Header";
import { PROVIDERS_AND } from "@/lib/providerNames";

export const metadata = {
  title: "Powered By",
  description:
    `TokensFund is a non-custodial aggregator. Every swap is executed by established providers — ${PROVIDERS_AND} — and routed to the best rate.`,
  keywords: [
    "tokensfund powered by",
    "THORChain aggregator",
    "non custodial swap infrastructure",
  ],
  alternates: { canonical: "/partners" },
  openGraph: {
    type: "website",
    url: "/partners",
    title: "Powered By — The Protocols Behind TokensFund",
    description:
      `Every TokensFund swap runs on established, non-custodial routes: ${PROVIDERS_AND}.`,
    images: [
      {
        url: "https://tokensfund.xyz/og-image-v3.png",
        width: 1200,
        height: 630,
        alt: "TokensFund — Powered By",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Powered By — The Protocols Behind TokensFund",
    description:
      `Every TokensFund swap runs on established, non-custodial routes: ${PROVIDERS_AND}.`,
    images: ["https://tokensfund.xyz/og-image-v3.png"],
  },
};

const protocols = [
  {
    mark: "TC",
    name: "THORChain",
    url: "https://thorchain.org",
    bg: "linear-gradient(135deg,#13e8a8,#0fb37e)",
    blurb:
      "A decentralized, non-custodial liquidity protocol for swapping native assets like BTC and ETH across chains — no wrapped tokens, no custodian.",
  },
  {
    mark: "CF",
    name: "Chainflip",
    url: "https://chainflip.io",
    bg: "linear-gradient(135deg,#2775ca,#46a3ff)",
    blurb:
      "A decentralized cross-chain protocol that swaps native assets directly using its own on-chain liquidity.",
  },
];

export default function Partners() {
  return (
    <main className="wrap">
      <Header />

      <section className="hx in one">
        <div className="hx-text">
          <h1>Powered By</h1>
          <p className="hx-sub">
            TokensFund is an aggregator, not an exchange. It doesn&apos;t hold your funds or run its
            own order book — every swap is executed by established, non-custodial protocols, and
            TokensFund&apos;s job is simply to compare them live and route you to the best rate.
            These are the protocols that power your swaps:
          </p>
        </div>
      </section>

      <div className="g2 pw">
        {protocols.map((p) => (
          <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="bx">
            <span className="coin-ic" style={{ width: 46, height: 46, color: "#04121f", background: p.bg }}>{p.mark}</span>
            <h2>{p.name}</h2>
            <p>{p.blurb}</p>
          </a>
        ))}
      </div>

      <p>
        Because these protocols are non-custodial, your funds move directly between your own
        wallet and the protocol&apos;s one-time deposit address. TokensFund never takes custody
        at any point — it routes, it doesn&apos;t hold.
      </p>

      <section className="blog-cta">
        <p>See the rates for yourself</p>
        <a href="/" className="btn">Compare a Swap</a>
      </section>
    </main>
  );
}
