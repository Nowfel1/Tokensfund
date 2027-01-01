import Header from "@/components/Header";
import { unstable_noStore as noStore } from "next/cache";
import { getAffiliateByKey, affiliateStats, recentReferrals, usd, MIN_PAYOUT_USD } from "@/lib/affiliates";
import { STATE_LABEL } from "@/lib/statusLabels";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your affiliate stats — TokensFund", robots: { index: false, follow: false } };

export default async function Stats({ searchParams }: { searchParams: { key?: string; new?: string } }) {
  noStore();
  const a = await getAffiliateByKey(searchParams.key ?? "");
  if (!a) {
    return (
      <main className="wrap">
        <Header />
        <div className="pg"><h1>Affiliate stats</h1><p>This stats link isn&apos;t valid.</p></div>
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

      <div className="pg">
        <h1>Affiliate: {a.code}</h1>
        <p>Payouts in {a.payout_coin} to {masked}</p>
      </div>

      {searchParams.new && (
        <div className="bx note">
          <h2>Your code is ready. Bookmark this page now.</h2>
          <p>
            This page&apos;s address is your private stats link. We don&apos;t store it, so we can&apos;t send it
            to you again. Don&apos;t share it: anyone with it can see your stats.
          </p>
        </div>
      )}
      {!a.active && (
        <p className="bad">
          This code is paused. New referrals aren&apos;t being credited. Contact us on Telegram if you think this is a mistake.
        </p>
      )}

      <div className="bx">
        <p>Your link (works on any page, e.g. add ?ref={a.code} to a pair page)</p>
        <p className="af-link">{link}</p>
      </div>

      <dl className="tl">
        {[
          ["Referred orders", String(s.orders)],
          ["Completed swaps", String(s.completed)],
          ["Completed volume", usd(s.volumeUsd)],
          [`Earned (${(s.rateBps / 100).toFixed(2)}%)`, usd(s.earnedUsd)],
          ["Paid out", usd(s.paidUsd)],
          ["Owed to you", usd(s.owedUsd)],
        ].map(([l, v]) => (
          <div key={l} className="bx"><dt>{l}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <p className="hint">
        Payouts are sent once you&apos;re owed ${MIN_PAYOUT_USD} or more. Swaps count when they complete,
        which can take a little while to show here.
        {!a.approved && " We review each code once before its first payout."}
      </p>

      <section className="hx-sec">
        <h2>Recent referrals</h2>
        <div className="bx">
          <p>To protect the people you refer, only the date, pair and a rounded value are shown.</p>
          {rows.length === 0 ? (
            <p>No referred orders yet. Share your link to get started.</p>
          ) : (
            <div className="tb-x">
              <table className="tb">
                <thead>
                  <tr><th>Date</th><th>Swap</th><th>Value</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {rows.map((r: any, i: number) => (
                    <tr key={i}>
                      <td>{new Date(r.created_at).toISOString().slice(0, 10)}</td>
                      <td>{r.from_asset} → {r.to_asset}</td>
                      <td>{r.amount_usd ? "~$" + Math.round(Number(r.amount_usd)).toLocaleString("en-US") : "—"}</td>
                      <td>{r.status ? STATE_LABEL[r.status] ?? r.status : "pending check"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
