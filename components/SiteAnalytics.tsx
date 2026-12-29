"use client";

import { Analytics } from "@vercel/analytics/react";

// Counts page views without recording what someone looked up: order codes and
// Monero transaction IDs are removed from the address before it is sent.
export default function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => ({
        ...event,
        url: event.url.replace(/\/(order|monero\/explorer\/(?:tx|block))\/[^/?#]+.*$/, "/$1/hidden"),
      })}
    />
  );
}
