import Link from "next/link";
import Logo from "@/components/Logo";
import SwapLink from "@/components/SwapLink";

// The site header, shared by every page. Change the menu here, once, and it
// updates everywhere.
const Menu = () => (
  <>
    <SwapLink className="nav-link" />
    <a href="/order" className="nav-link">Order status</a>
    <a href="/monero" className="nav-link nav-hot">Monero Atlas <span className="nav-new">NEW</span></a>
    <a href="/blog" className="nav-link">Blog</a>
    <a href="/faq" className="nav-link">FAQ</a>
  </>
);

export default function Header() {
  return (
    <header className="header-inner">
      <Link href="/" className="brand">
        <Logo size={34} />
        <span>tokensfund<span className="tld">.xyz</span></span>
      </Link>
      <nav className="main-nav"><Menu /></nav>
      {/* Phones: a menu that opens without JavaScript, so it also works in Tor Browser. */}
      <SwapLink className="nav-go" />
      <details className="nav-m">
        <summary aria-label="Menu"><i /></summary>
        <nav><Menu /></nav>
      </details>
    </header>
  );
}
