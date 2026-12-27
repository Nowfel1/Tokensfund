"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// The "Swap" menu link. On tokensfund.xyz it opens swap.tokensfund.xyz.
// Everywhere else it stays on "/": on the .onion mirror, so Tor visitors are
// never sent to the normal web, and without JavaScript, because the swap
// page needs it.
const SWAP_URL = "https://swap.tokensfund.xyz";

export default function SwapLink({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  const [onMain, setOnMain] = useState(false);
  useEffect(() => {
    const h = window.location.hostname;
    setOnMain(h === "tokensfund.xyz" || h === "www.tokensfund.xyz");
  }, []);
  return onMain ? (
    <a href={SWAP_URL} className={className} style={style}>Swap</a>
  ) : (
    <Link href="/" className={className} style={style}>Swap</Link>
  );
}
