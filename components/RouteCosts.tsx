"use client";

import { useEffect, useState } from "react";
import { ASSETS } from "@/lib/assets";
import type { ProviderId } from "@/lib/types";
import { activeGuarantees, formatUsd, SHOW_GUARANTEE_COLUMN } from "@/lib/guarantees";
import { LIVE_PROVIDERS } from "@/lib/assets";

type Costs = Record<string, Record<string, number | null>>;

// kyc: "none" = a protocol with no company that could ask for ID;
// "aml" = no KYC for standard swaps, but a company runs it and may hold a
// deposit it flags for checks (true of every instant exchanger).
const ALL_ROUTES: { id: ProviderId; name: string; type: string; holds: string; kyc: "none" | "aml" }[] = [
  { id: "thorchain", name: "THORChain", type: "Protocol", holds: "No", kyc: "none" },
  { id: "chainflip", name: "Chainflip", type: "Protocol", holds: "No", kyc: "none" },
  { id: "cce", name: "CCE.Cash", type: "Instant exchanger", holds: "Briefly", kyc: "aml" },
  { id: "changee", name: "Changee", type: "Instant exchanger", holds: "Briefly", kyc: "aml" },
];
const KYC_TAG = {
  none: { label: "Never", title: "A decentralised protocol: there is no company that could ask for ID or hold your deposit." },
  aml: { label: "Rarely", title: "No ID for standard swaps. As with any instant exchanger, a company runs it and may hold a deposit it flags for anti-money-laundering checks." },
} as const;
// Only routes listed in LIVE_PROVIDERS (lib/assets.ts) appear in the table.
const ROUTES = ALL_ROUTES.filter((r) => LIVE_PROVIDERS.includes(r.id));

const PAIRS = [
  { key: "btcXmr", label: "BTC → XMR" },
  { key: "btcEth", label: "BTC → ETH" },
];

// Key coins shown as badges, in this order. Any USDT network counts as USDT.
const KEY_COINS: { symbol: string; letter: string; bg: string; fg: string }[] = [
  { symbol: "BTC", letter: "B", bg: "#f7931a", fg: "#2b1700" },
  { symbol: "XMR", letter: "M", bg: "#ff6600", fg: "#2b1100" },
  { symbol: "ZEC", letter: "Z", bg: "#f4b728", fg: "#2b1f00" },
  { symbol: "ETH", letter: "E", bg: "#8a9cf0", fg: "#141a3d" },
  { symbol: "USDT", letter: "T", bg: "#26a17b", fg: "#04251b" },
];

function coinsFor(route: ProviderId) {
  const assets = ASSETS.filter((a) => a.providerIds[route]);
  const symbols = new Set(assets.map((a) => a.symbol));
  const badges = KEY_COINS.filter((c) => symbols.has(c.symbol));
  const keySet = new Set(KEY_COINS.map((c) => c.symbol));
  const others = new Set(assets.map((a) => a.symbol).filter((s) => !keySet.has(s))).size;
  return { badges, others };
}

function ago(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return mins < 1 ? "just now" : `${mins} min ago`;
}

