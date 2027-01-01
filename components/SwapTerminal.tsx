"use client";

import XmrWalletHelp from "@/components/XmrWalletHelp";
import { refundNote } from "@/lib/providerNames";
import { useMemo, useState, useEffect, useRef } from "react";
import { ASSETS, providersForPair } from "@/lib/assets";
import { AggregatedQuotes, ProviderId, SwapInstruction, SwapStatus } from "@/lib/types";

const PROVIDER_INITIAL: Record<ProviderId, string> = {
  thorchain: "TC",
  chainflip: "CF",
  cce: "CC",
  changee: "CG",
};

const COIN_LETTER: Record<string, string> = {
  BTC: "\u20BF", ETH: "\u039E", SOL: "S", XRP: "X", DOGE: "D", USDT: "T", USDC: "U",
  LTC: "L", TON: "G", XMR: "M", ZEC: "Z", NEAR: "N", // TON id, GRAM display
  TRX: "T", USDT_TRC20: "T", USDT_BSC: "T", BNB: "B", USDC_SOL: "U",
};

// gradient pairs per coin for the icon
const COIN_GRAD: Record<string, [string, string]> = {
  BTC: ["#f7931a", "#ffb347"], ETH: ["#7b7cf0", "#a5a6f8"], SOL: ["#14f1b2", "#19fb9b"],
  XRP: ["#4aa8e0", "#7cc8f0"], DOGE: ["#c2a633", "#e0c860"], USDT: ["#26a17b", "#3fd69b"],
  USDC: ["#2775ca", "#4f9be8"], LTC: ["#9aa0aa", "#c4c8d0"], TON: ["#0098ea", "#3ab8f5"],
  XMR: ["#ff6600", "#ff8c42"], ZEC: ["#f4b728", "#f4cd5e"], NEAR: ["#7b7cf0", "#a5a6f8"],
  TRX: ["#e83b3b", "#ff6b6b"], USDT_TRC20: ["#26a17b", "#3fd69b"],
  USDT_BSC: ["#f0b90b", "#f8d33a"], BNB: ["#f3ba2f", "#f8d777"],
  USDC_SOL: ["#2775ca", "#4f9be8"],
};

function coinGrad(id: string): string {
  const g = COIN_GRAD[id] ?? ["#3a4460", "#565f80"];
  return "linear-gradient(135deg," + g[0] + "," + g[1] + ")";
}

function fmt(n: number) {
  if (!isFinite(n) || n === 0) return "0";
  if (n < 0.0001) return n.toExponential(2);
  return n.toLocaleString(undefined, { maximumFractionDigits: 8 });
}

function fmtRate(n: number) {
  if (!isFinite(n) || n <= 0) return null;
  if (n < 0.0001) return n.toExponential(3);
  return n.toLocaleString(undefined, { maximumFractionDigits: 6 });
}

