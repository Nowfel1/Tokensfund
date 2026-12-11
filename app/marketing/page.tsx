import Header from "@/components/Header";

export const metadata = {
  title: "BitcoinTalk Campaign Management & Marketing — TokensFund",
  description:
    "Signature campaigns, bounty campaigns, ANN threads and local-board promotion for crypto projects on BitcoinTalk, run by Murat (Hero Member) for over a decade. See the campaigns we've managed.",
  alternates: { canonical: "/marketing" },
};

const THREAD = "https://bitcointalk.org/index.php?topic=5244401.0";
const PROFILE = "https://bitcointalk.org/index.php?action=profile;u=815246";

// Contact buttons. Plain styled links, so they look right at any size.
const CONTACT = [
  { href: "https://bitcointalk.org/index.php?action=pm;sa=send;u=815246", label: "PM on BitcoinTalk", primary: true },
  { href: "https://t.me/tokensfund", label: "Telegram @tokensfund", primary: false },
];

function ContactButtons() {
  return (
    <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
      {CONTACT.map((c) => (
        <a
          key={c.href}
          href={c.href}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            padding: "12px 20px",
            borderRadius: 12,
            fontWeight: 700,
            fontSize: 15,
            textDecoration: "none",
            background: c.primary ? "var(--gold)" : "transparent",
            color: c.primary ? "#0b0b0b" : "var(--gold)",
            border: c.primary ? "1px solid var(--gold)" : "1px solid var(--gold-ring)",
          }}
        >
          {c.label}
        </a>
      ))}
    </div>
  );
}

// Portfolio, in the same order as the BitcoinTalk thread.
// Rule: no casinos or gambling projects on this page.
// img is optional: without one, the card shows the project name as text.
type Campaign = { name: string; what: string; type?: "Signature" | "Bounty"; href: string; img?: string };
const CAMPAIGNS: Campaign[] = [
  { name: "THORChain", what: "Decentralised exchange", type: "Signature", href: "https://bitcointalk.org/index.php?topic=1754450" },
  { name: "AnonChange", what: "No-KYC instant exchange", type: "Signature", href: "https://bitcointalk.org/index.php?topic=5597483.0" },
  { name: "Matrixport", what: "Crypto investment platform", type: "Signature", href: "https://bitcointalk.org/index.php?topic=5225563.0", img: "/campaign-images/campaign-01.png" },
  { name: "XX Coin", what: "David Chaum's privacy blockchain", type: "Signature", href: "https://bitcointalk.org/index.php?topic=5221791.0", img: "/campaign-images/campaign-03.png" },
  { name: "Metropoly", what: "Real-estate NFT marketplace", type: "Bounty", href: "https://bitcointalk.org/index.php?topic=5418627.0", img: "/campaign-images/campaign-04.png" },
  { name: "GhostSwap", what: "Anonymous crypto exchange", type: "Signature", href: "https://bitcointalk.org/index.php?topic=5585273.0", img: "/campaign-images/campaign-05.png" },
  { name: "Miradex", what: "Non-custodial swap service", type: "Signature", href: "https://bitcointalk.org/index.php?topic=5582794.0", img: "/campaign-images/campaign-06.png" },
  { name: "SatRush", what: "Gamified Bitcoin mining", type: "Signature", href: "https://bitcointalk.org/index.php?topic=5591331.0", img: "/campaign-images/campaign-07.png" },
  { name: "Safuu", what: "Token project", href: "https://t.co/0X2mVnlFv5", img: "/campaign-images/campaign-08.png" },
  { name: "Metavault.Trade", what: "DeFi trading platform", type: "Bounty", href: "https://bitcointalk.org/index.php?topic=5414372.0", img: "/campaign-images/campaign-09.png" },
  { name: "Leasehold", what: "Property-mining pool", type: "Bounty", href: "https://bitcointalk.org/index.php?topic=5234635", img: "/campaign-images/campaign-10.png" },
  { name: "GCC", what: "Global CryptoCurrency", type: "Signature", href: "https://bitcointalk.org/index.php?topic=3201859.0", img: "/campaign-images/campaign-13.png" },
  { name: "TenX", what: "Crypto payments", type: "Signature", href: "https://bitcointalk.org/index.php?topic=1965156.0", img: "/campaign-images/campaign-14.png" },
  { name: "CrypCore", what: "Crypto wallet", type: "Bounty", href: "https://bitcointalk.org/index.php?topic=5256739", img: "/campaign-images/campaign-16.png" },
  { name: "DevilsDragon", what: "Multi-use token", type: "Bounty", href: "https://bitcointalk.org/index.php?topic=5260492.0", img: "/campaign-images/campaign-17.png" },
  { name: "DeFiXy", what: "DeFi protocol", type: "Bounty", href: "https://bitcointalk.org/index.php?topic=5285392.0", img: "/campaign-images/campaign-18.png" },
  { name: "AAX", what: "Crypto exchange", href: "https://bit.ly/2YpzN2w", img: "/campaign-images/campaign-19.png" },
  { name: "Bitgesell", what: "Cryptocurrency", type: "Signature", href: "https://bitcointalk.org/index.php?topic=5313677.0", img: "/campaign-images/campaign-20.png" },
  { name: "ETNA Network", what: "Lending platform", type: "Bounty", href: "https://bitcointalk.org/index.php?topic=5348731.0", img: "/campaign-images/campaign-22.png" },
];

