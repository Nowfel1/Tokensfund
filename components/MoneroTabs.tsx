// The row of links shared by the Monero pages. Plain links, so they work
// without JavaScript and on slow Tor connections.
const TABS = [
  { href: "/monero", label: "Atlas" },
  { href: "/monero/markets", label: "Markets" },
  { href: "/monero/explorer", label: "Explorer" },
];

export default function MoneroTabs({ active }: { active: string }) {
  return (
    <nav className="mtabs" aria-label="Monero pages">
      {TABS.map((t) => (
        <a key={t.href} href={t.href} className={t.href === active ? "on" : undefined} aria-current={t.href === active ? "page" : undefined}>{t.label}</a>
      ))}
    </nav>
  );
}
