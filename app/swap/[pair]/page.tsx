import Link from "next/link";
import Header from "@/components/Header";
import { notFound } from "next/navigation";
import SwapTerminal from "@/components/SwapTerminal";
import CoinIcon from "@/components/CoinIcon";
import PairRate, { fmtRate } from "@/components/PairRate";
import { PAIRS, PAIR_BY_SLUG, displaySym, relatedPairs } from "@/lib/pairs";
import { marketPrices } from "@/lib/marketPrices";
import { FEE_SHORT } from "@/lib/fees";

// Built on each visit, so the price on the page is always fresh.
export const dynamic = "force-dynamic";

export function generateMetadata({ params }: { params: { pair: string } }) {
  const pair = PAIR_BY_SLUG.get(params.pair);
  if (!pair) return {};
  const url = "/swap/" + pair.slug;
  return {
    title: pair.title,
    description: pair.description,
    keywords: [
      `swap ${displaySym(pair.fromId)} to ${displaySym(pair.toId)}`,
      `${displaySym(pair.fromId)} to ${displaySym(pair.toId)} no kyc`,
      `exchange ${pair.fromLabel} to ${pair.toLabel}`,
      `${displaySym(pair.fromId)} ${displaySym(pair.toId)} best rate`,
      "non custodial swap",
    ],
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: pair.title,
      description: pair.description,
      // Nested metadata objects REPLACE the parent's rather than merging, so
      // the layout's default image must be repeated here or shares render
      // with no picture.
      images: [
        {
          url: "/og-image-v4.jpg",
          width: 1200,
          height: 630,
          alt: pair.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pair.title,
      description: pair.description,
      images: ["/og-image-v4.jpg"],
    },
  };
}

export default async function PairPage({ params }: { params: { pair: string } }) {
  const pair = PAIR_BY_SLUG.get(params.pair);
  if (!pair) notFound();

  // FAQPage structured data — eligible for FAQ rich results and, more
  // usefully, tells search engines exactly what this page answers.
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: pair.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const others = relatedPairs(pair);
  const fromSym = displaySym(pair.fromId);
  const toSym = displaySym(pair.toId);
  const prices = await marketPrices();
  const rate = prices[pair.fromId] / prices[pair.toId]; // NaN when a price is missing

  return (
    <main className="wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <Header />

      <section className="hx in pair">
        <div className="hx-text">
          <div>
            <div className="hx-coins hx-big">
              <CoinIcon id={pair.fromId} size={66} /><CoinIcon id={pair.toId} size={66} />
            </div>
            <h1>Swap {fromSym} to {toSym}</h1>
            <p className="hx-sub">{pair.intro}</p>
          </div>

          <div className="hx-foot">
            {rate > 0 && fromSym !== toSym && (
              <p className="hx-rate">
                <b>1 {fromSym} ≈ {fmtRate(rate)} {toSym}</b>
                Market rate by CoinGecko. Your quote includes every fee.
              </p>
            )}
            <ul className="hx-ok">
              <li>Non-custodial</li>
              <li>No account</li>
              <li>No KYC for standard swaps</li>
              <li>{FEE_SHORT}</li>
            </ul>
          </div>
        </div>

        <div className="hx-card" id="swap">
          <SwapTerminal initialFrom={pair.fromId} initialTo={pair.toId} />
          <noscript>
            <p className="hx-nojs">
              This form needs JavaScript. <a href={`/lite?from=${pair.fromId}&to=${pair.toId}`} rel="nofollow">Use the simple version</a>.
            </p>
          </noscript>
        </div>
      </section>

      <div className="hx-sec g2">
        <section className="bx">
          <PairRate fromId={pair.fromId} toId={pair.toId} from={fromSym} to={toSym} />
        </section>
        <section className="bx">
          <h2>What to know about this route</h2>
          <ul>
            {pair.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="hx-sec">
        <h2>How it works</h2>
        <ol className="g4 st">
          <li className="bx">Enter the amount and the {pair.toLabel} address where you want to receive funds.</li>
          <li className="bx">Compare the live quotes from every route that supports {fromSym} → {toSym}.</li>
          <li className="bx">Send one deposit of {pair.fromLabel} from your own wallet to the one-time address shown.</li>
          <li className="bx">Track the swap on-site until the {pair.toLabel} arrives at your address.</li>
        </ol>
      </section>

      <section className="hx-sec">
        <h2>Questions</h2>
        <dl className="g2 qa">
          {pair.faqs.map((f) => (
            <div key={f.q} className="bx">
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Plain links: the Monero pages must open even if a script is lost on Tor. */}
      {(fromSym === "XMR" || toSym === "XMR") && (
        <section className="hx-sec">
          <h2>Before and after your swap</h2>
          <div className="g3">
            <a href="/monero/markets" className="bx lk">Live XMR price and who still lists it</a>
            <a href="/monero/explorer" className="bx lk">Check a Monero payment</a>
            <a href="/monero" className="bx lk">Pick a Monero wallet</a>
          </div>
        </section>
      )}

      <section className="hx-sec">
        <h2>Related pairs</h2>
        <ul className="hx-pairs rel">
          {others.map((p) => (
            <li key={p.slug}>
              <Link href={"/swap/" + p.slug}>
                <span className="hx-two"><CoinIcon id={p.fromId} size={33} /><CoinIcon id={p.toId} size={33} /></span>
                <b>Swap {displaySym(p.fromId)} → {displaySym(p.toId)}</b>
              </Link>
            </li>
          ))}
          <li>
            <Link href="/sitemap"><b>All swap pairs</b></Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
