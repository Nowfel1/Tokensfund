import Header from "@/components/Header";

export const metadata = {
  title: "BitcoinTalk Campaign Management & Marketing — TokensFund",
  description:
    "Signature campaigns, bounty campaigns, ANN threads and local-board promotion for crypto projects on BitcoinTalk, run by Murat (Hero Member) for over a decade. See the campaigns we've managed.",
  alternates: { canonical: "/marketing" },
};

const THREAD = "https://bitcointalk.org/index.php?topic=5244401.0";
const PROFILE = "https://bitcointalk.org/index.php?action=profile;u=815246";

const CONTACT = [
  { href: "https://bitcointalk.org/index.php?action=pm;sa=send;u=815246", label: "PM on BitcoinTalk", primary: true },
  { href: "https://t.me/tokensfund", label: "Telegram @tokensfund", primary: false },
];

function ContactButtons() {
  return (
    <div className="btns">
      {CONTACT.map((c) => (
        <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" className={c.primary ? "btn" : "btn o"}>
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

const STATS = [
  { n: "10+ years", l: "running campaigns" },
  { n: "Hero Member", l: "on BitcoinTalk" },
  { n: String(CAMPAIGNS.length), l: "campaigns shown below" },
  { n: "Signature & bounty", l: "campaign types" },
];

function Reviews({ title, sub, items }: { title: string; sub?: string; items: Review[] }) {
  return (
    <section className="hx-sec">
      <div className="hx-row"><h2>{title}</h2>{sub && <span>{sub}</span>}</div>
      <div className="g3">
        {items.map((r) => (
          <figure key={r.who + r.quote} className="bx mk-q">
            <blockquote>{r.quote}</blockquote>
            <figcaption>
              <b>
                {r.href ? <a href={r.href} target="_blank" rel="noopener noreferrer">{r.who}</a> : r.who}
              </b>
              {r.role}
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

      <section className="hx in long">
        <div className="hx-text">
          <div>
            <span className="hx-live">Marketing services</span>
            <h1>BitcoinTalk Signature Campaign Management &amp; Marketing</h1>
            <p className="hx-sub">
              Signature campaigns and marketing for crypto projects on BitcoinTalk, run by{" "}
              <a href={PROFILE} target="_blank" rel="noopener noreferrer">Murat</a>
              , a Hero Member on the forum who has been managing campaigns for over a decade.
            </p>
            <ContactButtons />
          </div>
        </div>
        <dl className="hx-card tl two">
          {STATS.map((s) => (
            <div key={s.l} className="bx"><dt>{s.l}</dt><dd>{s.n}</dd></div>
          ))}
        </dl>
      </section>

      <section className="hx-sec">
        <div className="hx-row"><h2>What we do</h2><span>Everything a project needs to get noticed on BitcoinTalk.</span></div>
        <div className="g4">
          {SERVICES.map((s) => (
            <div key={s.t} className="bx"><h3>{s.t}</h3><p>{s.d}</p></div>
          ))}
        </div>
      </section>

      <section className="hx-sec">
        <div className="hx-row">
          <h2>Campaigns we&apos;ve managed</h2>
          <span>Each card opens that campaign&apos;s thread, so you can check the record yourself.</span>
        </div>
        <div className="g4 mk-c">
          {CAMPAIGNS.map((c) => (
            <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" className="bl">
              {/* Light tile so dark logos stay readable on the dark site */}
              <span className="mk-logo">
                {c.img ? <img src={c.img} alt={`${c.name} logo`} loading="lazy" /> : c.name}
              </span>
              <span>
                <b>{c.name}{c.type && <i className={c.type === "Bounty" ? "v" : undefined}>{c.type}</i>}</b>
                {c.what}
              </span>
            </a>
          ))}
        </div>
        <p className="mk-all">
          <a href={THREAD} target="_blank" rel="noopener noreferrer">View the full services thread on BitcoinTalk →</a>
        </p>
      </section>

      {CLIENT_REVIEWS.length > 0 && <Reviews title="What clients say" items={CLIENT_REVIEWS} />}
      <Reviews
        title="What campaign participants say"
        sub="The forum members who ran our signatures and bounties. Every quote links to where it was posted."
        items={PARTICIPANT_REVIEWS}
      />

      <section className="blog-cta">
        <h2>Launching a campaign?</h2>
        <p>Send a PM on BitcoinTalk or message us on Telegram with your project and budget.</p>
        <ContactButtons />
      </section>

      <p className="end-note">
        Marketing services are separate from the TokensFund swap service. Swaps remain
        non-custodial and account-free, and marketing clients receive no access to swap data.
      </p>
    </main>
  );
}
