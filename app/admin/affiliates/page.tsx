import { unstable_noStore as noStore } from "next/cache";
import { allAffiliates, affiliateStats, usd, MIN_PAYOUT_USD } from "@/lib/affiliates";
import { CopyText } from "@/components/AdminCells";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata = { title: "Affiliates — Admin", robots: { index: false, follow: false } };

const th: React.CSSProperties = { padding: "8px", textAlign: "left", color: "#8a95b8", fontWeight: 600, fontSize: "12px" };
const td: React.CSSProperties = { padding: "8px", verticalAlign: "top" };
const small: React.CSSProperties = { padding: "5px 8px", background: "#11182b", color: "#e9edfa", border: "1px solid #2a3358", borderRadius: 6, font: "inherit", fontSize: 12 };

export default async function AdminAffiliates({ searchParams }: { searchParams: { key?: string; msg?: string; paused?: string } }) {
  noStore();
  const key = searchParams.key;
  if (!process.env.ADMIN_PASSWORD || key !== process.env.ADMIN_PASSWORD) {
    return <main style={{ padding: 40, color: "#e9edfa", fontFamily: "system-ui" }}>Unauthorized.</main>;
  }
  const all = await allAffiliates();
  const showPaused = searchParams.paused === "1";
  const list = all.filter((a: any) => (showPaused ? !a.active : a.active));
  const pausedCount = all.filter((a: any) => !a.active).length;
  const base = `/admin/affiliates?key=${encodeURIComponent(key)}`;
  const rows = await Promise.all(list.map(async (a: any) => ({ a, s: await affiliateStats(a.code, a.rate_bps) })));
  const owedTotal = rows.reduce((n, r) => n + (r.a.active && r.a.approved ? r.s.owedUsd : 0), 0);

  return (
    <main style={{ padding: "28px", color: "#e9edfa", fontFamily: "system-ui, sans-serif", background: "#0a0f1f", minHeight: "100vh" }}>
      <h1 style={{ fontSize: 22, margin: "0 0 4px" }}>{showPaused ? "Paused affiliates" : "Affiliates"} ({list.length})</h1>
      <p style={{ color: "#8a95b8", fontSize: 13, margin: "0 0 16px" }}>
        Owed in total: <b style={{ color: "#5fd6a6" }}>{usd(owedTotal)}</b> · Pay anyone owed {usd(MIN_PAYOUT_USD)}+ ·{" "}
        Earnings only count swaps with status &quot;success&quot;, so run &quot;Check open orders&quot; on the{" "}
        <a href={`/admin/orders?key=${encodeURIComponent(key)}`} style={{ color: "#f4c64e" }}>orders page</a> before paying out.
        Nobody is paid until you approve their code: check their orders first.{" "}
        <a href={showPaused ? base : base + "&paused=1"} style={{ color: "#f4c64e" }}>
          {showPaused ? "Show active codes" : `Show paused codes (${pausedCount})`}
        </a>
      </p>
      {searchParams.msg && <p style={{ background: "#121a33", border: "1px solid #2a3358", padding: "8px 12px", borderRadius: 8, fontSize: 13 }}>{searchParams.msg}</p>}

      {list.length === 0 ? (
        <p style={{ color: "#8a95b8" }}>Nothing here. People sign up at /affiliate.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                <th style={th}>Code</th>
                <th style={th}>Payout to</th>
                <th style={th}>Orders / done</th>
                <th style={th}>Volume</th>
                <th style={th}>Earned</th>
                <th style={th}>Paid</th>
                <th style={th}>Owed</th>
                <th style={th}>Record payout (USD)</th>
                <th style={th}></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ a, s }) => (
                <tr key={a.code} style={{ borderTop: "1px solid #1f2840", opacity: a.active ? 1 : 0.55 }}>
                  <td style={td}>
                    <b>{a.code}</b>
                    <div style={{ fontSize: 11, color: "#565f80" }}>since {new Date(a.created_at).toISOString().slice(0, 10)}{a.active ? "" : " · paused"}</div>
                    <div style={{ fontSize: 11, color: a.approved ? "#5fd6a6" : "#f4c64e" }}>{a.approved ? "approved" : "not approved"}</div>
                  </td>
                  <td style={td}>
                    <div style={{ fontSize: 11, color: "#8a95b8" }}>{a.payout_coin}</div>
                    <CopyText text={a.payout_address} />
                  </td>
                  <td style={td}>
                    <a href={`/admin/orders?key=${encodeURIComponent(key)}&q=${encodeURIComponent(a.code)}`} style={{ color: "#f4c64e" }}>{s.orders} / {s.completed}</a>
                  </td>
                  <td style={td}>{usd(s.volumeUsd)}</td>
                  <td style={td}>{usd(s.earnedUsd)}</td>
                  <td style={td}>{usd(s.paidUsd)}</td>
                  <td style={{ ...td, color: s.owedUsd >= MIN_PAYOUT_USD ? "#5fd6a6" : "#e9edfa", fontWeight: 700 }}>{usd(s.owedUsd)}</td>
                  <td style={td}>
                    <form method="post" action="/api/admin/affiliates" style={{ display: "flex", gap: 6 }}>
                      <input type="hidden" name="key" value={key} />
                      <input type="hidden" name="code" value={a.code} />
                      <input type="hidden" name="action" value="payout" />
                      <input name="amount" type="number" step="0.01" min="0.01" placeholder={s.owedUsd.toFixed(2)} style={{ ...small, width: 80 }} />
                      <input name="note" placeholder="tx id / note" style={{ ...small, width: 120 }} />
                      <button style={{ ...small, background: "#f4c64e", color: "#000", fontWeight: 700, cursor: "pointer" }}>Save</button>
                    </form>
                  </td>
                  <td style={{ ...td, display: "flex", gap: 6 }}>
                    {a.active && !a.approved && (
                      <form method="post" action="/api/admin/affiliates">
                        <input type="hidden" name="key" value={key} />
                        <input type="hidden" name="code" value={a.code} />
                        <input type="hidden" name="action" value="approve" />
                        <button style={{ ...small, cursor: "pointer", borderColor: "#5fd6a6" }}>Approve</button>
                      </form>
                    )}
                    <form method="post" action="/api/admin/affiliates">
                      <input type="hidden" name="key" value={key} />
                      <input type="hidden" name="code" value={a.code} />
                      <input type="hidden" name="action" value={a.active ? "pause" : "resume"} />
                      <button style={{ ...small, cursor: "pointer" }}>{a.active ? "Pause" : "Resume"}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
