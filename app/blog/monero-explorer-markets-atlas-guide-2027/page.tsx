import Header from "@/components/Header";
import Link from "next/link";

const TITLE = "How to Check a Monero Payment, Find a Market and Pick a Wallet: Three Free Tools";
const DESC =
  "We built three free Monero pages: an explorer to check a payment, live XMR prices from the exchanges that still list it, and a guide to wallets and places to spend it. How to use each one, and what they can't do.";
const SHORT = "Check a payment, see where XMR still trades, and pick a wallet. What each tool does, and what it can't.";
const URL = "/blog/monero-explorer-markets-atlas-guide-2027";
const BANNER = "https://tokensfund.xyz/blog/banner_monero_tools.png";

export const metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "Monero explorer",
    "check Monero transaction",
    "Monero transaction confirmations",
    "where to buy Monero 2027",
    "live XMR price",
    "best Monero wallet",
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

export default function Post() {
  return (
    <main className="wrap">
      <Header />

      <article className="blog-post">
        <div className="blog-post-meta">
          <span className="blog-tag">Guides</span>
          <span className="blog-date">January 1, 2027</span>
        </div>

        <h1>{TITLE}</h1>

        <img
          src="/blog/banner_monero_tools.png"
          alt="Three free Monero tools: Explorer, Markets and Atlas"
          className="blog-banner"
          style={{ width: "100%", height: "auto", borderRadius: "12px", marginBottom: "2rem" }}
        />

        <p>
          Using Monero got harder in 2026. MEXC and KuCoin both stopped trading it in November, and many
          guides still send people to exchanges that no longer have it. The same three questions keep
          coming up: did my payment arrive, where can I still get XMR, and which wallet should I use?
        </p>
        <p>
          We built a page for each one. All three are free, need no account, and also work on our{" "}
          <strong>Tor</strong> address. Here is how to use them, and where they fall short.
        </p>
        <ul>
          <li><Link href="/monero/explorer">Monero Explorer</Link>: check a payment</li>
          <li><Link href="/monero/markets">Monero Markets</Link>: see the price and where XMR still trades</li>
          <li><Link href="/monero">Monero Atlas</Link>: pick a wallet, or find somewhere to spend XMR</li>
        </ul>

        <h2>Did my Monero payment arrive?</h2>
        <p>Use the <Link href="/monero/explorer">Explorer</Link>:</p>
        <ol>
          <li>Open the payment in the wallet that sent it, and copy the <strong>transaction ID</strong>. It has 64 characters, and some wallets call it TXID or transaction hash.</li>
          <li>Paste it into the search box.</li>
          <li>Read the result at the top of the page.</li>
        </ol>
        <p>You will see one of these:</p>
        <ul>
          <li><strong>Waiting for a block.</strong> The network has seen the payment. A new block comes about every two minutes.</li>
          <li><strong>Confirmed.</strong> It&apos;s in the blockchain. The receiver can spend it after 10 confirmations, about 20 minutes.</li>
          <li><strong>Transaction not found.</strong> If it was just sent, wait a few minutes and reload. Otherwise, check that you copied the whole ID, and that it&apos;s a Monero transaction.</li>
        </ul>
        <p>
          <strong>The Explorer can&apos;t show the sender, the receiver or the amount.</strong> No Monero
          explorer can, because Monero hides them. So a confirmed transaction proves that <em>a</em>{" "}
          payment happened, not that it was sent to you. Your own wallet is the final check.
        </p>
        <p>
          If you need to prove you paid someone, give them the transaction ID, their address and the
          transaction key from your wallet, so they can check it in theirs. Never paste a seed phrase or a
          private key into a website, including ours.
        </p>

        <h2>Where can I still buy or sell XMR?</h2>
        <p>
          <Link href="/monero/markets">Markets</Link> shows live prices from four exchanges that still list
          Monero: Kraken, HTX, Poloniex and Bitfinex. For each one you get the price, the 24-hour volume and
          the spread, which is the gap between the buying and selling price.
        </p>
        <ul>
          <li><strong>Check the volume, not only the price.</strong> On a quiet exchange, a larger order can move the price against you.</li>
          <li><strong>Check your country.</strong> Kraken, for example, doesn&apos;t offer XMR in the EEA, UK, Canada, Australia, India or the UAE. Expect an ID check on all four.</li>
          <li><strong>Use the chart for context.</strong> It covers 24 hours to one year. Move your cursor, or tap, to see the price at any point.</li>
        </ul>
        <p>
          The page also lists which exchanges dropped Monero and when, with links to their notices, plus ways
          to get XMR without an exchange account. Those usually cost a little more than the exchange price,
          so use the live price to see how much more you are paying.
        </p>

        <h2>Which wallet should I use, and where can I spend it?</h2>
        <p>
          The <Link href="/monero">Atlas</Link> is a short list, not a full directory. It has five sections:
          wallets, getting XMR, spending it, running Monero yourself, and learning. Each service has a short
          description, and labels such as &quot;No KYC&quot;, &quot;Open source&quot; or &quot;Check status
          first&quot; where they apply.
        </p>
        <p>If you are starting from zero:</p>
        <ul>
          <li><strong>On a phone:</strong> Cake Wallet works on iOS and Android. Monerujo is Android only.</li>
          <li><strong>On a computer:</strong> Feather is light and supports Tor. The official Monero wallet can also run your own node.</li>
          <li><strong>To keep your keys offline:</strong> a hardware wallet such as the Trezor Safe 3 or Safe 5, used together with a Monero wallet.</li>
        </ul>
        <p>Whichever you choose, download it only from the official site, and write your seed phrase on paper.</p>

        <h2>Using all three for one swap</h2>
        <ol>
          <li><strong>Atlas:</strong> choose a wallet and create your XMR address.</li>
          <li><strong>Markets:</strong> note the current price, so you can judge a quote.</li>
          <li><strong>Swap:</strong> compare what you would receive with that price. Fees and spread explain the gap. If it looks large, try another route or a different amount.</li>
          <li><strong>Explorer:</strong> when the swap gives you a transaction ID, follow the confirmations.</li>
          <li><strong>Your wallet:</strong> check that the right amount arrived.</li>
        </ol>

        <h2>What we can and can&apos;t see</h2>
        <ul>
          <li><strong>The exchanges and Monero nodes don&apos;t see your IP address.</strong> Our server asks them for you.</li>
          <li><strong>The nodes do see which transaction was looked up.</strong> They are run by volunteers, not by us.</li>
          <li><strong>You still connect to our site</strong>, as with any website. To hide your IP address from us too, use Tor Browser.</li>
          <li><strong>The most private choice is your own node</strong> and wallet, with no explorer at all.</li>
        </ul>

        <h2>Where we stand</h2>
        <p>
          TokensFund runs a swap service, and these pages link to it. That is how we pay for them. We don&apos;t
          list competing swap aggregators in the Atlas unless they sponsor a spot, and anything paid for will
          be marked &quot;Sponsored&quot;. No one has paid for a place so far. For complete lists, try{" "}
          <a href="https://monerica.com/" target="_blank" rel="noopener noreferrer">Monerica</a> or{" "}
          <a href="https://kycnot.me/" target="_blank" rel="noopener noreferrer">KYCNOT.me</a>.
        </p>
        <p>
          If something is wrong, or you know a service or an exchange that we should check, tell us on{" "}
          <a href="https://t.me/Tokensfund" target="_blank" rel="noopener noreferrer">Telegram</a>.
        </p>

        <h2>A note on risk</h2>
        <p>
          Nothing here is financial advice. Prices can be delayed, and exchanges change their rules often, so
          check with the exchange before you send anything. Rules on privacy coins differ by country, and you
          are responsible for following yours. Always check the address, and send a small amount first.
        </p>

        <div className="blog-cta">
          <p>Got a payment to check?</p>
          <Link
            href="/monero/explorer"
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
            Open the Explorer →
          </Link>
        </div>
      </article>
    </main>
  );
}
