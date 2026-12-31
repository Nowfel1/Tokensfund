import Link from "next/link";
import SwapLink from "@/components/SwapLink";
import { PAIRS, displaySym } from "@/lib/pairs";

const head: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 700,
  letterSpacing: "0.8px",
  textTransform: "uppercase",
  color: "#6b7689",
  marginBottom: "12px",
};

const link: React.CSSProperties = {
  display: "block",
  fontSize: "14px",
  color: "#aab3c5",
  textDecoration: "none",
  marginBottom: "9px",
};

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer style={{ borderTop: "1px solid rgba(255,255,255,0.08)", marginTop: "4rem" }}>
      <div
        style={{
          maxWidth: "1080px",
          margin: "0 auto",
          padding: "2.5rem 1.25rem 2rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "2.5rem",
            justifyContent: "space-between",
          }}
        >
          <div style={{ maxWidth: "230px" }}>
            <div style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "0.6rem" }}>
              tokensfund<span style={{ color: "var(--gold)" }}>.xyz</span>
            </div>
            <p style={{ fontSize: "13px", lineHeight: 1.6, color: "#8a93a8", margin: 0 }}>
              Non-custodial crypto swap aggregator. Funds move directly between your wallet and the
              protocol — TokensFund never takes custody of your assets.
            </p>
          </div>
          <div style={{ display: "flex", gap: "2rem 2.25rem", flexWrap: "wrap" }}>
            <div>
              <div style={head}>Product</div>
              <SwapLink style={link} />
              <Link href="/order" style={link}>Order status</Link>
              <Link href="/blog" style={link}>Blog</Link>
              <Link href="/faq" style={link}>FAQ</Link>
            </div>
            {/* Plain links: these pages must open even if a script is lost on Tor. */}
            <div>
              <div style={head}>Monero</div>
              <a href="/monero" style={link}>Monero Atlas</a>
              <a href="/monero/markets" style={link}>Markets</a>
              <a href="/monero/explorer" style={link}>Explorer</a>
            </div>
            {/* Popular pairs — sitewide internal links to the transactional
                landing pages. Derived from lib/pairs.ts, so adding a pair
                there surfaces it here automatically. */}
            <div>
              <div style={head}>Popular pairs</div>
              {PAIRS.filter((p) => p.featured).map((p) => (
                <Link key={p.slug} href={"/swap/" + p.slug} style={link}>
                  {displaySym(p.fromId)} {"\u2192"} {displaySym(p.toId)}
                </Link>
              ))}
            </div>
            <div>
              <div style={head}>Legal</div>
              <Link href="/terms" style={link}>Terms of Service</Link>
              <Link href="/privacy" style={link}>Privacy Policy</Link>
              <Link href="/sitemap" style={link}>Sitemap</Link>
            </div>
            <div>
              <div style={head}>Community</div>
              <a href="https://x.com/Tokensfund" target="_blank" rel="noopener noreferrer" style={link}>X / Twitter</a>
              <a href="https://t.me/Tokensfund" target="_blank" rel="noopener noreferrer" style={link}>Telegram</a>
              <Link href="/marketing" style={link}>Marketing services</Link>
              <Link href="/affiliate" style={link}>Affiliate programme</Link>
              <a href="http://tokenstmefedtvgjqxvfxf22f4oxudsp3ord6yep5nzra4pgihi4cwid.onion" style={link} title="Opens in Tor Browser">Tor (.onion)</a>
              <a href="/lite" style={link}>No-JavaScript swap</a>
            </div>
          </div>
        </div>
        <div style={{ fontSize: "12px", color: "#5f6b80", marginTop: "2.25rem", lineHeight: 1.6 }}>
          © {year} TokensFund. Crypto swaps are irreversible and carry risk. Nothing on this site is
          financial advice.
        </div>
      </div>
    </footer>
  );
}