function fmtUsd(n: number) {
  if (!isFinite(n) || n <= 0) return null;
  return "$" + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ---- lightweight, ADVISORY address plausibility check ----
// Green tick = looks like a valid address format for that chain.
// Amber = doesn't match the usual pattern (still allowed — never blocks a swap,
// since exotic-but-valid formats exist). No pattern for a coin = no indicator.
const ADDR_PATTERNS: Record<string, RegExp> = {
  BTC: /^(bc1[a-z0-9]{20,80}|[13][a-km-zA-HJ-NP-Z1-9]{25,40})$/,
  ETH: /^0x[a-fA-F0-9]{40}$/,
  USDC: /^0x[a-fA-F0-9]{40}$/,
  USDT: /^0x[a-fA-F0-9]{40}$/,
  SOL: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
  XRP: /^r[1-9A-HJ-NP-Za-km-z]{24,40}$/,
  DOGE: /^D[a-km-zA-HJ-NP-Z1-9]{25,40}$/,
  LTC: /^(ltc1[a-z0-9]{20,80}|[LM][a-km-zA-HJ-NP-Z1-9]{25,40})$/,
  XMR: /^[48][0-9A-Za-z]{90,110}$/,
  TRX: /^T[a-km-zA-HJ-NP-Z1-9]{30,40}$/,
  USDT_TRC20: /^T[a-km-zA-HJ-NP-Z1-9]{30,40}$/,
  // BSC is EVM: same 0x format as Ethereum. This check confirms the FORMAT
  // only — it cannot tell a BSC address from an Ethereum one.
  USDT_BSC: /^0x[a-fA-F0-9]{40}$/,
  BNB: /^0x[a-fA-F0-9]{40}$/, // EVM format — indistinguishable from an ETH address
  USDC_SOL: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/, // Solana base58
  TON: /^(EQ|UQ|kQ|0Q)[A-Za-z0-9_-]{40,60}$/,
  ZEC: /^(t1|t3|u1|zs)[a-zA-Z0-9]{20,500}$/,
  NEAR: /^([a-z0-9_-]+\.near|[a-f0-9]{64})$/,
};

function addrCheck(assetId: string, value: string): "ok" | "warn" | null {
  const v = value.trim();
  if (!v) return null;
  const re = ADDR_PATTERNS[assetId];
  if (!re) return null;
  return re.test(v) ? "ok" : "warn";
}

// Same eligibility rules as the server (lib/assets.ts), so the two never disagree.
function pairProviders(fromId: string, toId: string): ProviderId[] {
  return providersForPair(fromId, toId);
}

function label(p?: ProviderId) {
  if (!p) return "";
  if (p === "thorchain") return "THORChain";
  if (p === "chainflip") return "Chainflip";
  if (p === "cce") return "CCE.Cash";
  if (p === "changee") return "Changee";
  return p;
}

const STATE_META: Record<string, { label: string; step: number; tone: string }> = {
  awaiting_deposit: { label: "Awaiting your deposit", step: 0, tone: "wait" },
  deposit_detected: { label: "Deposit detected", step: 1, tone: "go" },
  processing: { label: "Processing swap", step: 2, tone: "go" },
  success: { label: "Completed", step: 3, tone: "ok" },
  completed: { label: "Completed", step: 3, tone: "ok" },
  refunded: { label: "Refunded", step: 3, tone: "warn" },
  failed: { label: "Failed", step: 3, tone: "bad" },
  pending: { label: "Pending", step: 0, tone: "wait" },
  unknown: { label: "Status unavailable", step: 0, tone: "wait" },
};

export interface SwapTerminalProps {
  /** Prefill the pay side (asset id, e.g. "BTC"). Used by pair pages. */
  initialFrom?: string;
  /** Prefill the receive side (asset id, e.g. "XMR"). */
  initialTo?: string;
  /** Prefill the amount. */
  initialAmount?: string;
}

function validAssetId(id: string | undefined | null): string | undefined {
  if (!id) return undefined;
  const up = id.toUpperCase();
  return ASSETS.some((a) => a.id === up) ? up : undefined;
}

export default function SwapTerminal({
  initialFrom,
  initialTo,
  initialAmount,
}: SwapTerminalProps) {
  const [fromId, setFromId] = useState(validAssetId(initialFrom) ?? "BTC");
  // Default pair is BTC -> XMR on purpose: the privacy-directory traffic
  // (Monerica, KYCNOT.me) that reaches this page is disproportionately here
  // for Monero. Changing this default changes the first thing they see.
  const [toId, setToId] = useState(validAssetId(initialTo) ?? "XMR");
  const [amount, setAmount] = useState(initialAmount ?? "0.1");
  const [destination, setDestination] = useState("");
  const [refund, setRefund] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AggregatedQuotes | null>(null);
  const [selected, setSelected] = useState<ProviderId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [deposit, setDeposit] = useState<SwapInstruction | null>(null);
  const [showAllRoutes, setShowAllRoutes] = useState(false);

  const [liveOut, setLiveOut] = useState<number | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [prices, setPrices] = useState<Record<string, number>>({});
  const [status, setStatus] = useState<SwapStatus | null>(null);
  const statusTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const eligible = useMemo(() => pairProviders(fromId, toId), [fromId, toId]);
  const toSym = ASSETS.find((a) => a.id === toId)?.symbol ?? toId;
  const fromSym = ASSETS.find((a) => a.id === fromId)?.symbol ?? fromId;
  const fromName = ASSETS.find((a) => a.id === fromId)?.name ?? "";
  const toName = ASSETS.find((a) => a.id === toId)?.name ?? "";

  // Deep-link support: /?from=BTC&to=XMR&amount=0.5
  // Read on mount rather than via useSearchParams so this component can be
  // used in statically rendered pages without a Suspense boundary. Props
  // (used by pair pages) set the initial state; URL params override them.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search);
    const f = validAssetId(q.get("from"));
    const t = validAssetId(q.get("to"));
    const amt = q.get("amount");
    if (f) setFromId(f);
    if (t && t !== f) setToId(t);
    if (amt && /^\d*\.?\d+$/.test(amt)) setAmount(amt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // load prices once
  useEffect(() => {
    fetch("/api/markets")
      .then((r) => r.text())
      .then((t) => { if (t) setPrices(JSON.parse(t)); })
      .catch(() => {});
  }, []);

  // ticking clock only while a quote-expiry countdown is on screen
  useEffect(() => {
    if (!deposit?.expiresAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [deposit?.expiresAt]);

  useEffect(() => {
    setLiveOut(null);
    if (!amount || Number(amount) <= 0 || fromId === toId || eligible.length === 0) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLiveLoading(true);
      try {
        const res = await fetch("/api/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fromAssetId: fromId, toAssetId: toId, amount, slippageBps: 100 }),
        });
        const data = await res.json();
        if (res.ok && data.quotes?.length) {
          const best = data.quotes[data.bestIndex];
          if (best?.expectedOut) setLiveOut(best.expectedOut);
        }
      } catch {
        // silent
      } finally {
        setLiveLoading(false);
      }
    }, 600);
  }, [amount, fromId, toId]);

  useEffect(() => {
    if (!deposit || !selected) return;
    let stop = false;
    async function check() {
      try {
        const res = await fetch(
          deposit!.orderCode
            ? "/api/order-status?code=" + deposit!.orderCode
            : "/api/status?provider=" + selected + "&id=" + encodeURIComponent(deposit!.trackingId)
        );
        const text = await res.text();
        const data = text ? JSON.parse(text) : null;
        if (!stop && data) setStatus(data);
        const st = STATE_META[data?.state]?.step ?? 0;
        if (st >= 3 && statusTimer.current) clearInterval(statusTimer.current);
      } catch {
        // silent
      }
    }
    check();
    statusTimer.current = setInterval(check, 30000);
    return () => { stop = true; if (statusTimer.current) clearInterval(statusTimer.current); };
  }, [deposit, selected]);

  // Chainflip refunds to this address if a swap can't be filled, so it is
  // required for that route and recommended for the others.
  const needsRefund = selected === "chainflip";
  const refundHint = selected ? refundNote([selected], fromId) : null;
  const sameNetwork =
    ASSETS.find((a) => a.id === fromId)?.chain === ASSETS.find((a) => a.id === toId)?.chain;

  const canQuote =
    amount && Number(amount) > 0 && fromId !== toId && eligible.length > 0 && destination.trim().length > 0;

  function flip() {
    setFromId(toId);
    setToId(fromId);
    setDestination("");
    setRefund("");
    reset();
  }

  function reset() {
    setResult(null);
    setSelected(null);
    setDeposit(null);
    setError(null);
    setLiveOut(null);
    setStatus(null);
    setShowAllRoutes(false);
    if (statusTimer.current) clearInterval(statusTimer.current);
  }

  async function getQuotes() {
    reset();
    setLoading(true);
    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromAssetId: fromId,
          toAssetId: toId,
          amount,
          destinationAddress: destination || undefined,
          refundAddress: refund || undefined,
          slippageBps: 100,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Quote failed");
      setResult(data);
      const best = data.quotes[data.bestIndex];
      if (best) setSelected(best.provider);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function openDeposit() {
    if (!selected) return;
    if (!destination) { setError("Enter the address where you want to receive funds first."); return; }
    if (needsRefund && !refund.trim()) {
      setError("Enter your " + fromSym + " refund address. Chainflip needs it in case the swap can't be filled.");
      return;
    }
    setOpening(true);
    setError(null);
    try {
      const res = await fetch("/api/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: selected,
          fromAssetId: fromId,
          toAssetId: toId,
          amount,
          destinationAddress: destination,
          // Left empty, the receiving address can only stand in for it when both
          // coins are on the same network.
          refundAddress: refund.trim() || (sameNetwork ? destination.trim() : undefined),
          slippageBps: 100,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not open deposit address");
      if (data.orderCode) {
        // The order page is the one place to pay, track and come back to.
        // A full navigation (not pushState) so the page loads from the saved
        // order; the button stays in its busy state until the page changes.
        window.location.assign("/order/" + data.orderCode);
        return;
      }
      // The order couldn't be saved, so there is no order page: show the
      // payment instructions right here instead.
      setDeposit(data);
      setOpening(false);
    } catch (e: any) {
      setError(e.message);
      setOpening(false);
    }
  }

  async function pasteInto(setter: (v: string) => void) {
    try {
      const t = await navigator.clipboard?.readText();
      if (t) setter(t.trim());
    } catch {
      // clipboard permission denied — user can paste manually
    }
  }

  const sendUsd = prices[fromId] && Number(amount) > 0 ? fmtUsd(prices[fromId] * Number(amount)) : null;

  const outVal = result && selected
    ? (result.quotes.find((q) => q.provider === selected)?.expectedOut ?? 0)
    : liveOut ?? 0;
  const receiveValue = result && selected
    ? fmt(result.quotes.find((q) => q.provider === selected)?.expectedOut ?? 0)
    : liveLoading ? "" : liveOut ? fmt(liveOut) : "0.0";
  const receiveEmpty = !result && !liveOut && !liveLoading;
  const receiveUsd = prices[toId] && outVal > 0 ? fmtUsd(prices[toId] * outVal) : null;

  // effective rate line: 1 FROM = X TO
  const rate = Number(amount) > 0 && outVal > 0 ? outVal / Number(amount) : null;
  const rateStr = rate ? fmtRate(rate) : null;

  const bestQuote = result ? result.quotes[result.bestIndex] : null;
  const otherQuotes = result ? result.quotes.filter((_, i) => i !== result.bestIndex) : [];
  const bestOut = bestQuote && !bestQuote.error ? bestQuote.expectedOut : null;

  const destCheck = addrCheck(toId, destination);
  const refundCheck = addrCheck(fromId, refund);

  // CTA label always names the next action
  const ctaLabel = loading
    ? "Comparing routes..."
    : !amount || Number(amount) <= 0
      ? "Enter an amount"
      : !destination.trim()
        ? "Enter destination address"
        : eligible.length === 1 ? "Get a quote" : "Compare " + eligible.length + " routes";

  const expirySecs = deposit?.expiresAt ? Math.max(0, Math.floor(deposit.expiresAt - now / 1000)) : null;
  const expiryStr = expirySecs != null && expirySecs > 0
    ? Math.floor(expirySecs / 60) + ":" + String(expirySecs % 60).padStart(2, "0")
    : null;

  return (
    <div>
      <div className="card pro">
        {/* PAY */}
        <div className="leg">
          <div className="leg-head">
            <span className="label">You pay</span>
          </div>
          <div className="leg-body">
            <div className="leg-amount">
              <input
                className="amount-input"
                inputMode="decimal"
                placeholder="0.0"
                value={amount}
                onChange={(e) => { setAmount(e.target.value.replace(/[^0-9.]/g, "")); reset(); }}
                aria-label="Amount to send"
              />
              {sendUsd && <div className="fiat-hint">{"\u2248 " + sendUsd}</div>}
            </div>
            <TokenButton id={fromId} name={fromName} onChange={(v) => { setFromId(v); setRefund(""); reset(); }} exclude={toId} />
          </div>
        </div>

        <div className="swap-flip">
          <button className="flip-btn" onClick={flip} aria-label="Swap direction">
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path d="M5 3v8M5 11l-2.5-2.5M5 11l2.5-2.5M11 13V5M11 5L8.5 7.5M11 5l2.5 2.5"
                stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* RECEIVE */}
        <div className="leg">
          <div className="leg-head">
            <span className="label">You receive</span>
            <span className="label est">estimated</span>
          </div>
          <div className="leg-body">
            <div className="leg-amount">
              {liveLoading && !result ? (
                <div className="amount-skeleton" aria-label="Fetching estimate" />
              ) : (
                <div className={receiveEmpty ? "amount-readout empty" : "amount-readout"}>{receiveValue}</div>
              )}
              {receiveUsd && <div className="fiat-hint">{"\u2248 " + receiveUsd}</div>}
            </div>
            <TokenButton id={toId} name={toName} onChange={(v) => { setToId(v); reset(); }} exclude={fromId} />
          </div>
        </div>

        {/* rate line */}
        {rateStr && (
          <div className="rate-line">
            <span>1 {fromSym} = {rateStr} {toSym}</span>
          </div>
        )}

        {/* address fields */}
        {eligible.length > 0 && (
          <>
            <div className="card-divider" />
            <div className="addr-rows">
              <div className={"addr-row" + (destCheck === "ok" ? " addr-ok" : destCheck === "warn" ? " addr-warn" : "")}>
                <label className="addr-row-label" htmlFor="dest">
                  Destination ({toSym})
                  {destCheck === "ok" && <span className="addr-tick"> {"\u2713"}</span>}
                  {destCheck === "warn" && <span className="addr-caution"> check address</span>}
                </label>
                <div className="addr-input-row">
                  <input id="dest" value={destination} placeholder={"Where you receive " + toSym}
                    onChange={(e) => { setDestination(e.target.value); }} />
                  {!destination && (
                    <button type="button" className="addr-paste" onClick={() => pasteInto(setDestination)}>Paste</button>
                  )}
                </div>
              </div>
              {toId === "XMR" && !destination.trim() && <XmrWalletHelp />}
              <div className={"addr-row" + (refundCheck === "ok" ? " addr-ok" : refundCheck === "warn" ? " addr-warn" : "")}>
                <label className="addr-row-label" htmlFor="refund">
                  Refund ({fromSym}){needsRefund
                    ? <span className="req-tag"> - required</span>
                    : <span className="opt-tag"> - recommended</span>}
                  {refundCheck === "ok" && <span className="addr-tick"> {"\u2713"}</span>}
                  {refundCheck === "warn" && <span className="addr-caution"> check address</span>}
                </label>
                <div className="addr-input-row">
                  <input id="refund" value={refund} placeholder={"Your " + fromSym + " address (if swap fails)"}
                    onChange={(e) => { setRefund(e.target.value); }} />
                  {!refund && (
                    <button type="button" className="addr-paste" onClick={() => pasteInto(setRefund)}>Paste</button>
                  )}
                </div>
              </div>
              {refundHint && <p className="addr-note">{refundHint}</p>}
            </div>
          </>
        )}

        {/* best route strip (live estimate, before compare) */}
        {eligible.length > 0 && !result && (
          <div className="route-strip">
            <div className="route-strip-left">
              <span className="route-strip-mark">{liveLoading ? "\u00B7\u00B7" : "\u21C4"}</span>
              <div>
                <div className="route-strip-name">
                  {liveLoading ? "Finding best route..." : eligible.length === 1 ? "1 route supports this pair" : eligible.length + " routes support this pair"}
                </div>
                <div className="route-strip-meta">
                  {eligible.length === 1 ? "See what you would receive" : "Compare to see what each one pays"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* best route strip (after compare) */}
        {bestQuote && !bestQuote.error && (
          <div className={"route-strip best" + (selected === bestQuote.provider ? " sel" : "")}>
            {/* Clickable: lets the user re-select the best route after picking
                another one from the expanded list. Kept separate from the
                "N more" toggle so expanding doesn't change the selection. */}
            <div
              className="route-strip-left route-strip-pick"
              role="button"
              tabIndex={0}
              aria-pressed={selected === bestQuote.provider}
              onClick={() => setSelected(bestQuote.provider)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(bestQuote.provider);
                }
              }}
            >
              <span className="route-strip-mark gold">{PROVIDER_INITIAL[bestQuote.provider]}</span>
              <div>
                <div className="route-strip-name">
                  {bestQuote.providerLabel}
                  <span className="route-strip-tag">BEST</span>
                </div>
                <div className="route-strip-meta">
                  {fmt(bestQuote.expectedOut) + " " + toSym}
                  {bestQuote.estimatedSeconds ? " \u00B7 ~" + Math.round(bestQuote.estimatedSeconds / 60) + " min" : ""}
                  {bestQuote.feeOut ? " \u00B7 fee " + fmt(bestQuote.feeOut) + " " + toSym : ""}
                </div>
              </div>
            </div>
            {otherQuotes.length > 0 && (
              <button className="route-strip-more" onClick={() => setShowAllRoutes(!showAllRoutes)}>
                {showAllRoutes ? "hide" : otherQuotes.length + " more"} {showAllRoutes ? "\u25B4" : "\u25BE"}
              </button>
            )}
          </div>
        )}

        {/* expanded other routes, with delta vs best */}
        {showAllRoutes && bestQuote && (
          <div className="route-extra">
            {otherQuotes.map((q) => {
              const delta = bestOut && !q.error && q.expectedOut > 0
                ? ((q.expectedOut - bestOut) / bestOut) * 100
                : null;
              return (
                <div key={q.provider} className={"route-extra-row" + (selected === q.provider ? " sel" : "") + (q.error ? " err" : "")}
                  onClick={() => !q.error && setSelected(q.provider)}>
                  <span className="route-extra-mark">{PROVIDER_INITIAL[q.provider]}</span>
                  <span className="route-extra-name">{q.providerLabel}</span>
                  {delta != null && delta < 0 && (
                    <span className="route-extra-delta">{delta.toFixed(2) + "%"}</span>
                  )}
                  <span className="route-extra-out">
                    {q.error ? <span className="route-extra-fail">unavailable</span> : fmt(q.expectedOut) + " " + toSym}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {eligible.length === 0 && (
          <div className="route-strip"><div className="route-strip-left"><div className="route-strip-name">No route for this pair</div></div></div>
        )}

        {/* CTA */}
        {eligible.length > 0 && !result && (
          <button className="btn-primary" disabled={!canQuote || loading} onClick={getQuotes}>
            {ctaLabel}
          </button>
        )}
        {result && selected && !deposit && (
          <button className="btn-primary" disabled={opening} onClick={openDeposit}>
            {opening ? "Creating your order..." : "Swap via " + label(selected)}
          </button>
        )}
      </div>

      {error && <div className="error">{error}</div>}

      {/* DEPOSIT + STATUS */}
      {deposit && (
        <div className="deposit">
          <div className="deposit-head">
            <h3>{"Send " + deposit.depositAmount + " " + fromSym}</h3>
            <span className="deposit-provider">{PROVIDER_INITIAL[deposit.provider]} {label(deposit.provider)}</span>
          </div>
          <p className="sub">{"One-time address from " + label(deposit.provider) + ". The swap starts automatically once your deposit confirms."}</p>
          {deposit.memoless && (
            <div className="exact-amount">
              <strong>Send exactly {deposit.depositAmount} {fromSym}</strong>
              <span>No memo needed — any wallet works. The last digits identify your swap, so don&apos;t round or split it.</span>
            </div>
          )}
          {deposit.execution ? (
            <ContractCallPanel exec={deposit.execution} />
          ) : (
            <div className="kv">
              <div className="row">
                <span className="k">Amount</span>
                <Copyable text={String(deposit.depositAmount)} />
              </div>
              <div className="row">
                <span className="k">Deposit address</span>
                <Copyable text={deposit.depositAddress} />
              </div>
              {deposit.memo && (
                <div className="row">
                  <span className="k">Memo (required)</span>
                  <Copyable text={deposit.memo} />
                </div>
              )}
            </div>
          )}
          <StatusTracker status={status} provider={deposit.provider} />
          {/* Unique per-swap URL, shown in full and copyable. Also pushed into
              the address bar above (see the effect near the top of this file)
              so it enters browser history without the user doing anything. */}
          {deposit.orderCode && (
            <div className="swap-url">
              <span className="swap-url-label">{"Order " + deposit.orderCode + " \u2014 save this link"}</span>
              <Copyable
                text={
                  (typeof window !== "undefined" ? window.location.origin : "https://tokensfund.xyz") +
                  "/order/" + deposit.orderCode
                }
              />
            </div>
          )}
          {deposit.memo && !deposit.execution && (
            <p className="warn">
              You must include this exact memo. THORChain refunds deposits sent without the correct memo.
              {fromId === "XRP"
                ? " On the XRP Ledger it goes in the payment's Memo field — a destination tag is not the same thing and won't work."
                : ["BTC", "LTC", "DOGE"].includes(fromId)
                ? " It goes in an OP_RETURN output, which your wallet may call a memo or message field."
                : fromId === "TRX"
                ? " On Tron it goes in the transaction's memo (note) field — check your wallet supports it before sending."
                : " Use your wallet's memo field."}
            </p>
          )}
          {deposit.notes && <p className="warn">{deposit.notes}</p>}
          {expiryStr && (
            <p className="warn">{"Quote valid for " + expiryStr + " — send before it expires."}</p>
          )}
          {expirySecs === 0 && (
            <p className="warn">This quote has expired. Get a fresh quote before sending.</p>
          )}
        </div>
      )}
    </div>
  );
}

// ---- Network-first token picker ----
// Networks are derived from ASSETS (each asset's `chain`), so adding an asset
// in lib/assets.ts adds it here automatically.
const NATIVE: Record<string, boolean> = {
  BTC: true, ETH: true, XMR: true, ZEC: true, SOL: true, XRP: true,
  DOGE: true, LTC: true, BNB: true, TON: true, TRX: true,
};
const CHAIN_LABEL: Record<string, string> = { "BNB Smart Chain": "BNB Chain" };
const CHAIN_STYLE: Record<string, { color: string; glyph: string }> = {
  Bitcoin: { color: "#f7931a", glyph: "₿" },
  Ethereum: { color: "#7b8cf0", glyph: "Ξ" },
  Monero: { color: "#ff6600", glyph: "ɱ" },
  Zcash: { color: "#f4b728", glyph: "ⓩ" },
  Solana: { color: "#9b5cf6", glyph: "◎" },
  Tron: { color: "#ef3e3e", glyph: "T" },
  "BNB Smart Chain": { color: "#f0b90b", glyph: "B" },
  "XRP Ledger": { color: "#cfd6e8", glyph: "✕" },
  Dogecoin: { color: "#c2a633", glyph: "Ð" },
  Litecoin: { color: "#9aa9c9", glyph: "Ł" },
  TON: { color: "#3a9bdc", glyph: "◆" },
};
const POPULAR = ["BTC", "XMR", "ETH", "USDT_TRC20", "ZEC"];
const chainLabel = (c: string) => CHAIN_LABEL[c] ?? c;
const TOKEN_STD: Record<string, string> = { Ethereum: "ERC-20", Tron: "TRC-20", "BNB Smart Chain": "BEP-20", Solana: "SPL" };

/** "Bitcoin" for native coins, "on Tron" for tokens. */
function networkLine(id: string): string {
  const a = ASSETS.find((x) => x.id === id);
  if (!a) return "";
  return NATIVE[id] ? chainLabel(a.chain) : "on " + chainLabel(a.chain);
}

function ChainIcon({ chain, size = 34 }: { chain: string; size?: number }) {
  const st = CHAIN_STYLE[chain] ?? { color: "#8a93b8", glyph: chain[0] };
  return (
    <span className="tp-chain-ic" style={{ width: size, height: size, fontSize: size * 0.48, color: st.color, background: st.color + "22", borderColor: st.color + "66" }}>
      {st.glyph}
    </span>
  );
}

function TokenIcon({ id, size = 34 }: { id: string; size?: number }) {
  const a = ASSETS.find((x) => x.id === id);
  return (
    <span className="tp-tok-ic" style={{ width: size, height: size }}>
      <span className="token-coin-grad" style={{ background: coinGrad(id), width: size, height: size, fontSize: size * 0.42 }}>
        {COIN_LETTER[id] ?? id[0]}
      </span>
      {a && !NATIVE[id] && <span className="tp-tok-badge"><ChainIcon chain={a.chain} size={Math.round(size * 0.48)} /></span>}
    </span>
  );
}

function TokenButton({ id, onChange, exclude }: {
  id: string; name?: string; onChange: (v: string) => void; exclude: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="token-btn" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-label="Select asset">
        <TokenIcon id={id} size={30} />
        <span className="token-btn-text">
          <span className="token-btn-sym">{ASSETS.find((a) => a.id === id)?.symbol ?? id}</span>
          <span className="token-btn-net">{networkLine(id)}</span>
        </span>
        <span className="token-btn-chev">{"▾"}</span>
      </button>
      {open && (
        <TokenPicker
          current={id}
          exclude={exclude}
          onClose={() => setOpen(false)}
          onPick={(v) => { setOpen(false); if (v !== id) onChange(v); }}
        />
      )}
    </>
  );
}

function TokenPicker({ current, exclude, onClose, onPick }: {
  current: string; exclude: string; onClose: () => void; onPick: (id: string) => void;
}) {
  const [chain, setChain] = useState<string | null>(null);
  const [q, setQ] = useState("");

  const chains = useMemo(() => {
    const order: string[] = [];
    for (const a of ASSETS) if (!order.includes(a.chain)) order.push(a.chain);
    return order;
  }, []);
  const tokensOn = (c: string) => ASSETS.filter((a) => a.chain === c);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);

  function openChain(c: string) {
    const list = tokensOn(c).filter((a) => a.id !== exclude);
    if (tokensOn(c).length === 1 && list.length === 1) { onPick(list[0].id); return; }
    setChain(c); setQ("");
  }

  const term = q.trim().toLowerCase();
  const matches = (a: (typeof ASSETS)[number]) =>
    !term || a.symbol.toLowerCase().includes(term) || a.name.toLowerCase().includes(term) ||
    a.chain.toLowerCase().includes(term) || chainLabel(a.chain).toLowerCase().includes(term);

  function TokenRow({ a }: { a: (typeof ASSETS)[number] }) {
    const disabled = a.id === exclude;
    return (
      <button type="button" className={"tp-tok" + (a.id === current ? " on" : "")} disabled={disabled}
        onClick={() => onPick(a.id)}>
        <TokenIcon id={a.id} />
        <span className="tp-tok-text"><b>{a.symbol}</b><small>{chain ? a.name : a.name + " · " + chainLabel(a.chain)}</small></span>
        <span className="tp-tag">{disabled ? "Other side" : NATIVE[a.id] ? "Native" : TOKEN_STD[a.chain] ?? "Token"}</span>
      </button>
    );
  }

  return (
    <div className="tp-overlay" onClick={onClose}>
      <div className="tp-panel" role="dialog" aria-modal="true" aria-label="Select asset" onClick={(e) => e.stopPropagation()}>
        <div className="tp-head">
          {chain && <button type="button" className="tp-back" onClick={() => { setChain(null); setQ(""); }} aria-label="Back to networks">{"←"}</button>}
          {chain && <ChainIcon chain={chain} size={26} />}
          <b>{chain ? chainLabel(chain) : "Select network"}</b>
          <button type="button" className="tp-close" onClick={onClose} aria-label="Close">{"✕"}</button>
        </div>
        <input className="tp-search" autoFocus value={q} onChange={(e) => setQ(e.target.value)}
          placeholder={chain ? "Search tokens on " + chainLabel(chain) + "…" : "Search coin or network…"} />

        {chain ? (
          <div className="tp-list">
            {tokensOn(chain).filter(matches).map((a) => <TokenRow key={a.id} a={a} />)}
            {tokensOn(chain).some((a) => !NATIVE[a.id]) && (
              <p className="tp-note">Need this token on a different network? Go back and pick another network.</p>
            )}
          </div>
        ) : term ? (
          <div className="tp-list">
            {ASSETS.filter(matches).map((a) => <TokenRow key={a.id} a={a} />)}
            {!ASSETS.some(matches) && <p className="tp-note">No coin or network matches “{q}”.</p>}
          </div>
        ) : (
          <>
            <div className="tp-sub">Popular</div>
            <div className="tp-pop">
              {POPULAR.filter((id) => ASSETS.some((a) => a.id === id) && id !== exclude).map((id) => {
                const a = ASSETS.find((x) => x.id === id)!;
                return (
                  <button type="button" key={id} className="tp-pp" onClick={() => onPick(id)}>
                    <TokenIcon id={id} size={22} />
                    {a.symbol}{!NATIVE[id] ? " · " + (TOKEN_STD[a.chain] ?? chainLabel(a.chain)) : ""}
                  </button>
                );
              })}
            </div>
            <div className="tp-sub">Networks</div>
            <div className="tp-grid">
              {chains.map((c) => {
                const list = tokensOn(c);
                const onlyExcluded = list.length === 1 && list[0].id === exclude;
                const isCurrent = list.some((a) => a.id === current);
                return (
                  <button type="button" key={c} className={"tp-ch" + (isCurrent ? " on" : "")} disabled={onlyExcluded}
                    onClick={() => openChain(c)}>
                    <ChainIcon chain={c} />
                    <span className="tp-tok-text"><b>{chainLabel(c)}</b><small>{list.length > 1 ? list.length + " tokens" : list[0].symbol}</small></span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatusTracker({ status, provider }: { status: SwapStatus | null; provider?: ProviderId }) {
  // Before the first status result arrives (or while the provider can't see
  // the deposit yet), the factually correct state on a fresh deposit screen is
  // "awaiting your deposit" — not "status unavailable", which reads like an
  // error to someone who hasn't even sent funds yet.
  const meta = STATE_META[status?.state ?? "awaiting_deposit"] ?? STATE_META.unknown;
  const steps = ["Deposit", "Detected", "Processing", "Done"];
  return (
    <div className="status-box">
      <div className="status-head">
        <span className={"status-pill tone-" + meta.tone}><span className="status-pulse" />{meta.label}</span>
        {status?.outboundTxHash && <span className="status-tx">tx: {status.outboundTxHash.slice(0, 10)}...</span>}
      </div>
      <div className="status-track">
        {steps.map((s, i) => (
          <div key={s} className={"status-step" + (i <= meta.step ? " done" : "") + (i === meta.step && meta.step < 3 ? " active" : "")}>
            <span className="status-node" />
            <span className="status-step-label">{s}</span>
          </div>
        ))}
      </div>
      {provider === "cce" && status?.state === "unknown" ? (
        <p className="status-hint">
          {status?.detail ?? "Live status unavailable."}{" "}
          <a href="https://cce.cash" target="_blank" rel="noopener noreferrer" className="status-ext-link">
            Track on CCE.cash {"\u2192"}
          </a>
        </p>
      ) : (
        <p className="status-hint">Status updates automatically every 30s.</p>
      )}
    </div>
  );
}

function ContractCallPanel({ exec }: { exec: NonNullable<SwapInstruction["execution"]> }) {
  const isNative = exec.tokenAddress === "0x0000000000000000000000000000000000000000";
  return (
    <div className="exec-box">
      <p className="exec-alert">
        <strong>Do not send a normal transfer.</strong> This {exec.chain} route completes by
        calling a contract — a plain wallet send (MetaMask&apos;s Send screen) cannot carry the
        routing memo, and funds sent that way would be stranded.
      </p>

      <p className="exec-easy">
        Easiest path: run this swap in an interface that builds the call for you, such as{" "}
        <a href={exec.helperUrl} target="_blank" rel="noopener noreferrer" className="status-ext-link">
          THORSwap
        </a>{" "}
        or Asgardex. Or pick a different route above — the other providers use a plain deposit
        address with no contract call.
      </p>

      <p className="exec-adv">Advanced: call the router directly with these exact parameters</p>
      <div className="kv">
        <div className="row">
          <span className="k">Contract (router)</span>
          <Copyable text={exec.router} />
        </div>
        <div className="row">
          <span className="k">Function</span>
          <Copyable text={exec.functionName} />
        </div>
        <div className="row">
          <span className="k">vault</span>
          <Copyable text={exec.vault} />
        </div>
        <div className="row">
          <span className="k">asset</span>
          <Copyable text={exec.tokenAddress} />
        </div>
        <div className="row">
          <span className="k">amount</span>
          <Copyable text={exec.amountBaseUnits} />
        </div>
        <div className="row">
          <span className="k">memo</span>
          <Copyable text={exec.memo} />
        </div>
        <div className="row">
          <span className="k">expiry</span>
          <Copyable text={String(exec.expiry)} />
        </div>
        <div className="row">
          <span className="k">payable value</span>
          <Copyable text={isNative ? exec.nativeValue ?? "0" : "0"} />
        </div>
      </div>
      <p className="exec-note">
        {isNative
          ? "Native coin: send the amount above as the transaction's value."
          : "ERC-20: approve the router for this amount first, then call the function with value 0."}{" "}
        Amounts are in base units. Verify every field before signing — a wrong parameter can lose
        the funds.
      </p>
    </div>
  );
}

function Copyable({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="copyline">
      <code>{text}</code>
      <button className="copybtn" onClick={() => { navigator.clipboard?.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1400); }}>
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
