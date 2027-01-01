import { POSTS } from "@/lib/posts";
import { PAIRS } from "@/lib/pairs";

// Every public page, with the date it last changed. Used by sitemap.xml and by
// the daily IndexNow job (app/api/indexnow). When you change a page in
// STATIC_PAGES, update its lastmod: that is what tells Bing to look again.
// Blog posts and swap pairs are added automatically.

export const SITE = "https://tokensfund.xyz";

// Static pages with their own cadence/priority.
const STATIC_PAGES: Array<{ path: string; lastmod: string; changefreq: string; priority: string }> = [
  { path: "/", lastmod: "2027-01-01", changefreq: "daily", priority: "1.0" },
  { path: "/blog", lastmod: "2027-01-01", changefreq: "weekly", priority: "0.8" },
  { path: "/order", lastmod: "2026-09-27", changefreq: "monthly", priority: "0.6" },
  { path: "/monero", lastmod: "2027-01-01", changefreq: "monthly", priority: "0.8" },
  { path: "/monero/markets", lastmod: "2027-01-01", changefreq: "daily", priority: "0.8" },
  { path: "/monero/explorer", lastmod: "2026-12-29", changefreq: "monthly", priority: "0.7" },
  { path: "/affiliate", lastmod: "2027-01-01", changefreq: "monthly", priority: "0.5" },
  { path: "/lite", lastmod: "2027-01-01", changefreq: "monthly", priority: "0.5" },
  { path: "/faq", lastmod: "2027-01-01", changefreq: "monthly", priority: "0.6" },
  { path: "/sitemap", lastmod: "2027-01-01", changefreq: "weekly", priority: "0.4" },
  { path: "/terms", lastmod: "2027-01-01", changefreq: "yearly", priority: "0.3" },
  { path: "/privacy", lastmod: "2027-01-01", changefreq: "yearly", priority: "0.3" },
];

// Old news posts that are marked noindex. They stay on the site, but asking
// Google to visit them wastes its time.
const NOT_IN_SEARCH = new Set([
  "best-crypto-to-buy-june-2026-without-kyc",
  "fear-greed-12-self-custody-bear-market-2026",
  "bitmex-shutdown-orderly-exit-custody-2026",
]);

// Posts changed after they were published: slug -> date of the change.
const UPDATED: Record<string, string> = {
  "buy-xrp-ltc-hype-tao-without-kyc-2026": "2027-01-01",
  "how-to-swap-crypto-anonymously-2026": "2027-01-01",
  "btc-to-eth-without-kyc-2026": "2027-01-01",
  "cross-chain-swap-without-kyc-2026": "2027-01-01",
  "monero-cex-delisting-kucoin-2026": "2027-01-01",
  "buy-privacy-coins-without-kyc-2026": "2027-01-01",
  "privacy-coins-bull-market-xmr-zec-2026": "2027-01-01",
  "best-btc-to-xmr-rate-2026": "2027-01-01",
  "swap-xmr-btc-no-kyc": "2027-01-01",
  "swap-btc-to-xmr-zec-without-kyc-2026": "2027-01-01",
  "why-non-custodial-swaps-protect-privacy-2026": "2027-01-01",
  "no-kyc-monero-swap-aggregators-compared-2026": "2027-01-01",
  "thorchain-320-native-xmr-zec-2026": "2027-01-01",
  "monero-price-predictions-what-they-tell-you-2026": "2027-01-01",
  "near-intents-stuck-swap-incident-2026": "2027-01-01",
  "zcash-nu7-faster-blocks-sprout-freeze-2026": "2027-01-01",
  "zcash-ironwood-turnstile-supply-integrity-2026": "2027-01-01",
  "spacex-ipo-hyperliquid-perpetuals": "2027-01-01",
    "coinex-sanctions-exchange-surveillance-2026": "2027-01-01",
  "we-removed-zcash-and-it-4x-2026": "2027-01-01",
  "bitget-hack-withdrawals-frozen-2026": "2027-01-01",
};

// Parse "July 19, 2026" → "2026-07-19" without Date() to avoid any
// timezone off-by-one at build time.
const MONTHS: Record<string, string> = {
  january: "01", february: "02", march: "03", april: "04", may: "05", june: "06",
  july: "07", august: "08", september: "09", october: "10", november: "11", december: "12",
};

function toIso(human: string): string {
  const m = human.trim().match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
  if (!m) return "2026-01-01"; // defensive fallback; every PostMeta.date matches the pattern
  const month = MONTHS[m[1].toLowerCase()] ?? "01";
  const day = m[2].padStart(2, "0");
  return `${m[3]}-${month}-${day}`;
}

export interface SiteUrl { loc: string; lastmod: string; changefreq: string; priority: string }

export function siteUrls(): SiteUrl[] {
  return [
    ...STATIC_PAGES.map(({ path, ...rest }) => ({ loc: SITE + path, ...rest })),
    // Transactional pair pages — high priority: these target buying intent.
    ...PAIRS.map((p) => ({ loc: `${SITE}/swap/${p.slug}`, lastmod: "2027-01-01", changefreq: "weekly", priority: "0.9" })),
    ...POSTS.filter((p) => !NOT_IN_SEARCH.has(p.slug)).map((p) => ({ loc: `${SITE}/blog/${p.slug}`, lastmod: UPDATED[p.slug] ?? toIso(p.date), changefreq: "monthly", priority: "0.7" })),
  ];
}
