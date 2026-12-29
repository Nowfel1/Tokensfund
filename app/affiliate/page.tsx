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

const box: React.CSSProperties = { background: "#0e1424", border: "1px solid #25304d", borderRadius: 14, padding: 20 };
const input: React.CSSProperties = { width: "100%", padding: "10px 12px", background: "#11182b", color: "#f1f3fa", border: "1px solid #25304d", borderRadius: 8, font: "inherit", marginTop: 4 };
const btn: React.CSSProperties = { padding: "12px 22px", background: "#f4c64e", color: "#000", border: 0, borderRadius: 8, fontWeight: 700, cursor: "pointer", font: "inherit" };
const muted: React.CSSProperties = { color: "#8a93b8", fontSize: 14, lineHeight: 1.65 };

export default function AffiliatePage({ searchParams }: { searchParams: { error?: string; code?: string } }) {
  const pct = (RATE_BPS / 100).toFixed(2).replace(/0$/, "");
  return (
    <main className="wrap">
      <Header />
      <section style={{ maxWidth: 760, margin: "2.5rem auto 0", textAlign: "center" }}>
        <span style={{ fontFamily: "var(--mono)", fontSize: 12, letterSpacing: "0.12em", color: "var(--gold)" }}>
          AFFILIATE PROGRAMME
        </span>
        <h1 style={{ fontSize: "clamp(1.8rem, 5vw, 2.5rem)", margin: "10px 0 12px" }}>
          Earn {pct}% of every swap you refer
        </h1>
        <p style={{ ...muted, fontSize: 16, maxWidth: 600, margin: "0 auto" }}>
          Share your link. When someone swaps through it, you earn {pct}% of the swap&apos;s value,
          paid in crypto. No account, no email and no KYC, the same as our swaps.
        </p>
      </section>

      <section
        style={{
          maxWidth: 900,
          margin: "2rem auto 0",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 12,
        }}
      >
        {[
          ["1. Create a code", "Pick a code and a payout address below. It takes ten seconds."],
          ["2. Share your link", "tokensfund.xyz/?ref=yourcode works on any page: home, pair pages, blog posts."],
          ["3. Get paid", `Earnings from completed swaps are paid in ${PAYOUT_COINS.join(", ")} once you reach $${MIN_PAYOUT_USD}.`],
        ].map(([t, d]) => (
          <div key={t} style={box}>
            <div style={{ fontWeight: 700, color: "#f1f3fa" }}>{t}</div>
            <p style={{ ...muted, margin: "6px 0 0" }}>{d}</p>
          </div>
        ))}
      </section>

      <section style={{ maxWidth: 560, margin: "2rem auto 0" }}>
        <form method="post" action="/api/affiliate/join" style={box}>
          <h2 style={{ fontSize: 19, margin: "0 0 12px" }}>Create your affiliate code</h2>
          {searchParams.error && (
            <p style={{ color: "#ff9aa6", background: "rgba(255,107,125,0.1)", border: "1px solid rgba(255,107,125,0.4)", borderRadius: 8, padding: "8px 12px", fontSize: 14 }}>
              {searchParams.error}
            </p>
          )}
          <label style={{ display: "block", fontSize: 14 }}>
            Your code
            <input name="code" required minLength={3} maxLength={20} pattern="[A-Za-z0-9][A-Za-z0-9-]{2,19}" defaultValue={searchParams.code ?? ""} placeholder="satoshi-swaps" style={input} />
          </label>
          <p style={{ ...muted, fontSize: 12.5, margin: "4px 0 14px" }}>3–20 letters, numbers or dashes. It appears in your link.</p>
          <label style={{ display: "block", fontSize: 14 }}>
            Payout coin
            <select name="coin" required style={input} defaultValue="XMR">
              {PAYOUT_COINS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label style={{ display: "block", fontSize: 14, marginTop: 14 }}>
            Payout address
            <input name="address" required minLength={20} maxLength={120} placeholder="Where we send your earnings" style={input} />
          </label>
          <button type="submit" style={{ ...btn, marginTop: 18, width: "100%" }}>Create my code</button>
          <p style={{ ...muted, fontSize: 12.5, margin: "12px 0 0" }}>
            You&apos;ll get a private stats link. Save it: it&apos;s the only way to see your earnings, and we
            can&apos;t recover it.
          </p>
        </form>
      </section>

      <section style={{ maxWidth: 760, margin: "2.5rem auto 0" }}>
        <h2 style={{ fontSize: 20 }}>The terms</h2>
        <ul style={{ ...muted, paddingLeft: 20 }}>
          <li>You earn {pct}% of the USD value of each referred swap that completes successfully. Failed, refunded and unpaid swaps don&apos;t count.</li>
          <li>A referral is credited to the first affiliate link a visitor used, for 30 days.</li>
          <li>Payouts are sent by hand, usually within 7 days of reaching ${MIN_PAYOUT_USD}, in the coin you chose. We review each code and its swaps once before the first payout.</li>
          <li>Referring your own swaps, spam, paid search ads on the TokensFund name, and misleading claims aren&apos;t allowed. We may close a code and keep its unpaid earnings if they happen.</li>
          <li>We may change the rate for future swaps with notice on this page. Earnings already made keep their rate.</li>
        </ul>
        <h2 style={{ fontSize: 20, marginTop: 24 }}>What we store</h2>
        <p style={muted}>
          For you: your code, payout coin and address, and a hash of your private stats key. For people you
          refer: your code is kept in a cookie for 30 days and saved on any order they make. To stop abuse, we also
          keep a scrambled form of the visitor&apos;s IP address for up to two days.
          See our <Link href="/privacy" style={{ color: "var(--gold)" }}>privacy policy</Link>.
        </p>
      </section>
    </main>
  );
}
