// Round coin icons for the homepage, in the same colours as the swap form.
const COINS: Record<string, [letter: string, from: string, to: string]> = {
  BTC: ["\u20BF", "#f7931a", "#ffb347"], ETH: ["\u039E", "#7b7cf0", "#a5a6f8"], XMR: ["M", "#ff6600", "#ff8c42"],
  ZEC: ["Z", "#f4b728", "#f4cd5e"], SOL: ["S", "#14c99a", "#19fb9b"], LTC: ["L", "#9aa0aa", "#c4c8d0"],
  USDT: ["T", "#26a17b", "#3fd69b"], DOGE: ["D", "#c2a633", "#e0c860"],
};

export default function CoinIcon({ id, size = 34 }: { id: string; size?: number }) {
  const [letter, from, to] = COINS[id] ?? [id[0], "#3a4460", "#565f80"];
  return (
    <span className="coin-ic" title={id}
      style={{ width: size, height: size, fontSize: size * 0.44, background: `linear-gradient(135deg, ${from}, ${to})` }}>
      {letter}
    </span>
  );
}
