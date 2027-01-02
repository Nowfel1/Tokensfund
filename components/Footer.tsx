import Link from "next/link";
import Logo from "@/components/Logo";
import SwapLink from "@/components/SwapLink";
import { PAIRS, displaySym } from "@/lib/pairs";

export default function Footer() {
  return (
    <footer className="ft">
      <div className="ft-top">
        <div className="ft-about">
          <span className="brand"><Logo size={30} /><span>tokensfund<span className="tld">.xyz</span></span></span>
          <p>
            Non-custodial crypto swap aggregator. Your coins go from your wallet to the route you choose, and never
            pass through TokensFund.
          </p>
        </div>
        <div>
          <b>Product</b>
          <SwapLink />
          <Link href="/order">Order status</Link>
          <Link href="/blog">Blog</Link>
          <Link href="/faq">FAQ</Link>
        </div>
        {/* Plain links: these pages must open even if a script is lost on Tor. */}
        <div>
          <b>Monero</b>
          <a href="/monero">Monero Atlas</a>
          <a href="/monero/markets">Markets</a>
          <a href="/monero/explorer">Explorer</a>
        </div>
        {/* Links to the swap pages from every page. They come from lib/pairs.ts
            (featured: true), so a pair added there shows up here by itself. */}
        <div>
          <b>Popular pairs</b>
          {PAIRS.filter((p) => p.featured).map((p) => (
            <Link key={p.slug} href={"/swap/" + p.slug}>
              {displaySym(p.fromId)} {"\u2192"} {displaySym(p.toId)}
            </Link>
          ))}
        </div>
        <div>
          <b>Legal</b>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/sitemap">Sitemap</Link>
        </div>
        <div>
          <b>Community</b>
          <a href="https://x.com/Tokensfund" target="_blank" rel="noopener noreferrer">X / Twitter</a>
          <a href="https://t.me/Tokensfund" target="_blank" rel="noopener noreferrer">Telegram</a>
          {/* WeLiveCrypto looks for this code to confirm who owns the site. Their badge
              picture is left out on purpose: it would load from their server and
              show them every visitor's IP address. */}
          <a
            data-wlc-verify="54c8f695fc9ee35a0266b16c09e163f2c87f77ef04f392e16a750c7498040ae8"
            href="https://welivecrypto.com/projects/tokensfund?utm_source=wlc-widget&utm_medium=badge&utm_campaign=score"
            target="_blank"
            rel="noopener"
          >
            WeLiveCrypto
          </a>
          <Link href="/marketing">Marketing services</Link>
          <Link href="/affiliate">Affiliate programme</Link>
          <a href="http://tokenstmefedtvgjqxvfxf22f4oxudsp3ord6yep5nzra4pgihi4cwid.onion" title="Opens in Tor Browser">Tor (.onion)</a>
          <a href="/lite">No-JavaScript swap</a>
        </div>
      </div>
      <p className="ft-end">
        © {new Date().getFullYear()} TokensFund. Crypto swaps are irreversible and carry risk. Nothing on this site is
        financial advice.
      </p>
    </footer>
  );
}
