import Header from "@/components/Header";
import Link from "next/link";

const TITLE = "Pablo.Cash Exit Scam Reports: The Warning Signs, and How to Swap More Safely";
const DESC =
  "Pablo.Cash, a no-KYC instant exchange, stopped paying out swaps on December 16, 2026, according to user reports and listing sites. What has been reported, the warning signs that came first, why security deposits didn't cover most users, and how to protect yourself on any swap.";
const SHORT =
  "Unpaid swaps, silent support, over $900K in reported disputes. What happened, the signs that came first, and how to swap more safely.";
const BANNER = "https://tokensfund.xyz/blog/banner_pablo_cash_exit_scam.png";

export const metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    "Pablo.Cash scam",
    "Pablo Cash exit scam",
    "no KYC exchange exit scam",
    "instant exchange stuck swap",
    "how to swap crypto safely",
    "safe no KYC Monero swap",
  ],
  alternates: { canonical: "/blog/pablo-cash-exit-scam-swap-safely-2026" },
  openGraph: {
    type: "article",
    url: "/blog/pablo-cash-exit-scam-swap-safely-2026",
    title: TITLE,
    description: SHORT,
    images: [{ url: BANNER, width: 1200, height: 400 }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: SHORT,
    images: [BANNER],
  },
};

const ext = { target: "_blank", rel: "noopener noreferrer nofollow" } as const;

