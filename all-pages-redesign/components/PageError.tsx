"use client";

import { useEffect, useState } from "react";

// Shown instead of Next.js's blank "Application error" screen. The usual cause
// is a script that didn't arrive, which is common on Tor, so the page is
// loaded again once by itself. Pages are readable without scripts, so that
// normally fixes it. Nothing is stored in the browser to do this.
export default function PageError({ error }: { error: Error }) {
  const [retrying, setRetrying] = useState(true);
  useEffect(() => {
    console.error(error);
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === "reload") setRetrying(false); // already tried: don't loop
    else window.location.reload();
  }, [error]);
  // Styled here, not in the stylesheet: that may be the part that didn't arrive.
  const btn: React.CSSProperties = { padding: "13px 22px", borderRadius: 13, border: "1px solid #f4c64e55", color: "#f4c64e", fontWeight: 700, textDecoration: "none" };
  return (
    <main style={{ maxWidth: 640, margin: "48px auto", padding: "0 20px", lineHeight: 1.6 }}>
      <div style={{ padding: "40px 32px", borderRadius: 28, border: "1px solid #2a365a", background: "linear-gradient(140deg, #1c2650 0%, #0b1020 70%)" }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, lineHeight: 1.15, letterSpacing: "-0.03em", margin: "0 0 12px" }}>
          {retrying ? "Loading the page again…" : "This page didn't load properly"}
        </h1>
        <p style={{ color: "#b0b9da", margin: "0 0 26px" }}>
          Part of it didn&apos;t arrive. This can happen on slow connections and on Tor. If you had already sent a swap, it isn&apos;t affected.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          <a href="" style={{ ...btn, background: "#f4c64e", color: "#1a1405" }}>Try again</a>
          <a href="/" style={btn}>Home</a>
          <a href="/order" style={btn}>Order status</a>
        </div>
      </div>
    </main>
  );
}
