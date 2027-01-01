import Header from "@/components/Header";
import CoinIcon from "@/components/CoinIcon";
import MoneroTabs from "@/components/MoneroTabs";
import Link from "next/link";
import "./atlas.css";

// Monero Atlas — a curated, reviewed map of the Monero ecosystem.
//
// Editing rules (keep them, they are the page's promise):
//  - List a service only if it has run for 6+ months with a public track record.
//  - Mark KYC honestly. Review every entry each quarter; remove anything dead.
//  - Paid spots are allowed only for legit projects that pass the same rules.
//    Set sponsored: true on the entry. It then shows a "Sponsored" label and its
//    link gets rel="sponsored" (Google requires this for paid links).
//  - Swap aggregators that compete with TokensFund are not listed unless they
//    take a sponsored spot. The page footer says so; keep the two in step.
// Last full review: December 2026.

export const metadata = {
  title: "Monero Atlas — Wallets, Where to Get XMR and Where to Spend It",
  description:
    "A curated map of the Monero ecosystem: wallets, ways to get XMR without an exchange, services that accept Monero, and tools to run it yourself. Every pick labelled for KYC and reviewed quarterly.",
  keywords: [
    "Monero ecosystem",
    "where to spend Monero",
    "best Monero wallet",
    "how to get XMR without exchange",
    "services that accept Monero",
  ],
  alternates: { canonical: "/monero" },
  openGraph: {
    type: "website",
    url: "/monero",
    title: "Monero Atlas — everything you need to live on Monero",
    description: "Wallets, ways to get XMR, places that accept it and tools to run it. Curated, labelled for KYC, reviewed quarterly.",
    images: [{ url: "https://tokensfund.xyz/og-monero-atlas-v2.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Monero Atlas — everything you need to live on Monero",
    description: "Wallets, ways to get XMR, places that accept it and tools to run it. Curated, labelled for KYC, reviewed quarterly.",
    images: ["https://tokensfund.xyz/og-monero-atlas-v2.png"],
  },
};

type Tag = "nokyc" | "email" | "kycvaries" | "oss" | "browser" | "desktop" | "mobile" | "hardware" | "caution";
const TAGS: Record<Tag, { label: string; cls: string }> = {
  nokyc: { label: "No KYC", cls: "ok" },
  email: { label: "Email only", cls: "ok" },
  kycvaries: { label: "KYC varies", cls: "warn" },
  caution: { label: "Check status first", cls: "bad" },
  oss: { label: "Open source", cls: "" },
  browser: { label: "Browser", cls: "" },
  desktop: { label: "Desktop", cls: "" },
  mobile: { label: "Mobile", cls: "" },
  hardware: { label: "Hardware", cls: "" },
};

type Entry = { name: string; url: string; text: string; tags: Tag[]; internal?: boolean; sponsored?: boolean };
type Section = { id: string; title: string; sub: string; entries: Entry[] };

const SECTIONS: Section[] = [
  {
    id: "wallets",
    title: "Wallets",
    sub: "Hold your own keys",
    entries: [
      { name: "Monero GUI & CLI", url: "https://www.getmonero.org/downloads/", text: "The official wallets from the Monero project. Can run your own node.", tags: ["oss", "desktop"] },
      { name: "Feather Wallet", url: "https://featherwallet.org/", text: "Lightweight, privacy-focused desktop wallet with Tor support.", tags: ["oss", "desktop"] },
      { name: "Cake Wallet", url: "https://cakewallet.com/", text: "Popular mobile wallet for iOS and Android, with built-in swaps.", tags: ["oss", "mobile"] },
      { name: "Monerujo", url: "https://www.monerujo.io/", text: "Long-running Android-only Monero wallet.", tags: ["oss", "mobile"] },
      { name: "Trezor Safe 3 / Safe 5", url: "https://trezor.io/coins/detail/monero", text: "Hardware wallet that keeps your spend key offline. Used through Monero GUI, CLI or Cake Wallet, not Trezor Suite.", tags: ["hardware"] },
    ],
  },
  {
    id: "get",
    title: "Get XMR",
    sub: "Swap or trade without an exchange account",
    entries: [
      { name: "TokensFund", url: "/swap/btc-to-xmr", text: "Compares live quotes from several swap services. Fee at most 0.5%, order tracking, Tor mirror.", tags: ["nokyc"], internal: true },
      { name: "Monero Markets", url: "/monero/markets", text: "Live XMR price, which exchanges still list it, and which dropped it.", tags: ["browser"], internal: true },
      { name: "eigenwallet", url: "https://eigenwallet.org/", text: "Trustless BTC → XMR atomic swaps, formerly UnstoppableSwap. New: a Firefox and Tor Browser extension for swapping in the browser. Swaps complete or refund. Keep the browser open until done. Desktop app too.", tags: ["nokyc", "oss", "browser", "desktop"] },
      { name: "Bisq", url: "https://bisq.network/", text: "Peer-to-peer exchange app that trades XMR against BTC, with security deposits from both sides.", tags: ["nokyc", "oss", "desktop"] },
      { name: "Haveno networks", url: "https://haveno.exchange/", text: "Monero-native P2P markets. One network was exploited in 2026, so check a network's status before using it.", tags: ["nokyc", "oss", "caution"] },
    ],
  },
  {
    id: "spend",
    title: "Spend XMR",
    sub: "Services that accept Monero",
    entries: [
      { name: "Mullvad VPN", url: "https://mullvad.net/", text: "Account number only, no email. Monero accepted on the account page, with a crypto discount.", tags: ["nokyc"] },
      { name: "IVPN", url: "https://www.ivpn.net/", text: "Audited VPN that runs its own Monero wallet and node.", tags: ["nokyc"] },
      { name: "Njalla", url: "https://njal.la/", text: "Registers domains in its own name so you stay out of WHOIS. Domains and VPS paid in Monero.", tags: ["email"] },
      { name: "Cake Pay", url: "https://cakepay.com/", text: "Gift cards for thousands of merchants, paid in XMR, sold at face value.", tags: ["email"] },
      { name: "Coincards", url: "https://coincards.com/", text: "Standalone gift card shop that accepts Monero directly.", tags: ["email"] },
    ],
  },
  {
    id: "run",
    title: "Run Monero",
    sub: "Strengthen the network and your own privacy",
    entries: [
      { name: "Run your own node", url: "https://www.getmonero.org/resources/user-guides/", text: "The most private way to use Monero: your wallet talks only to your node.", tags: ["oss"] },
      { name: "P2Pool", url: "https://p2pool.io/", text: "Decentralised mining pool with no operator and no fees.", tags: ["oss"] },
      { name: "monero.fail", url: "https://monero.fail/", text: "Live list of public remote nodes, for when you can't run your own.", tags: [] },
      { name: "Monero Explorer", url: "/monero/explorer", text: "Check a transaction's confirmations, fee and block. Works without JavaScript and on Tor.", tags: ["browser"], internal: true },
      { name: "xmrchain.net", url: "https://xmrchain.net/", text: "Open-source Monero block explorer.", tags: ["oss"] },
    ],
  },
  {
    id: "learn",
    title: "Learn",
    sub: "Understand what you're using",
    entries: [
      { name: "getmonero.org", url: "https://www.getmonero.org/", text: "The official site: guides, FAQ and the Monero research papers.", tags: [] },
      { name: "Mastering Monero", url: "https://masteringmonero.com/", text: "Free book explaining how Monero works, from basics to cryptography.", tags: [] },
      { name: "r/Monero", url: "https://www.reddit.com/r/Monero/", text: "The largest Monero community forum.", tags: [] },
      { name: "Monerica", url: "https://monerica.com/", text: "The full Monero directory, with hundreds of listings.", tags: [] },
      { name: "KYCNOT.me", url: "https://kycnot.me/", text: "Directory of services that don't require ID, with notes on each.", tags: [] },
    ],
  },
];

const TOTAL = SECTIONS.reduce((n, s) => n + s.entries.length, 0);

export default function MoneroAtlas() {
  return (
    <main className="wrap">
      <Header />
      <MoneroTabs active="/monero" />

      <section className="hx in mo">
        <div className="hx-text">
          <div>
            <span className="hx-live">Monero Atlas</span>
            <h1>Everything you need to <span>live on Monero</span></h1>
            <p className="hx-sub">
              A curated map of the Monero ecosystem: wallets, ways to get XMR, places that accept it, and
              tools to run it yourself. Every pick is checked, labelled for KYC, and reviewed every quarter.
            </p>
          </div>
        </div>
        <div className="hx-card">
          <div className="bx">
            <h2>Need XMR first?</h2>
            <p>Swap from BTC, USDT, ETH and more. No account, fee at most 0.5%.</p>
            <ul className="hx-pairs atl-get">
              {[
                ["btc-to-xmr", "BTC", "BTC → XMR"],
                ["usdt-trc20-to-xmr", "USDT", "USDT → XMR"],
                ["eth-to-xmr", "ETH", "ETH → XMR"],
              ].map(([slug, id, text]) => (
                <li key={slug}>
                  <Link href={"/swap/" + slug}>
                    <span className="hx-two"><CoinIcon id={id} size={33} /><CoinIcon id="XMR" size={33} /></span>
                    <b>{text}</b>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="atl">
        {/* Filter tabs. Plain radio buttons + CSS (no JavaScript), so they work
            with JS off and over Tor. Styles are in atlas.css (.atl-r / .atl-tab). */}
        <input type="radio" name="atl-f" id="f-all" className="atl-r" defaultChecked />
        {SECTIONS.map((s) => (
          <input key={s.id} type="radio" name="atl-f" id={"f-" + s.id} className="atl-r" />
        ))}

        <div className="atl-tabs" role="group" aria-label="Filter by category">
          <label htmlFor="f-all" className="atl-tab">All <b>{TOTAL}</b></label>
          {SECTIONS.map((s) => (
            <label key={s.id} htmlFor={"f-" + s.id} className="atl-tab">{s.title} <b>{s.entries.length}</b></label>
          ))}
        </div>

        <div className="atl-secs">
          {SECTIONS.map((s) => (
            <div key={s.id} id={s.id} className="atl-sec">
              <div className="atl-sh">
                <h2 className="atl-ct">{s.title}</h2>
                <span className="atl-cs">{s.sub}</span>
              </div>
              <div className="atl-grid">
                {s.entries.map((e) => (
                  <div key={e.name} className={"atl-card" + (e.internal ? " tf" : "")}>
                    {e.internal ? (
                      <Link href={e.url} className="atl-in">{e.name}<span>→</span></Link>
                    ) : (
                      <a href={e.url} className="atl-in" target="_blank" rel={e.sponsored ? "noopener noreferrer sponsored" : "noopener noreferrer nofollow"}>{e.name}<span>↗</span></a>
                    )}
                    <div className="atl-id">{e.text}</div>
                    {(e.tags.length > 0 || e.sponsored) && (
                      <div className="atl-tg">
                        {e.sponsored && <span className="atl-t" style={{ color: "var(--gold)", borderColor: "var(--gold-ring)" }}>Sponsored</span>}
                        {e.tags.map((t) => <span key={t} className={"atl-t " + TAGS[t].cls}>{TAGS[t].label}</span>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="end-note atl-foot">
          <p>
            <b>Want the full list?</b> <a href="https://monerica.com/" target="_blank" rel="noopener noreferrer">Monerica</a> and{" "}
            <a href="https://kycnot.me/" target="_blank" rel="noopener noreferrer">KYCNOT.me</a> keep complete directories.
            Suggest a service on <a href="https://t.me/Tokensfund" target="_blank" rel="noopener noreferrer">Telegram</a>.
          </p>
          <p>
            This page is made by TokensFund, so we don&apos;t list competing swap aggregators unless they
            sponsor a spot. Anything paid for is marked Sponsored. Links to other services are for information
            only, and we can&apos;t vouch for their future conduct. Check each service yourself, and start with small
            amounts. Last reviewed December 2026.
          </p>
        </div>
      </section>
    </main>
  );
}