const SERVICES = [
  { t: "Signature campaigns", d: "Recruiting and vetting forum members, tracking posts, and weekly payout spreadsheets." },
  { t: "Bounty and social campaigns", d: "Token bounties across BitcoinTalk, X/Twitter, Telegram and other channels." },
  { t: "ANN and local threads", d: "A clear announcement thread for your project, plus threads on the forum's local-language boards." },
  { t: "Reviews", d: "Honest review posts that put your project in front of the forum's long-time members." },
];

// Real feedback only. Each quote must come from a real message, and the person
// quoted must be happy to be named. Short edits for length are fine; never write a
// quote for someone.
type Review = { quote: string; who: string; role: string; href?: string };

// Clients: project teams that hired us. Shown first. Empty list = section hidden.
const CLIENT_REVIEWS: Review[] = [];

// Participants: forum members who worked in our campaigns (from the services thread).
const PARTICIPANT_REVIEWS: Review[] = [
  {
    quote: "You are a well experienced manager. You manage so many good bounty campaigns very efficiently.",
    who: "ZaraCB",
    role: "Campaign participant",
    href: "https://bitcointalk.org/index.php?topic=5244401.0",
  },
  {
    quote: "I noticed that you calculated the spreadsheet very quickly and carefully.",
    who: "ZaraCB",
    role: "Campaign participant",
    href: "https://bitcointalk.org/index.php?topic=5244401.0",
  },
  {
    quote: "The best bounty manager. I really like the way you work.",
    who: "Bajank",
    role: "Campaign participant",
    href: "https://bitcointalk.org/index.php?topic=5244401.0",
  },
];

const card: React.CSSProperties = {
  background: "var(--surface-2)",
  border: "1px solid var(--border-soft)",
  borderRadius: 14,
};
const p: React.CSSProperties = { fontSize: 14, lineHeight: 1.65, color: "var(--muted)", margin: 0 };
const h2: React.CSSProperties = { fontSize: 22, color: "var(--text)", margin: "0 0 6px", textAlign: "center" };

const STATS = [
  { n: "10+ years", l: "running campaigns" },
  { n: "Hero Member", l: "on BitcoinTalk" },
  { n: String(CAMPAIGNS.length), l: "campaigns shown below" },
  { n: "Signature & bounty", l: "campaign types" },
];

