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
  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "80px 20px", textAlign: "center", lineHeight: 1.6 }}>
      <h1 style={{ fontSize: 26, marginBottom: 10 }}>{retrying ? "Loading the page again…" : "This page didn't load properly"}</h1>
      <p style={{ color: "#8a93b8" }}>
        Part of it didn&apos;t arrive. This can happen on slow connections and on Tor. If you had already sent a swap, it isn&apos;t affected.
      </p>
      <p style={{ marginTop: 18 }}>
        <a href="" style={{ color: "#f4c64e", fontWeight: 700 }}>Try again</a>
        {" · "}
        <a href="/" style={{ color: "#f4c64e" }}>Home</a>
        {" · "}
        <a href="/order" style={{ color: "#f4c64e" }}>Order status</a>
      </p>
    </main>
  );
}
