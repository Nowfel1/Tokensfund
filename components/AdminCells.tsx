"use client";

import { useState } from "react";

// Full-width copyable cell: shows the complete value (word-break instead of
// ellipsis) and copies on click. For admin use where truncation hides the
// exact thing you need.
export function CopyText({ text }: { text: string | null }) {
  const [copied, setCopied] = useState(false);
  if (!text) return <span style={{ color: "#565f80" }}>—</span>;
  return (
    <span
      onClick={() => {
        navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      title="Click to copy"
      style={{
        cursor: "pointer",
        wordBreak: "break-all",
        color: copied ? "#5fd6a6" : undefined,
      }}
    >
      {text}
      {copied && <span style={{ marginLeft: 6, fontSize: 11, color: "#5fd6a6" }}>copied</span>}
    </span>
  );
}

// CCE stores a composite tracking id: "{orderNo}~{queryCode}" (both identifiers,
// since status lookups may need either). For display, show the human query code
// grouped like CCE's own UI (UBBP-BTVM-NIKS) with the internal no beneath.
// The RAW composite must keep flowing to status lookups — format display only.
function parseCceTracking(text: string): { code: string; no: string } | null {
  const parts = text.split("~");
  if (parts.length !== 2) return null;
  const [no, raw] = parts;
  const code = raw.replace(/(.{4})(?=.)/g, "$1-");
  return { code, no };
}

export function TrackingCell({ provider, text }: { provider: string; text: string | null }) {
  if (!text) return <span style={{ color: "#565f80" }}>—</span>;
  if (provider === "cce") {
    const parsed = parseCceTracking(text);
    if (parsed) {
      return (
        <span>
          <CopyText text={parsed.code} />
          <span style={{ display: "block", fontSize: 10, color: "#565f80", marginTop: 2 }}>
            no: {parsed.no}
          </span>
        </span>
      );
    }
  }
  return <CopyText text={text} />;
}

export const STATE_COLOR: Record<string, string> = {
  awaiting_deposit: "#8a95b8",
  deposit_detected: "#9b9cf5",
  processing: "#9b9cf5",
  success: "#5fd6a6",
  refunded: "#f4c64e",
  failed: "#ff6b7d",
  expired: "#565f80",
  unverified: "#565f80",
  unknown: "#565f80",
};

export const STATE_LABEL: Record<string, string> = {
  awaiting_deposit: "awaiting deposit",
  deposit_detected: "deposit seen",
  processing: "processing",
  success: "success",
  refunded: "refunded",
  failed: "failed",
  expired: "expired (never paid)",
  unverified: "can't verify",
  unknown: "unknown",
};

function ago(iso: string | null): string {
  if (!iso) return "";
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return m + "m ago";
  const h = Math.round(m / 60);
  if (h < 48) return h + "h ago";
  return Math.round(h / 24) + "d ago";
}

// Shows the last saved status for an order. Click it (or "check") to ask the
// provider again: one provider call per click, and the result is saved.
export function StatusCell({
  id,
  adminKey,
  status,
  detail,
  checkedAt,
}: {
  id: number;
  adminKey: string;
  status: string | null;
  detail: string | null;
  checkedAt: string | null;
}) {
  const [state, setState] = useState<string | null>(status);
  const [info, setInfo] = useState<string | null>(detail);
  const [when, setWhen] = useState<string | null>(checkedAt);
  const [busy, setBusy] = useState(false);

  async function check() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/check-orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: adminKey, id }),
      });
      const data = await res.json();
      if (data.state && data.state !== "unknown") setState(data.state);
      setInfo(data.detail ?? null);
      setWhen(new Date().toISOString());
    } catch {
      setInfo("lookup failed");
    } finally {
      setBusy(false);
    }
  }

  if (!state) {
    return (
      <button onClick={check} disabled={busy} style={btn}>
        {busy ? "…" : "check"}
      </button>
    );
  }
  return (
    <span onClick={check} title={(info ? info + " · " : "") + "click to re-check"} style={{ cursor: "pointer" }}>
      <span style={{ color: STATE_COLOR[state] ?? "#8a95b8", fontWeight: 700 }}>
        {busy ? "…" : STATE_LABEL[state] ?? state}
      </span>
      {when && <span style={{ display: "block", fontSize: 10, color: "#565f80", marginTop: 2 }}>{ago(when)}</span>}
    </span>
  );
}

const btn: React.CSSProperties = {
  background: "#1a2342",
  border: "1px solid #2a3358",
  color: "#8a95b8",
  borderRadius: 6,
  padding: "3px 10px",
  fontSize: 11,
  fontFamily: "inherit",
  cursor: "pointer",
};

// Checks every open order in batches of 25, then reloads the page.
// Orders with a final result (success, refunded, failed, expired,
// can't verify) are skipped, so later runs only touch what's still open.
export function CheckOpenButton({ adminKey, open }: { adminKey: string; open: number }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    let total = 0;
    let lastOpen = Infinity;
    try {
      for (let round = 0; round < 12; round++) {
        setMsg(`Checking… ${total} done`);
        const res = await fetch("/api/admin/check-orders", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ key: adminKey }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "failed");
        total += data.checked ?? 0;
        // Stop when nothing is left, or when the open count stops shrinking
        // (the rest are swaps still in progress).
        if (!data.checked || data.stillOpen === 0 || data.stillOpen >= lastOpen) break;
        lastOpen = data.stillOpen;
      }
      setMsg(`Checked ${total} orders. Reloading…`);
      window.location.reload();
    } catch (e: any) {
      setMsg("Stopped: " + (e?.message ?? "error"));
      setBusy(false);
    }
  }

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <button
        onClick={run}
        disabled={busy}
        style={{ ...btn, background: "#f4c64e", color: "#000", border: 0, fontWeight: 700, padding: "8px 14px", fontSize: 12.5 }}
      >
        {busy ? "Checking…" : `Check open orders (${open})`}
      </button>
      {msg && <span style={{ fontSize: 12, color: "#8a95b8" }}>{msg}</span>}
    </span>
  );
}