export default function RouteCosts({ initial }: { initial?: { costs: Costs; updatedAt: string } | null }) {
  // Server-rendered costs (if the homepage got them) show straight away; the
  // live fetch below then refreshes them.
  const [costs, setCosts] = useState<Costs | null>(initial?.costs ?? null);
  const [updatedAt, setUpdatedAt] = useState<string | null>(initial?.updatedAt ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/route-costs")
      .then((r) => r.json())
      .then((d) => {
        if (d?.costs) {
          setCosts(d.costs);
          setUpdatedAt(d.updatedAt);
        } else setFailed(true);
      })
      .catch(() => setFailed(true));
  }, []);

  // Guarantee column: shown when switched on in lib/guarantees.ts, or as soon
  // as any deposit is configured. Routes without a deposit show a dash.
  const guarantees = activeGuarantees();
  const showGuarantee = SHOW_GUARANTEE_COLUMN || Object.keys(guarantees).length > 0;

  // Cheapest route per column, for the green highlight.
  const best: Record<string, number | undefined> = {};
  if (costs) {
    for (const p of PAIRS) {
      const vals = ROUTES.map((r) => costs[r.id]?.[p.key]).filter((v): v is number => typeof v === "number");
      if (vals.length) best[p.key] = Math.min(...vals);
    }
  }

  return (
    <section className="rc" aria-label="Live route costs">
      <div className="rc-head">
        <h2 className="rc-title">Routes right now</h2>
        <span className="rc-updated">
          {updatedAt ? `Updated ${ago(updatedAt)}` : failed ? "Live costs unavailable right now" : "Checking live costs…"}
        </span>
      </div>

      <div className={"rc-table" + (showGuarantee ? " rc-has-g" : "")}>
        <div className="rc-row rc-row-head">
          <span>Route</span>
          <span className="rc-coins-col">Coins</span>
          {PAIRS.map((p) => (
            <span key={p.key} className="rc-num">{p.label}</span>
          ))}
          <span className="rc-num">KYC</span>
          {showGuarantee && <span className="rc-num">Guarantee</span>}
        </div>

        {ROUTES.map((r) => {
          const { badges, others } = coinsFor(r.id);
          return (
            <div key={r.id} className="rc-row">
              <span>
                <span className="rc-name">{r.name}</span>
                <span className="rc-type">{r.type}</span>
              </span>
              <span className="rc-coins-col">
                {badges.map((c) => (
                  <span key={c.symbol} className="rc-coin" title={c.symbol} style={{ background: c.bg, color: c.fg }}>
                    {c.letter}
                  </span>
                ))}
                {others > 0 && <span className="rc-more">+{others}</span>}
              </span>
              {PAIRS.map((p) => {
                const v = costs?.[r.id]?.[p.key];
                const isBest = typeof v === "number" && v === best[p.key];
                return (
                  <span key={p.key} className={"rc-num" + (isBest ? " rc-best" : "")}>
                    {costs ? (typeof v === "number" ? (v < 0.1 ? "<0.1%" : `${v.toFixed(1)}%`) : "—") : <span className="rc-skel" />}
                  </span>
                );
              })}
              <span className="rc-num">
                <span
                  className={"rc-kyc rc-kyc-" + r.kyc}
                  title={KYC_TAG[r.kyc].title}
                  style={{ whiteSpace: "nowrap", marginTop: 0 }}
                >
                  {KYC_TAG[r.kyc].label}
                </span>
              </span>
              {showGuarantee && (
                <span className="rc-num">
                  {guarantees[r.id] ? (
                    <span
                      className="rc-guarantee"
                      title={`${guarantees[r.id]!.usd.toLocaleString("en-US")} ${guarantees[r.id]!.asset} deposited with TokensFund by ${r.name}`}
                    >
                      {formatUsd(guarantees[r.id]!.usd)}
                    </span>
                  ) : (
                    <span className="rc-holds">—</span>
                  )}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="rc-note">
        Cost is what you pay versus the market price for a 0.01 BTC swap, with every fee included.
        Green marks the cheapest route; a dash means that route couldn&apos;t give a quote just now.
        TokensFund itself never holds your funds or asks for ID; the KYC column is about the route.
        &quot;Never&quot; means a protocol with no company that could ask for ID. &quot;Rarely&quot; means no
        KYC for standard swaps, but, like any company, the exchanger may hold a deposit it flags for
        anti-money-laundering checks and ask questions before releasing it.
        {showGuarantee &&
          " Guarantee is collateral a provider has deposited with TokensFund: if it fails to complete a swap made here, the affected user is compensated from that deposit. A dash in that column means no deposit has been made. Protocols need no guarantee, as no company holds funds."}
      </p>
    </section>
  );
}
