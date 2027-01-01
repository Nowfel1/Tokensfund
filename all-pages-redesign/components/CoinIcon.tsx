// Round coin icons, in the same colours as the swap form.
const COINS: Record<string, [letter: string, from: string, to: string]> = {
  BTC: ["\u20BF", "#f7931a", "#ffb347"], ETH: ["\u039E", "#7b7cf0", "#a5a6f8"], XMR: ["M", "#ff6600", "#ff8c42"],
  ZEC: ["Z", "#f4b728", "#f4cd5e"], SOL: ["S", "#14c99a", "#19fb9b"], LTC: ["L", "#9aa0aa", "#c4c8d0"],
  USDT: ["T", "#26a17b", "#3fd69b"], DOGE: ["D", "#c2a633", "#e0c860"], XRP: ["X", "#4aa8e0", "#7cc8f0"],
  USDC: ["U", "#2775ca", "#4f9be8"], TON: ["G", "#0098ea", "#3ab8f5"], TRX: ["T", "#e83b3b", "#ff6b6b"],
  BNB: ["B", "#f3ba2f", "#f8d777"], DAI: ["D", "#e8a020", "#f5ac37"],
  USDT_TRC20: ["T", "#26a17b", "#3fd69b"], USDT_BSC: ["T", "#f0b90b", "#f8d33a"], USDC_SOL: ["U", "#2775ca", "#4f9be8"],
};

export default function CoinIcon({ id, size = 34 }: { id: string; size?: number }) {
  const [letter, from, to] = COINS[id] ?? [id[0], "#3a4460", "#565f80"];
  return (
    <span className="coin-ic" title={id} aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.44, background: `linear-gradient(135deg, ${from}, ${to})` }}>
      {letter}
    </span>
  );
}
