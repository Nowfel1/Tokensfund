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
.ft { display: none; }
.swo { min-height: 100vh; display: flex; flex-direction: column; padding: 24px 20px; background: radial-gradient(820px 620px at 50% 48%, rgba(96, 112, 255, 0.34), transparent 72%); }
.swo-top { display: flex; align-items: center; justify-content: space-between; gap: 16px; max-width: 1200px; width: 100%; margin: 0 auto; }
.swo-links { display: flex; flex-wrap: wrap; gap: 8px 24px; font-size: 14.5px; font-weight: 600; color: #a3acd0; }
.swo-links a { text-decoration: none; }
.swo-links a:hover { color: var(--gold); }
.swo-mid { flex: 1; width: 100%; max-width: 480px; margin: 0 auto; padding: 44px 0; }
.swo-mid h1 { font-size: 46px; font-weight: 800; letter-spacing: -0.04em; line-height: 1.08; text-align: center; margin: 0 0 26px; }
.swo-bot { justify-content: center; }
@media (max-width: 560px) {
  .swo { padding: 16px 12px 20px; }
  .swo-top { padding: 0 6px; }
  .swo-mid { padding: 28px 0; }
  .swo-mid h1 { font-size: 34px; margin-bottom: 20px; }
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

      <div className="swo-mid hx-card">
        <h1>Swap across chains</h1>
        <SwapTerminal />
        <noscript>
          <p className="hx-nojs">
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
