import Link from "next/link";
import Logo from "@/components/Logo";
import SwapLink from "@/components/SwapLink";
import { LIVE_PROVIDERS } from "@/lib/assets";

// The site header, shared by every page. Change the menu here — once — and
// it updates everywhere. (Before this existed, each page carried its own copy
// of the header, so a single menu change meant editing 54 files.)
export default function Header({ showRoutes = false }: { showRoutes?: boolean }) {
  return (
    <header className="masthead">
      <div className="header-inner">
        <Link href="/" className="brand">
          <Logo size={34} />
          <span>tokensfund<span className="tld">.xyz</span></span>
        </Link>
        <nav className="main-nav">
          <SwapLink className="nav-link" />
          <Link href="/order" className="nav-link">Order status</Link>
          <Link href="/monero" className="nav-link nav-hot">Monero Atlas <span className="nav-new">NEW</span></Link>
          <Link href="/blog" className="nav-link">Blog</Link>
          <Link href="/faq" className="nav-link">FAQ</Link>
          {showRoutes && (
            <span className="routes-pill">
              <span className="routes-pill-dot" />{LIVE_PROVIDERS.length} routes live
            </span>
          )}
        </nav>
      </div>
    </header>
  );
}