function Reviews({ title, sub, items, featured }: { title: string; sub?: string; items: Review[]; featured?: boolean }) {
  return (
    <section style={{ maxWidth: 960, margin: "3rem auto 0" }}>
      <h2 style={h2}>{title}</h2>
      {sub && <p style={{ ...p, textAlign: "center", marginBottom: 18 }}>{sub}</p>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, marginTop: sub ? 0 : 14 }}>
        {items.map((r) => (
          <figure
            key={r.who + r.quote}
            style={{
              ...card,
              margin: 0,
              padding: "20px 20px 18px",
              display: "flex",
              flexDirection: "column",
              borderColor: featured ? "var(--gold-ring)" : "var(--border-soft)",
            }}
          >
            <div aria-hidden="true" style={{ fontSize: 34, lineHeight: 1, color: "var(--gold)", fontFamily: "Georgia, serif", height: 22 }}>
              &ldquo;
            </div>
            <blockquote style={{ ...p, color: "var(--text)", margin: "6px 0 16px", fontSize: 15.5, lineHeight: 1.55, flex: 1 }}>
              {r.quote}
            </blockquote>
            <figcaption style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                aria-hidden="true"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  background: "var(--gold-soft)",
                  color: "var(--gold)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: 14,
                }}
              >
                {r.who.charAt(0).toUpperCase()}
              </span>
              <span>
                <span style={{ display: "block", fontWeight: 700, color: "var(--text)", fontSize: 14 }}>
                  {r.href ? (
                    <a href={r.href} target="_blank" rel="noopener noreferrer" style={{ color: "var(--text)", textDecoration: "none" }}>
                      {r.who}
                    </a>
                  ) : (
                    r.who
                  )}
                </span>
                <span style={{ display: "block", fontSize: 12.5, color: "var(--muted)" }}>{r.role}</span>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default function MarketingPage() {
  return (
    <main className="wrap">
      <Header />

      <section style={{ maxWidth: 780, margin: "2.75rem auto 0", textAlign: "center" }}>
        <span style={{ fontFamily: "var(--mono)", fontSize: 12, letterSpacing: "0.12em", color: "var(--gold)" }}>
          MARKETING SERVICES
        </span>
        <h1 style={{ fontSize: "clamp(1.9rem, 5vw, 2.7rem)", lineHeight: 1.15, margin: "10px 0 14px", color: "var(--text)" }}>
          BitcoinTalk Signature Campaign Management &amp; Marketing
        </h1>
        <p style={{ ...p, fontSize: 16, maxWidth: 620, margin: "0 auto" }}>
          Signature campaigns and marketing for crypto projects on BitcoinTalk, run by{" "}
          <a href={PROFILE} target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)" }}>
            Murat
          </a>
          , a Hero Member on the forum who has been managing campaigns for over a decade.
        </p>

        <div style={{ marginTop: 24 }}>
          <ContactButtons />
        </div>
      </section>

      {/* Stats */}
      <section
        style={{
          maxWidth: 900,
          margin: "2.5rem auto 0",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: 12,
        }}
      >
        {STATS.map((s) => (
          <div key={s.l} style={{ ...card, padding: "16px 14px", textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "var(--gold)" }}>{s.n}</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </section>

      {/* Services */}
      <section style={{ maxWidth: 960, margin: "3rem auto 0" }}>
        <h2 style={h2}>What we do</h2>
        <p style={{ ...p, textAlign: "center", marginBottom: 18 }}>Everything a project needs to get noticed on BitcoinTalk.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 12 }}>
          {SERVICES.map((s) => (
            <div key={s.t} style={{ ...card, padding: "16px 16px 18px" }}>
              <div style={{ fontWeight: 700, color: "var(--text)", fontSize: 15.5 }}>{s.t}</div>
              <p style={{ ...p, fontSize: 13.5, marginTop: 6 }}>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Portfolio */}
      <section style={{ maxWidth: 1000, margin: "3rem auto 0" }}>
        <h2 style={h2}>Campaigns we&apos;ve managed</h2>
        <p style={{ ...p, textAlign: "center", marginBottom: 18 }}>
          Each card opens that campaign&apos;s thread, so you can check the record yourself.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 14 }}>
          {CAMPAIGNS.map((c) => (
            <a
              key={c.href}
              href={c.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ ...card, display: "block", overflow: "hidden", textDecoration: "none" }}
            >
              {/* Light tile so dark logos stay readable on the dark site */}
              <div
                style={{
                  background: "#f4f5f9",
                  height: 104,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "12px 18px",
                }}
              >
                {c.img ? (
                  <img
                    src={c.img}
                    alt={`${c.name} logo`}
                    loading="lazy"
                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", display: "block" }}
                  />
                ) : (
                  <span style={{ fontSize: 26, fontWeight: 800, color: "#0b1020", letterSpacing: "-0.01em" }}>{c.name}</span>
                )}
              </div>
              <div style={{ padding: "11px 14px 13px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <span style={{ fontWeight: 700, color: "var(--text)", fontSize: 15 }}>{c.name}</span>
                  {c.type && (
                    <span
                      style={{
                        fontSize: 11,
                        borderRadius: 999,
                        padding: "1px 8px",
                        border: "1px solid " + (c.type === "Signature" ? "var(--gold-ring)" : "var(--violet-ring)"),
                        color: c.type === "Signature" ? "var(--gold)" : "var(--violet)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {c.type}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 3 }}>{c.what}</div>
              </div>
            </a>
          ))}
        </div>
        <div style={{ textAlign: "center", marginTop: 18 }}>
          <a href={THREAD} target="_blank" rel="noopener noreferrer" style={{ color: "var(--gold)", fontSize: 14 }}>
            View the full services thread on BitcoinTalk →
          </a>
        </div>
      </section>

      {CLIENT_REVIEWS.length > 0 && <Reviews title="What clients say" items={CLIENT_REVIEWS} featured />}
      <Reviews
        title="What campaign participants say"
        sub="The forum members who ran our signatures and bounties. Every quote links to where it was posted."
        items={PARTICIPANT_REVIEWS}
      />

      {/* Closing call to action */}
      <section style={{ ...card, maxWidth: 760, margin: "3rem auto 0", padding: "24px 20px", textAlign: "center" }}>
        <h2 style={{ ...h2, fontSize: 20 }}>Launching a campaign?</h2>
        <p style={{ ...p, marginBottom: 16 }}>Send a PM on BitcoinTalk or message us on Telegram with your project and budget.</p>
        <ContactButtons />
      </section>

      <p style={{ ...p, fontSize: 12.5, textAlign: "center", margin: "2.5rem auto 0", maxWidth: 620, color: "var(--muted-2)" }}>
        Marketing services are separate from the TokensFund swap service. Swaps remain
        non-custodial and account-free, and marketing clients receive no access to swap data.
      </p>
    </main>
  );
}
