import Header from "@/components/Header";
import { unstable_noStore as noStore } from "next/cache";
import { getAffiliateByKey, affiliateStats, recentReferrals, usd, MIN_PAYOUT_USD } from "@/lib/affiliates";
import { STATE_LABEL } from "@/lib/statusLabels";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your affiliate stats — TokensFund", robots: { index: false, follow: false } };

const box: React.CSSProperties = { background: "#0e1424", border: "1px solid #25304d", borderRadius: 14, padding: 18 };
const muted: React.CSSProperties = { color: "#8a93b8", fontSize: 13 };

export default async function Stats({ searchParams }: { searchParams: { key?: string; new?: string } }) {
  noStore();
  const a = await getAffiliateByKey(searchParams.key ?? "");
  if (!a) {
    return (
      <main className="wrap">
        <Header />
        <p style={{ textAlign: "center", marginTop: 60, color: "#8a93b8" }}>This stats link isn&apos;t valid.</p>
      </main>
    );
  }
  const s = await affiliateStats(a.code, a.rate_bps);
  const rows = await recentReferrals(a.code);
  const link = `https://tokensfund.xyz/?ref=${a.code}`;
  const addr = String(a.payout_address);
  const masked = addr.length > 16 ? addr.slice(0, 8) + "…" + addr.slice(-6) : addr;

  return (
    <main className="wrap">
      <Header />
      <section style={{ maxWidth: 860, margin: "2rem auto" }}>
        {searchParams.new && (
          <div style={{ ...box, borderColor: "#f4c64e", marginBottom: 18 }}>
            <b style={{ color: "#f4c64e" }}>Your code is ready. Bookmark this page now.</b>
            <p style={{ ...muted, margin: "6px 0 0" }}>
              This page&apos;s address is your private stats link. We don&apos;t store it, so we can&apos;t send it
              to you again. Don&apos;t share it: anyone with it can see your stats.
            </p>
          </div>
        )}
        {!a.active && (
          <div style={{ ...box, borderColor: "#ff6b7d", marginBottom: 18, color: "#ff9aa6" }}>
            This code is paused. New referrals aren&apos;t being credited. Contact us on Telegram if you think this is a mistake.
          </div>
        )}
        <h1 style={{ fontSize: 24, margin: "0 0 4px" }}>Affiliate: {a.code}</h1>
        <p style={muted}>Payouts in {a.payout_coin} to {masked}</p>

        <div style={{ ...box, marginTop: 14 }}>
          <div style={muted}>Your link (works on any page, e.g. add ?ref={a.code} to a pair page)</div>
          <div style={{ fontFamily: "var(--mono)", fontSize: 15, marginTop: 6, wordBreak: "break-all", color: "#f4c64e" }}>{link}</div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginTop: 14 }}>
          {[
            ["Referred orders", String(s.orders)],
            ["Completed swaps", String(s.completed)],
            ["Completed volume", usd(s.volumeUsd)],
            [`Earned (${(s.rateBps / 100).toFixed(2)}%)`, usd(s.earnedUsd)],
            ["Paid out", usd(s.paidUsd)],
            ["Owed to you", usd(s.owedUsd)],
          ].map(([l, v]) => (
            <div key={l} style={box}>
              <div style={{ fontSize: 20, fontWeight: 700, color: l === "Owed to you" ? "#5fd6a6" : "#f1f3fa" }}>{v}</div>
              <div style={muted}>{l}</div>
            </div>
          ))}
        </div>
        <p style={{ ...muted, marginTop: 10 }}>
          Payouts are sent once you&apos;re owed ${MIN_PAYOUT_USD} or more. Swaps count when they complete,
          which can take a little while to show here.
          {!a.approved && " We review each code once before its first payout."}
        </p>

        <h2 style={{ fontSize: 18, marginTop: 26 }}>Recent referrals</h2>
        <p style={muted}>To protect the people you refer, only the date, pair and a rounded value are shown.</p>
        {rows.length === 0 ? (
          <p style={muted}>No referred orders yet. Share your link to get started.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
              <thead>
                <tr style={{ color: "#8a93b8", textAlign: "left" }}>
                  <th style={{ padding: 8 }}>Date</th>
                  <th style={{ padding: 8 }}>Swap</th>
                  <th style={{ padding: 8 }}>Value</th>
                  <th style={{ padding: 8 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r: any, i: number) => (
                  <tr key={i} style={{ borderTop: "1px solid #1f2840" }}>
                    <td style={{ padding: 8 }}>{new Date(r.created_at).toISOString().slice(0, 10)}</td>
                    <td style={{ padding: 8 }}>{r.from_asset} → {r.to_asset}</td>
                    <td style={{ padding: 8 }}>{r.amount_usd ? "~$" + Math.round(Number(r.amount_usd)).toLocaleString("en-US") : "—"}</td>
                    <td style={{ padding: 8 }}>{r.status ? STATE_LABEL[r.status] ?? r.status : "pending check"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
