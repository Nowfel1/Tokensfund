/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // 1. Powered-by Header Removal (Prevents tech-stack fingerprinting for security)
  poweredByHeader: false,
  // 2. Trailing Slash Configuration (Ensures strict URL consistency to prevent duplicate content issues)
  trailingSlash: false,
  // Vercel sends a small copy of each blog picture (see app/blog/page.tsx)
  // instead of the full file.
  images: {
    formats: ["image/webp"],
    deviceSizes: [640, 1200],
    imageSizes: [384],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
  },
  // /track was replaced by the order status page. Send old bookmarks and
  // search results there instead of a 404.
  async redirects() {
    return [
      { source: "/track", destination: "/order", permanent: true },
      // TON is now shown as Gram; keep old pair links and search results working.
      { source: "/swap/ton-to-btc", destination: "/swap/gram-to-btc", permanent: true },
      { source: "/swap/ton-to-xmr", destination: "/swap/gram-to-xmr", permanent: true },
      { source: "/swap/btc-to-ton", destination: "/swap/btc-to-gram", permanent: true },
    ];
  },
  // Second address for the same sitemap. Search Console showed "Couldn't
  // fetch" on /sitemap.xml for over a month while the file served correctly;
  // submitting an identical sitemap at a fresh URL gets Google to treat it as
  // a new submission. Serves exactly the same content — no second file.
  async rewrites() {
    return [{ source: "/sitemap-pages.xml", destination: "/sitemap.xml" }];
  },
  async headers() {
    return [
      // NOTE: /sitemap.xml intentionally has NO headers block here. The route
      // handler at app/sitemap.xml/route.ts sets Content-Type and
      // Cache-Control itself — declaring them here as well produced
      // duplicate/conflicting Content-Type headers on the response, which
      // strict sitemap parsers (Google's) can reject as unreadable.
      {
        source: "/robots.txt",
        headers: [
          {
            key: "Content-Type",
            value: "text/plain",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=86400",
          },
        ],
      },
      // Tor: tells Tor Browser this page is also available as an onion
      // service, so it can offer the ".onion available" button. The onion
      // proxy strips this header from onion responses.
      {
        source: "/:path*",
        headers: [
          { key: "Onion-Location", value: "http://tokenstmefedtvgjqxvfxf22f4oxudsp3ord6yep5nzra4pgihi4cwid.onion/:path*" },
        ],
      },
      // The homepage needs its own line: with no path to fill in, the rule
      // above would send the literal text ":path*".
      {
        source: "/",
        headers: [
          { key: "Onion-Location", value: "http://tokenstmefedtvgjqxvfxf22f4oxudsp3ord6yep5nzra4pgihi4cwid.onion/" },
        ],
      },
      // 3. Security Headers (Improves Core Web Vitals Trust Scores with Google)
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY", // Prevents clickjacking
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff", // Stops MIME type sniffing
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin", // Protects user privacy while maintaining referral tracking
          }
        ],
      },
    ];
  },
};
module.exports = nextConfig;
