import type { Metadata } from "next";
import Logo from "@/components/Logo";
import SwapTerminal from "@/components/SwapTerminal";

// The page shown at swap.tokensfund.xyz: just the swap, no homepage text.
// middleware.ts serves it there; on tokensfund.xyz this path goes to the
// homepage. Links out are plain <a> tags to the main site on purpose.
const MAIN = "https://tokensfund.xyz";

export const metadata: Metadata = {
  title: { absolute: "Swap crypto across chains | TokensFund" },
  description: "Compare live routes and swap across chains. No account. Funds go straight to your own wallet.",
  // Points Google at the main site, so the two never compete in search.
  alternates: { canonical: MAIN },
};

const CSS = `
body > footer { display: none; }
.swo { min-height: 100vh; display: flex; flex-direction: column; padding: 24px 20px; }
.swo-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; max-width: 1200px; width: 100%; margin: 0 auto; }
.swo-links { display: flex; flex-wrap: wrap; gap: 8px 22px; font-size: 14px; color: var(--muted); }
.swo-links a { text-decoration: none; }
.swo-links a:hover { color: var(--text); }
.swo-mid { flex: 1; width: 100%; max-width: 480px; margin: 0 auto; padding: 48px 0; }
.swo-mid h1 { font-size: 30px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.15; text-align: center; margin: 0 0 24px; }
.swo-bot { justify-content: center; }
@media (max-width: 560px) {
  .swo { padding: 18px 14px; }
  .swo-mid { padding: 32px 0; }
  .swo-mid h1 { font-size: 25px; }
}
`;

export default function SwapOnly() {
  return (
    <main className="swo">
      {/* The full site footer is replaced by the short one below. */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <header className="swo-top">
        <a href="/" className="brand">
          <Logo size={34} />
          <span>tokensfund<span className="tld">.xyz</span></span>
        </a>
        <nav className="swo-links">
          <a href="/order">Order status</a>
        </nav>
      </header>

      <div className="swo-mid">
        <h1>Swap across chains</h1>
        <SwapTerminal />
        <noscript>
          <p style={{ textAlign: "center", marginTop: 16 }}>
            This page needs JavaScript. <a href={MAIN + "/lite"}>Use the no-JavaScript swap</a>.
          </p>
        </noscript>
      </div>

      <nav className="swo-links swo-bot">
        <a href={MAIN}>Main site</a>
        <a href={MAIN + "/faq"}>FAQ</a>
        <a href={MAIN + "/terms"}>Terms</a>
        <a href={MAIN + "/privacy"}>Privacy</a>
        <a href="https://t.me/Tokensfund" target="_blank" rel="noopener noreferrer">Telegram</a>
      </nav>
    </main>
  );
}
