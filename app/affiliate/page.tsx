import Header from "@/components/Header";
import Link from "next/link";
import { RATE_BPS, MIN_PAYOUT_USD, PAYOUT_COINS } from "@/lib/affiliates";

export const metadata = {
  title: "Affiliate Programme — Earn on Every Swap You Refer | TokensFund",
  description:
    "Refer swaps to TokensFund and earn a share of the volume, paid in XMR, USDT, BTC or LTC. No account, no email, no KYC: create a code in seconds and track it with a private link.",
  alternates: { canonical: "/affiliate" },
  openGraph: {
    type: "website",
    url: "https://tokensfund.xyz/affiliate",
    siteName: "TokensFund",
    title: "TokensFund Affiliate Programme: earn 0.3% of every swap you refer",
    description: "Paid in XMR, USDT, BTC or LTC. No account, no email, no KYC. Create a code in seconds.",
    images: [{ url: "https://tokensfund.xyz/og-affiliate.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TokensFund Affiliate Programme: earn 0.3% of every swap you refer",
    description: "Paid in XMR, USDT, BTC or LTC. No account, no email, no KYC. Create a code in seconds.",
    images: ["https://tokensfund.xyz/og-affiliate.png"],
  },
};

export default function AffiliatePage({ searchParams }: { searchParams: { error?: string; code?: string } }) {
  const pct = (RATE_BPS / 100).toFixed(2).replace(/0$/, "");
  return (
    <main className="wrap">
      <Header />

      <section className="hx in">
        <div className="hx-text">
          <div>
            <span className="hx-live">Affiliate programme</span>
            <h1>Earn {pct}% of every swap you refer</h1>
            <p className="hx-sub">
              Share your link. When someone swaps through it, you earn {pct}% of the swap&apos;s value,
              paid in crypto. No account, no email and no KYC, the same as our swaps.
            </p>
          </div>
          <ol className="st v">
            <li><b>Create a code</b>Pick a code and a payout address. It takes ten seconds.</li>
            <li><b>Share your link</b>tokensfund.xyz/?ref=yourcode works on any page: home, pair pages, blog posts.</li>
            <li><b>Get paid</b>Earnings from completed swaps are paid in {PAYOUT_COINS.join(", ")} once you reach ${MIN_PAYOUT_USD}.</li>
          </ol>
        </div>

        <div className="hx-card">
          <form method="post" action="/api/affiliate/join" className="bx">
            <h2>Create your affiliate code</h2>
            {searchParams.error && <p className="bad">{searchParams.error}</p>}
            <label className="fl">
              Your code
              <input name="code" required minLength={3} maxLength={20} pattern="[A-Za-z0-9][A-Za-z0-9-]{2,19}" defaultValue={searchParams.code ?? ""} placeholder="satoshi-swaps" />
            </label>
            <p className="hint">3–20 letters, numbers or dashes. It appears in your link.</p>
            <label className="fl">
              Payout coin
              <select name="coin" required defaultValue="XMR">
                {PAYOUT_COINS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="fl">
              Payout address
              <input name="address" required minLength={20} maxLength={120} placeholder="Where we send your earnings" />
            </label>
            <button type="submit" className="btn">Create my code</button>
            <p className="hint">
              You&apos;ll get a private stats link. Save it: it&apos;s the only way to see your earnings, and we
              can&apos;t recover it.
            </p>
          </form>
        </div>
      </section>

      <div className="hx-sec g2 top">
        <section className="bx">
          <h2>The terms</h2>
          <ul>
            <li>You earn {pct}% of the USD value of each referred swap that completes successfully. Failed, refunded and unpaid swaps don&apos;t count.</li>
            <li>A referral is credited to the first affiliate link a visitor used, for 30 days.</li>
            <li>Payouts are sent by hand, usually within 7 days of reaching ${MIN_PAYOUT_USD}, in the coin you chose. We review each code and its swaps once before the first payout.</li>
            <li>Referring your own swaps, spam, paid search ads on the TokensFund name, and misleading claims aren&apos;t allowed. We may close a code and keep its unpaid earnings if they happen.</li>
            <li>We may change the rate for future swaps with notice on this page. Earnings already made keep their rate.</li>
          </ul>
        </section>
        <section className="bx">
          <h2>What we store</h2>
          <p>
            For you: your code, payout coin and address, and a hash of your private stats key. For people you
            refer: your code is kept in a cookie for 30 days and saved on any order they make. To stop abuse, we also
            keep a scrambled form of the visitor&apos;s IP address for up to two days.
            See our <Link href="/privacy">privacy policy</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
