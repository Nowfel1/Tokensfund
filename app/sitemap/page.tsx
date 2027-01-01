import Header from "@/components/Header";
import Link from "next/link";
import { POSTS } from "@/lib/posts";
import { PAIRS, displaySym } from "@/lib/pairs";

export const metadata = {
  title: "Sitemap",
  description: "All sections and pages of tokensfund.xyz: swaps, order status, guides and every blog post.",
  alternates: { canonical: "/sitemap" },
};

const SECTIONS = [
  { href: "/", label: "Swap — compare every route, best rate wins" },
  { href: "/order", label: "Order status — look up a swap by its order code" },
  { href: "/blog", label: "Blog — guides, market analysis and regulation coverage" },
  { href: "/monero", label: "Monero Atlas — wallets, where to get XMR and where to spend it" },
  { href: "/monero/markets", label: "Monero Markets — live XMR price and where it trades" },
  { href: "/monero/explorer", label: "Monero Explorer — check an XMR transaction or block" },
  { href: "/affiliate", label: "Affiliate programme — earn on swaps you refer" },
  { href: "/lite", label: "No-JavaScript swap — the same routes with plain forms, for Tor Browser" },
  { href: "/faq", label: "FAQ — how TokensFund works, fees, and privacy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
];

export default function SitemapPage() {
  return (
    <main className="wrap">
      <Header />

      <div className="pg">
        <h1>Sitemap</h1>
        <p>All sections and pages of tokensfund.xyz.</p>
      </div>

      <section className="bx sm">
        <h2>Main sections</h2>
        <ul>
          {SECTIONS.map((s) => (
            <li key={s.href}>
              <Link href={s.href}>{s.label}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bx sm three">
        <h2>Swap pairs</h2>
        <ul>
          {PAIRS.map((p) => (
            <li key={p.slug}>
              <Link href={"/swap/" + p.slug}>
                {"Swap " + displaySym(p.fromId) + " to " + displaySym(p.toId) + " (" + p.fromLabel + " to " + p.toLabel + ")"}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bx sm">
        <h2>Blog posts</h2>
        <ul>
          {POSTS.map((p) => (
            <li key={p.slug}>
              <Link href={"/blog/" + p.slug}>{p.title}</Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="end-note">
        Looking for the machine-readable version? The XML sitemap for search engines lives at{" "}
        <a href="/sitemap.xml">/sitemap.xml</a>.
      </p>
    </main>
  );
}
