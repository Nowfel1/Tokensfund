import { unstable_noStore as noStore } from "next/cache";
import { sql, ensureOrdersTable } from "@/lib/db";
import { CopyText, StatusCell, TrackingCell, CheckOpenButton } from "@/components/AdminCells";
import { STATE_COLOR } from "@/lib/statusLabels";
import { FINAL_STATES } from "@/lib/orderStatus";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const LIMIT = 200;

// Search by order code (with or without dashes), any address, the provider's
// tracking ID. Searches ALL orders, not just the
// newest 200.
// Status filter values used in the summary links. "open" = no final result yet.
const STATUS_FILTERS = ["success", "refunded", "failed", "expired", "unverified", "open", "unchecked"];

async function getOrders(q: string, status: string) {
  noStore();
  await ensureOrdersTable();
  const term = q.trim();
  if (status === "unchecked") {
    return sql`SELECT * FROM orders WHERE status IS NULL ORDER BY created_at DESC LIMIT ${LIMIT}`;
  }
  if (status === "open") {
    return sql`SELECT * FROM orders WHERE status IS NOT NULL AND NOT (status = ANY(${FINAL_STATES})) ORDER BY created_at DESC LIMIT ${LIMIT}`;
  }
  if (status) {
    return sql`SELECT * FROM orders WHERE status = ${status} ORDER BY created_at DESC LIMIT ${LIMIT}`;
  }
  if (!term) {
    return sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT ${LIMIT}`;
  }
  const like = `%${term}%`;
  const code = `%${term.replace(/[^a-zA-Z0-9]/g, "")}%`;
  return sql`
    SELECT * FROM orders
    WHERE order_code ILIKE ${code}
       OR destination_address ILIKE ${like}
       OR refund_address ILIKE ${like}
       OR deposit_address ILIKE ${like}
       OR tracking_id ILIKE ${like}
       OR ref_code = ${q.trim().toLowerCase()}
    ORDER BY created_at DESC
    LIMIT ${LIMIT}`;
}

/** DPE7HDFILNBU -> DPE7-HDFI-LNBU, matching what customers see. */
function formatCode(code?: string | null) {
  if (!code) return "";
  return code.match(/.{1,4}/g)?.join("-") ?? code;
}

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: { key?: string; q?: string; status?: string };
}) {
  const correctPassword = process.env.ADMIN_PASSWORD;
  const providedKey = searchParams.key;
  if (!correctPassword || providedKey !== correctPassword) {
    return (
      <main style={{ maxWidth: "500px", margin: "100px auto", padding: "20px", fontFamily: "ui-monospace, monospace", color: "#e9edfa", background: "#0b1020", minHeight: "50vh", textAlign: "center" }}>
        <h1 style={{ fontSize: "20px" }}>Access denied</h1>
        <p style={{ color: "#8a95b8", fontSize: "13px" }}>Add ?key=YOUR_PASSWORD to the URL.</p>
      </main>
    );
  }

  const q = searchParams.q ?? "";
  const status = STATUS_FILTERS.includes(searchParams.status ?? "") ? searchParams.status! : "";
  const orders = await getOrders(status ? "" : q, status);
  const keyParam = `?key=${encodeURIComponent(providedKey ?? "")}`;

  // Results across ALL orders, for the summary bar.
  const counts = (await sql`
    SELECT COALESCE(status, 'unchecked') AS s, COUNT(*)::int AS n
    FROM orders GROUP BY 1`) as any[];
  const byState: Record<string, number> = {};
  for (const c of counts) byState[c.s] = c.n;
  const openCount = Object.entries(byState)
    .filter(([s]) => !FINAL_STATES.includes(s))
    .reduce((n, [, v]) => n + v, 0);
  const inProgress = openCount - (byState.unchecked ?? 0);
  const finished = (byState.success ?? 0) + (byState.refunded ?? 0) + (byState.failed ?? 0);
  const successRate = finished ? Math.round(((byState.success ?? 0) / finished) * 100) : null;
  const SUMMARY: { key: string; label: string; n: number; color: string }[] = [
    { key: "success", label: "Success", n: byState.success ?? 0, color: STATE_COLOR.success },
    { key: "refunded", label: "Refunded", n: byState.refunded ?? 0, color: STATE_COLOR.refunded },
    { key: "failed", label: "Failed", n: byState.failed ?? 0, color: STATE_COLOR.failed },
    { key: "open", label: "In progress / waiting", n: inProgress, color: STATE_COLOR.processing },
    { key: "expired", label: "Never paid", n: byState.expired ?? 0, color: "#8a95b8" },
    { key: "unverified", label: "Can't verify", n: byState.unverified ?? 0, color: "#8a95b8" },
    { key: "unchecked", label: "Not checked yet", n: byState.unchecked ?? 0, color: "#8a95b8" },
  ];
  // Shown under the heading so it's obvious whether the page is live.
  const [{ total, newest }] = (await sql`SELECT COUNT(*)::int AS total, MAX(created_at) AS newest FROM orders`) as any[];

  return (
    <main style={{ maxWidth: "1400px", margin: "0 auto", padding: "40px 20px", fontFamily: "ui-monospace, monospace", color: "#e9edfa", background: "#0b1020", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "24px", marginBottom: "14px" }}>
        Orders ({orders.length}
        {status ? ` · ${SUMMARY.find((x) => x.key === status)?.label}` : q ? ` matching “${q}”` : orders.length >= LIMIT ? `, newest ${LIMIT}` : ""})
      </h1>
      <p style={{ color: "#8a95b8", fontSize: "12px", margin: "-6px 0 14px" }}>
        {total} orders in the database · newest {newest ? new Date(newest).toISOString().replace("T", " ").slice(0, 16) + " UTC" : "—"} · page loaded {new Date().toISOString().replace("T", " ").slice(0, 16)} UTC
      </p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
        {SUMMARY.map((x) => (
          <a
            key={x.key}
            href={status === x.key ? keyParam : `${keyParam}&status=${x.key}`}
            style={{
              textDecoration: "none",
              padding: "8px 12px",
              borderRadius: "8px",
              background: status === x.key ? "#1f2a52" : "#121a33",
              border: "1px solid " + (status === x.key ? x.color : "#2a3358"),
              color: "#e9edfa",
              minWidth: "110px",
            }}
          >
            <span style={{ display: "block", fontSize: "20px", fontWeight: 700, color: x.color }}>{x.n}</span>
            <span style={{ fontSize: "11px", color: "#8a95b8" }}>{x.label}</span>
          </a>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap", marginBottom: "18px", fontSize: "12px", color: "#8a95b8" }}>
        <CheckOpenButton adminKey={providedKey ?? ""} open={openCount} />
        {successRate !== null && (
          <span>
            Success rate of finished swaps: <b style={{ color: "#5fd6a6" }}>{successRate}%</b> ({byState.success ?? 0} of {finished})
          </span>
        )}
        {status && <a href={keyParam} style={{ color: "#8a95b8" }}>Show all orders</a>}
      </div>
      <form method="get" style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        <input type="hidden" name="key" value={providedKey} />
        <input
          name="q"
          defaultValue={q}
          placeholder="Order code, address or provider ID"
          style={{ flex: 1, maxWidth: "520px", padding: "9px 12px", background: "#121a33", color: "#e9edfa", border: "1px solid #2a3358", borderRadius: "6px", fontFamily: "inherit", fontSize: "13px" }}
        />
        <button type="submit" style={{ padding: "9px 16px", background: "#f4c64e", color: "#000", border: 0, borderRadius: "6px", fontWeight: 700, cursor: "pointer" }}>
          Search
        </button>
        {q && (
          <a href={`?key=${encodeURIComponent(providedKey ?? "")}`} style={{ alignSelf: "center", color: "#8a95b8", fontSize: "12px" }}>
            Clear
          </a>
        )}
      </form>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px", tableLayout: "fixed" }}>
        <thead>
          <tr style={{ borderBottom: "1px solid #2a3358", textAlign: "left" }}>
            <th style={{ padding: "8px", width: "130px" }}>Date</th>
            <th style={{ padding: "8px", width: "130px" }}>Order code</th>
            <th style={{ padding: "8px", width: "90px" }}>Provider</th>
            <th style={{ padding: "8px", width: "55px" }}>From</th>
            <th style={{ padding: "8px", width: "55px" }}>To</th>
            <th style={{ padding: "8px", width: "80px" }}>Amount</th>
            <th style={{ padding: "8px" }}>Destination</th>
            <th style={{ padding: "8px" }}>Deposit Address</th>
            <th style={{ padding: "8px", width: "140px" }}>Tracking ID</th>
            <th style={{ padding: "8px", width: "110px" }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o: any) => (
            <tr key={o.id} style={{ borderBottom: "1px solid #1a2342", verticalAlign: "top" }}>
              <td style={{ padding: "8px", color: "#8a95b8" }}>{new Date(o.created_at).toLocaleString()}</td>
              <td style={{ padding: "8px" }}>
                {o.order_code ? (
                  <a href={`/order/${o.order_code}`} target="_blank" rel="noreferrer" style={{ color: "#f4c64e" }}>
                    {formatCode(o.order_code)}
                  </a>
                ) : (
                  <span style={{ color: "#565f80" }}>—</span>
                )}
              </td>
              <td style={{ padding: "8px" }}>{o.provider}</td>
              <td style={{ padding: "8px" }}>{o.from_asset}</td>
              <td style={{ padding: "8px" }}>{o.to_asset}</td>
              <td style={{ padding: "8px" }}>{o.amount}</td>
              <td style={{ padding: "8px" }}><CopyText text={o.destination_address} /></td>
              <td style={{ padding: "8px" }}><CopyText text={o.deposit_address} /></td>
              <td style={{ padding: "8px" }}><TrackingCell provider={o.provider} text={o.tracking_id} /></td>
              <td style={{ padding: "8px" }}>
                <StatusCell
                  id={o.id}
                  adminKey={providedKey ?? ""}
                  status={o.status ?? null}
                  detail={o.status_detail ?? null}
                  checkedAt={o.status_checked_at ? new Date(o.status_checked_at).toISOString() : null}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ color: "#565f80", fontSize: "11px", marginTop: "14px" }}>
        Search covers every order, not only the newest {LIMIT}. Click an order code to open its order page. Click any address/ID to copy. Statuses are saved: they update when a customer views their order page, when you click a status, or with &quot;Check open orders&quot;, which re-checks every order without a final result. &quot;Never paid&quot; = no deposit within 48 hours. &quot;Can&apos;t verify&quot; = a removed route, or an old THORChain order with no deposit transaction on record.
      </p>
    </main>
  );
}