export default function Post() {
  return (
    <main className="wrap">
      <Header />

      <article className="blog-post">
        <div className="blog-post-meta">
          <span className="blog-tag">Guides</span>
          <span className="blog-date">December 17, 2026</span>
        </div>

        <h1>{TITLE}</h1>

        <img
          src="/blog/banner_pablo_cash_exit_scam.png"
          alt="Warning banner: Pablo.Cash exit scam reports and how to swap more safely"
          className="blog-banner"
          style={{ width: "100%", height: "auto", borderRadius: "12px", marginBottom: "2rem" }}
        />

        <p>
          Pablo.Cash, a no-account, no-KYC instant exchange popular with Monero users, has been
          flagged as an <strong>exit scam</strong> by several listing sites. Since{" "}
          <strong>December 16, 2026</strong>, users report swaps that were never paid out and a
          support team that has gone silent on every channel. Disputes worth{" "}
          <strong>more than $900,000</strong> have reportedly been opened, and new claims are still
          coming in.
        </p>
        <p>
          This post sets out what has been reported, the warning signs that appeared weeks
          earlier, and what anyone swapping without KYC can do to avoid being caught by the next
          one. Pablo.Cash was never a route on TokensFund, but the lessons apply to every instant
          exchange, including the ones we list.
        </p>

        <h2>What has been reported</h2>
        <p>
          These are reports and claims, not court findings. Pablo.Cash has not, as far as we can
          find, made a public statement since the reports began. We&apos;ll update this post if
          that changes.
        </p>
        <ul>
          <li>
            <strong>Unpaid swaps and silent support.</strong>{" "}
            <a href="https://bitmixlist.org/swaps/pablo-cash" {...ext}>BitMixList</a> marked
            Pablo.Cash as a scam on December 16, citing swaps not paid out, support silent on all
            channels, and disputes of over $900K opened on the Exploit forum.
          </li>
          <li>
            <strong>A verified unpaid order.</strong> A PGP-verified unpaid order was confirmed on
            the KYCnone forum, according to the same listing.
          </li>
          <li>
            <strong>Individual losses.</strong> On{" "}
            <a href="https://monerica.com/" {...ext}>Monerica</a>, a user posted a PGP-signed
            review on December 17 saying $22,000 is being held, and Monerica added an exit-scam
            note to the listing.
          </li>
          <li>
            <strong>Guarantees pulled.</strong> OrangeFren removed its guarantee for Pablo.Cash,
            and other deposit holders have been notified of claims.
          </li>
        </ul>

        <h2>The warning signs came first</h2>
        <p>
          Exit scams rarely happen overnight. Looking back over the public record, several of the
          classic signs were visible in the weeks before:
        </p>
        <ul>
          <li>
            <strong>An unresolved accusation.</strong> In late October a user publicly accused
            Pablo.Cash of withholding a large XMR swap. Pablo.Cash said the orders weren&apos;t in
            its system and called it a smear; an arbitration on the Exploit forum was later
            reported to have gone in its favour. Even so, &quot;no logs&quot; and &quot;we found no
            orders&quot; made the claim impossible for outsiders to check either way.
          </li>
          <li>
            <strong>Repeated downtime with vague explanations.</strong> Pablo.Cash reported DDoS
            and hacking attempts in late November, then a maintenance window on December 1 that
            ran longer than planned. Listing sites showed it as down on December 3. It came back
            on December 6, ten days before the reports of unpaid swaps.
          </li>
          <li>
            <strong>Very large deposits across many guarantors.</strong> Pablo.Cash advertised
            security deposits with at least seven different holders. That looked reassuring, but a
            service collecting trust that widely is also collecting a lot of users it can
            disappear on at once.
          </li>
        </ul>
        <p>
          None of these signs proves anything on its own. Plenty of honest services have outages
          and face false accusations. But when several turn up together, it&apos;s a good moment
          to keep your swaps small or use a different route.
        </p>

        <h2>Why security deposits didn&apos;t save most users</h2>
        <p>
          Guarantee deposits are a good idea, and we ask the exchanges we list for one. But this
          case shows their limits:
        </p>
        <ul>
          <li>
            <strong>The deposits are small next to the claims.</strong> BitMixList lists deposits
            such as 3.01 BTC on Exploit, 0.69 BTC on OrangeFren, $40,000 on RuTOR, $30,000 on
            KYCNotList, $10,000 on AntiSwap, 0.125 BTC on icopress and $5,000 with Trêvoid. Even
            added together, that is far below the more than $900K in reported disputes.
          </li>
          <li>
            <strong>Some deposits only cover swaps made through that holder.</strong> On the
            KYCnone thread, the $5,000 deposit only covers swaps that were arranged through the
            deposit holder in advance, with a 15-day waiting period. Swaps made directly on the
            exchange were never covered.
          </li>
          <li>
            <strong>Some deposits are disputed.</strong> The largest, on Exploit, is itself listed
            as &quot;under dispute&quot;.
          </li>
        </ul>
        <p>
          A deposit tells you an operator has something to lose. It does not mean you will be
          paid back.
        </p>

        <h2>How to swap more safely without KYC</h2>
        <ol>
          <li>
            <strong>Split large swaps.</strong> Send big amounts in several smaller swaps, and
            wait for each one to arrive before sending the next. An exchange that stops paying
            catches one part, not all of it.
          </li>
          <li>
            <strong>Prefer routes that never hold your funds.</strong> On decentralized routes
            such as THORChain, a swap either completes or is refunded by the protocol. With
            atomic swaps such as <a href="https://eigenwallet.org/" {...ext}>eigenwallet</a>,
            nobody in the middle can hold your coins at all.
          </li>
          <li>
            <strong>Check before you send.</strong> Look the exchange up on{" "}
            <a href="https://monerica.com/" {...ext}>Monerica</a>,{" "}
            <a href="https://kycnot.me/" {...ext}>KYCNOT.me</a> and{" "}
            <a href="https://orangefren.com/" {...ext}>OrangeFren</a> on the day, not the week
            before. Fresh one-star reviews and pulled guarantees are the earliest public warning.
          </li>
          <li>
            <strong>Always give a refund address.</strong> If a swap fails, an honest exchange
            needs somewhere to send your coins back.
          </li>
          <li>
            <strong>Treat downtime as a signal.</strong> If an exchange has been &quot;under
            maintenance&quot; recently, use another route for now. The rate difference is rarely
            worth the risk.
          </li>
          <li>
            <strong>Keep your order details.</strong> Save the order ID, the deposit address and
            your transaction ID. Without them, nobody can help you claim against a deposit.
          </li>
        </ol>

        <h2>Where TokensFund fits, honestly</h2>
        <p>
          TokensFund never holds your funds. You send straight to the route you choose, and every
          route&apos;s rate is shown side by side, including THORChain, where nobody in the middle
          holds your coins. We keep the list of routes short on purpose, check each exchange
          before it goes live, and remove any route that stops working.
        </p>
        <p>
          That&apos;s not a guarantee. An exchange we route to could still fail, as any instant
          exchange can, and the advice above applies on TokensFund too. Our{" "}
          <Link href="/monero">Monero Atlas</Link> lists other ways to get XMR, including
          trustless atomic swaps.
        </p>

        <h2>Sources</h2>
        <ul>
          <li>
            <a href="https://bitmixlist.org/swaps/pablo-cash" {...ext}>BitMixList: Pablo Cash scam report</a>
          </li>
          <li>
            <a href="https://kycnone.com/threads/pablo-cash-a-24-7-accountless-crypto-to-crypto-exchange.60/" {...ext}>
              KYCnone: Pablo Cash thread
            </a>
          </li>
          <li>
            <a href="https://bitcointalk.org/index.php?topic=5592980.0" {...ext}>BitcoinTalk: Pablo.Cash announcement thread</a>
          </li>
          <li>
            <a href="https://monerica.com/" {...ext}>Monerica: reviews and listing notes</a>
          </li>
        </ul>

        <h2>A note on risk</h2>
        <p>
          This post summarises public reports as of December 17, 2026. They are allegations from
          users and listing sites, not legal findings, and details may change. If you have an
          open order with Pablo.Cash, contact the deposit holders listed on BitMixList directly
          and keep all your order details. Nothing here is financial advice.
        </p>

        <div className="blog-cta">
          <p>Compare routes side by side, including ones that never hold your funds</p>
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
            Compare XMR routes →
          </Link>
        </div>
      </article>
    </main>
  );
}
