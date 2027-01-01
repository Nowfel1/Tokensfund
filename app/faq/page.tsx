import Header from "@/components/Header";
import { FEE_FAQ_ANSWER } from "@/lib/fees";
import { ASSETS } from "@/lib/assets";
import { LIVE_PROVIDERS_ORDERED, PROVIDER_INFO, isProtocol } from "@/lib/providerNames";

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about swapping crypto on TokensFund without KYC: how non-custodial swaps work, supported assets and protocols, fees, safety, and privacy.",
  keywords: [
    "tokensfund faq",
    "no KYC crypto swap faq",
    "non custodial swap questions",
    "crypto swap fees",
    "is tokensfund safe",
  ],
  alternates: { canonical: "/faq" },
  openGraph: {
    type: "website",
    url: "/faq",
    title: "TokensFund FAQ — No-KYC Crypto Swaps",
    description:
      "How non-custodial swaps work, which routes and coins are supported, fees, safety, and privacy — answered.",
    images: [
      {
        url: "https://tokensfund.xyz/og-image-v3.png",
        width: 1200,
        height: 630,
        alt: "TokensFund — Frequently Asked Questions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "TokensFund FAQ — No-KYC Crypto Swaps",
    description:
      "How non-custodial swaps work, which routes and coins are supported, fees, safety, and privacy — answered.",
    images: ["https://tokensfund.xyz/og-image-v3.png"],
  },
};

// Coins and routes come from lib/assets.ts, so these answers stay right when
// one is added or removed.
const list = (a: string[], conj = "and") => (a.length > 1 ? `${a.slice(0, -1).join(", ")} ${conj} ${a[a.length - 1]}` : a[0] ?? "");
// Coins on one network first, then those on several: "USDT on Ethereum, Tron and …".
const networks = (symbol: string) => ASSETS.filter((a) => a.symbol === symbol).map((a) => a.chain);
const SYMBOLS = Array.from(new Set(ASSETS.map((a) => a.symbol)));
const COINS = [
  ...SYMBOLS.filter((s) => networks(s).length === 1).map((s) => (s === "GRAM" ? "GRAM (formerly Toncoin)" : s)),
  ...SYMBOLS.filter((s) => networks(s).length > 1).map((s) => `${s} on ${list(networks(s))}`),
];
const names = (protocol: boolean) =>
  list(LIVE_PROVIDERS_ORDERED.filter((p) => isProtocol(p) === protocol).map((p) => PROVIDER_INFO[p].name));

// Single source of truth: the visible FAQ and the JSON-LD schema are both built
// from this array, so they can never fall out of sync.
const faqs = [
  {
    section: "The basics",
    q: "What is TokensFund?",
    a: "TokensFund is a non-custodial cross-chain swap aggregator. Instead of giving you a single exchange's price, it compares live quotes from several independent swap routes, shows the best one first, and lets you choose. There's no account, standard swaps need no KYC, and your funds never pass through us.",
  },
  {
    section: "The basics",
    q: "Do I need an account or to complete KYC?",
    a: "No. There's no account and no email, and standard swaps need no KYC. You enter what you want to swap, get a one-time deposit address, send from your own wallet, and receive in your own wallet. One exception to know about: an instant exchanger is a company, so it can hold a deposit that its anti-money-laundering check flags, and then ask for ID. A decentralised protocol can't. The table on the homepage shows which type each route is.",
  },
  {
    section: "The basics",
    q: "Which assets can I swap?",
    a: `There are ${ASSETS.length} to choose from: ${COINS.slice(0, -1).join(", ")}, and ${COINS[COINS.length - 1]}. The swap form always shows the current list.`,
  },
  {
    section: "The basics",
    q: "Which routes does TokensFund compare?",
    a: `${names(true)} are decentralised protocols. ${names(false)} are instant exchangers, which are companies. You always see which route a quote comes from before you confirm. The route you choose carries out the swap; TokensFund only compares the quotes and creates the order.`,
  },
  {
    section: "Using TokensFund",
    q: "How does a swap work, step by step?",
    a: "Choose the asset you're sending and the one you want to receive, then enter the amount, your destination address and a refund address. Compare the live quotes and pick one. Your order page shows a one-time deposit address: send the exact amount to it from your own wallet, and the new coin arrives at your destination address.",
  },
  {
    section: "Using TokensFund",
    q: "Why do you ask for both a destination address and a refund address?",
    a: "The destination address is where your new coins are sent. The refund address is where your original coins can go back if the swap can't be completed, for example because the rate moved too far. Some routes need it, and some always send refunds to the wallet you paid from. So enter a refund address every time, and pay from your own wallet, not from an exchange.",
  },
  {
    section: "Using TokensFund",
    q: "How long does a swap take?",
    a: "Most of the wait is your deposit confirming on its own network: often under a minute on Solana, a few minutes on Ethereum, about 20 minutes for Monero, and 10 to 60 minutes for Bitcoin. After that, the payout is usually sent within minutes. Your order page shows the progress.",
  },
  {
    section: "Using TokensFund",
    q: "Can I track a swap in progress?",
    a: "Yes. Every swap has its own private page with a 12-character order code. Save the link, or enter the code on the Order status page. It shows when your deposit is seen, when the swap is running and when your coins are sent. The status comes from the route, so it can be a few minutes behind.",
  },
  {
    section: "Trust & safety",
    q: "Is TokensFund custodial? Do you ever hold my funds?",
    a: "No. You send your coins straight to the route you choose, and the new ones go straight to your wallet. We never hold them and have no access to them. If that route is an instant exchanger, the company holds your coins for the minutes the swap takes. With a decentralised protocol, no company holds them.",
  },
  {
    section: "Trust & safety",
    q: "Is it safe? What are the risks?",
    a: "We never hold your money, so there is no balance with us that could be frozen or stolen. But every cross-chain swap has risks. Sending the wrong coin or using the wrong network can mean losing it. The rate can move before the swap runs. A protocol can have a bug, and an instant exchanger can hold a deposit or stop paying. Check the coin, the network and the amount before you send, and start with a small amount.",
  },
  {
    section: "Trust & safety",
    q: "What happens if a swap fails or I send the wrong amount?",
    a: "If a swap can't be completed, the route sends your original coins back, minus network fees. Depending on the route, they go to your refund address or to the wallet you paid from. Send the exact amount shown, in one payment and on the right network. A different amount can delay or cancel the swap, and coins sent on the wrong network can be lost. If a swap looks stuck, send us your order code on Telegram.",
  },
  {
    section: "Trust & safety",
    q: "Who is behind TokensFund?",
    a: "TokensFund is a small, independent project that does one thing: compare swap routes honestly. You can reach us on X and Telegram. We hold none of your funds and don't ask who you are, so you don't have to trust us with either.",
  },
  {
    section: "Fees & rates",
    q: "How does TokensFund make money? Do you charge a fee?",
    a: FEE_FAQ_ANSWER,
  },
  {
    section: "Fees & rates",
    q: "Will I get exactly the rate I'm quoted?",
    a: "Not always. Quotes are live estimates, not guarantees. The amount can go up or down with the market until your deposit confirms and the swap runs. Every fee is already in the number you see, so compare the amounts you would receive.",
  },
  {
    section: "Fees & rates",
    q: "Are there minimum or maximum swap amounts?",
    a: "Yes. We set no limits of our own, but every route has a minimum, and some have a maximum. If your amount is outside a route's limits, that route shows as unavailable. Always send the amount on your order page: a deposit outside the limits can be lost. On very small swaps, network fees can also take a large share.",
  },
  {
    section: "Privacy & legal",
    q: "What data do you collect?",
    a: "No name, no email and no ID. When you create a swap, we save an order record with the coins, the amounts, your addresses and the route, so you can follow the swap and we can help if something goes wrong. It isn't linked to your name or your IP address, and we delete it if you ask. The privacy policy has the details.",
  },
  {
    section: "Privacy & legal",
    q: "Is using TokensFund legal?",
    a: "Using non-custodial swap tools is permitted in most places, but laws and tax rules vary by jurisdiction. You're responsible for complying with the rules where you live, including any tax obligations on your swaps. TokensFund is a routing interface, not a financial or legal advisor, and nothing here is financial or legal advice.",
  },
  {
    section: "Privacy & legal",
    q: "Do you report swaps to any authority?",
    a: "TokensFund doesn't collect the identity information that reporting would require. If a valid legal order requires it, we may have to hand over what we have, which is an order record without your name. You are responsible for your own tax reporting: in many countries, swapping one coin for another is a taxable event.",
  },
];

const sections = Array.from(new Set(faqs.map((f) => f.section)));

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function FAQ() {
  return (
    <main className="wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <Header />

      <section className="hx in one">
        <div className="hx-text">
          <h1>Frequently Asked Questions</h1>
          <p className="hx-sub">
            Everything you need to know about swapping with TokensFund — no account required.
          </p>
        </div>
      </section>

      {/* <details> opens and closes without JavaScript. */}
      {sections.map((section) => (
        <section key={section} className="fq">
          <h2>{section}</h2>
          <div>
            {faqs
              .filter((f) => f.section === section)
              .map((f) => (
                <details key={f.q} className="bx" open={f === faqs[0]}>
                  <summary><h3>{f.q}</h3></summary>
                  <p>{f.a}</p>
                </details>
              ))}
          </div>
        </section>
      ))}

      <section className="blog-cta">
        <p>Ready to swap, no account needed?</p>
        <a href="/" className="btn">Swap Now at TokensFund</a>
      </section>
    </main>
  );
}
