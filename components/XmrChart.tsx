"use client";

import { useRef, useState } from "react";

// The XMR price chart. The server draws it, so it also shows without
// JavaScript. With JavaScript, moving the mouse (or a finger, or the arrow
// keys) over it shows the price and time at that point.
type Point = { t: number; p: number };
export type AxisLabel = { at: number; text: string };

const W = 1000;
const H = 230;
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const when = (t: number, withTime: boolean) =>
  new Date(t).toLocaleString("en-GB", {
    day: "numeric", month: "short", timeZone: "UTC",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : { year: "numeric" }),
  }) + (withTime ? " UTC" : "");

export default function XmrChart({
  points, lo, hi, grid, xLabels, daily, words,
}: {
  points: Point[]; lo: number; hi: number; grid: AxisLabel[]; xLabels: string[]; daily: boolean; words: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [i, setI] = useState<number | null>(null);

  const t0 = points[0].t;
  const span = points[points.length - 1].t - t0;
  const fx = (p: Point) => (p.t - t0) / span; // 0 = left, 1 = right
  const fy = (p: Point) => (hi - p.p) / (hi - lo); // 0 = top, 1 = bottom
  const line = points.map((p) => `${(fx(p) * W).toFixed(1)},${(fy(p) * H).toFixed(1)}`).join(" L");
  const last = points.length - 1;

  function pick(clientX: number) {
    const r = box.current?.getBoundingClientRect();
    if (!r?.width) return;
    const t = t0 + Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * span;
    let a = 0;
    let b = last;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      if (points[m].t < t) a = m;
      else b = m;
    }
    setI(t - points[a].t <= points[b].t - t ? a : b);
  }
  function onKey(e: React.KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (e.key === "Escape") setI(null);
    if (!step) return;
    e.preventDefault();
    setI((v) => Math.min(last, Math.max(0, (v ?? last) + step)));
  }

  const cur = i === null ? null : points[i];
  const x = cur ? fx(cur) * 100 : 0;
  const prices = points.map((p) => p.p);
  return (
    <>
      <div
        ref={box} className="xm-plot" tabIndex={0} role="img"
        aria-label={`XMR price over ${words}: from ${usd(prices[0])} to ${usd(prices[last])}. Low ${usd(Math.min(...prices))}, high ${usd(Math.max(...prices))}. Use the arrow keys to read single prices.`}
        onPointerMove={(e) => pick(e.clientX)} onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setI(null); }} onKeyDown={onKey} onBlur={() => setI(null)}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {grid.map((g) => <line key={g.at} x1="0" x2={W} y1={g.at * H} y2={g.at * H} stroke="var(--border-soft)" vectorEffect="non-scaling-stroke" />)}
          <path d={`M${line} L${W},${H} L0,${H} Z`} fill="#ff7a1a" fillOpacity="0.1" />
          <path d={`M${line}`} fill="none" stroke="#ff7a1a" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
        {grid.map((g) => <span key={g.at} className="xm-y" style={{ top: `${g.at * 100}%` }}>{g.text}</span>)}
        {!cur && <i className="xm-dot" style={{ left: "100%", top: `${fy(points[last]) * 100}%` }} />}
        {cur && (
          <>
            <i className="xm-line" style={{ left: `${x}%` }} />
            <i className="xm-dot" style={{ left: `${x}%`, top: `${fy(cur) * 100}%` }} />
            <div className={"xm-tip" + (fy(cur) < 0.5 ? " low" : "")} aria-live="polite" style={{ left: `${x}%`, transform: `translateX(${-x}%)` }}>
              <b>{usd(cur.p)}</b><span>{when(cur.t, !daily)}</span>
            </div>
          </>
        )}
      </div>
      <div className="xm-x">{xLabels.map((l, n) => <span key={n}>{l}</span>)}</div>
    </>
  );
}
