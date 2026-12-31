// Live XMR prices for /monero/markets, from the exchanges' public data.
//
// SERVER-ONLY: visitors never contact the exchanges, so the exchanges don't
// see their IP address. Each exchange is asked separately: if one is down or
// blocks our server, only its row is empty. If an exchange drops XMR, delete
// it from EXCHANGES and add it to DROPPED in app/monero/markets/page.tsx.

const TIMEOUT_MS = 6000;
// Only for testing: sends every request to one address instead.
const TEST = process.env.XMR_MARKETS_TEST_URL;

async function get(url: string): Promise<any> {
  const res = await fetch(TEST ? TEST + "/" + url.replace("https://", "") : url, {
    cache: "no-store",
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const pos = (v: unknown): number => {
  const n = Number(v);
  if (!(n > 0) || !Number.isFinite(n)) throw new Error("no live market in the answer");
  return n;
};
const vol = (v: unknown): number => {
  const n = Math.abs(Number(v));
  return Number.isFinite(n) ? n : 0;
};

/** price in USD (or USDT), bid/ask of the same pair, 24h volume in XMR over all pairs. */
type Raw = { price: number; bid: number; ask: number; volumeXmr: number };

async function kraken(): Promise<Raw> {
  let j = await get("https://api.kraken.com/0/public/Ticker?pair=XMRUSD,XMRUSDT,XMRUSDC,XMREUR,XMRXBT");
  // Kraken refuses the whole request if one pair is gone: fall back to USD.
  if (j.error?.length) j = await get("https://api.kraken.com/0/public/Ticker?pair=XMRUSD");
  if (j.error?.length) throw new Error(String(j.error[0]));
  const usd = j.result?.XXMRZUSD ?? j.result?.XMRUSD;
  return {
    price: pos(usd?.c?.[0]),
    bid: pos(usd?.b?.[0]),
    ask: pos(usd?.a?.[0]),
    volumeXmr: Object.values(j.result as Record<string, any>).reduce((n, p) => n + vol(p?.v?.[1]), 0),
  };
}

async function htx(): Promise<Raw> {
  const j = await get("https://api.huobi.pro/market/detail/merged?symbol=xmrusdt");
  if (j.status !== "ok") throw new Error(String(j["err-msg"] ?? "error"));
  const t = j.tick;
  return { price: pos(t?.close), bid: pos(t?.bid?.[0]), ask: pos(t?.ask?.[0]), volumeXmr: vol(t?.amount) };
}

async function poloniex(): Promise<Raw> {
  const [usdt, btc] = await Promise.all([
    get("https://api.poloniex.com/markets/XMR_USDT/ticker24h"),
    get("https://api.poloniex.com/markets/XMR_BTC/ticker24h").catch(() => null),
  ]);
  return { price: pos(usdt?.close), bid: pos(usdt?.bid), ask: pos(usdt?.ask), volumeXmr: vol(usdt?.quantity) + vol(btc?.quantity) };
}

async function bitfinex(): Promise<Raw> {
  // [symbol, bid, bidSize, ask, askSize, change, changePct, last, volume, high, low]
  const rows: any[] = await get("https://api-pub.bitfinex.com/v2/tickers?symbols=tXMRUSD,tXMRUST,tXMRBTC");
  if (!Array.isArray(rows)) throw new Error("unexpected answer");
  const usd = rows.find((r) => r?.[0] === "tXMRUSD") ?? rows.find((r) => r?.[0] === "tXMRUST");
  return { price: pos(usd?.[7]), bid: pos(usd?.[1]), ask: pos(usd?.[3]), volumeXmr: rows.reduce((n, r) => n + vol(r?.[8]), 0) };
}

const EXCHANGES: Array<{ name: string; url: string; pairs: string; note: string; load: () => Promise<Raw> }> = [
  { name: "Kraken", url: "https://www.kraken.com/prices/monero", pairs: "USD, EUR, USDT, USDC, BTC", note: "Not for the EEA, UK, Canada, Australia, India or UAE", load: kraken },
  { name: "HTX", url: "https://www.htx.com/trade/xmr_usdt", pairs: "USDT", note: "Check that it serves your country", load: htx },
  { name: "Poloniex", url: "https://poloniex.com/trade/XMR_USDT", pairs: "USDT, BTC", note: "Check that it serves your country", load: poloniex },
  { name: "Bitfinex", url: "https://trading.bitfinex.com/t/XMR:USD", pairs: "USD, USDT, BTC", note: "Check that it serves your country", load: bitfinex },
];

export type Market = {
  name: string; url: string; pairs: string; note: string;
  price: number | null; volumeUsd: number | null; spreadPct: number | null;
};
export type Markets = { at: number; rows: Market[]; price: number | null; volumeUsd: number; live: number };

// Kept in memory for a moment, so a busy page doesn't hammer the exchanges.
const cache = new Map<string, { at: number; value: Promise<any> }>();
function cached<T>(key: string, seconds: number, fn: () => Promise<T>, keep: (v: T) => boolean): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < seconds * 1000) return hit.value;
  const value = fn();
  cache.set(key, { at: Date.now(), value });
  value.then((v) => { if (!keep(v)) cache.delete(key); }, () => cache.delete(key));
  return value;
}

function median(a: number[]): number | null {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function getMarkets(): Promise<Markets> {
  return cached("markets", 20, async () => {
    const rows = await Promise.all(EXCHANGES.map(async ({ load, ...e }): Promise<Market> => {
      try {
        const r = await load();
        return { ...e, price: r.price, volumeUsd: r.volumeXmr * r.price, spreadPct: r.ask >= r.bid ? ((r.ask - r.bid) / r.ask) * 100 : null };
      } catch (err: any) {
        console.warn(`xmr market ${e.name} failed:`, err?.message ?? err);
        return { ...e, price: null, volumeUsd: null, spreadPct: null };
      }
    }));
    rows.sort((a, b) => (b.volumeUsd ?? -1) - (a.volumeUsd ?? -1));
    const ok = rows.filter((r) => r.price !== null);
    return {
      at: Date.now(), rows, live: ok.length,
      price: median(ok.map((r) => r.price!)),
      volumeUsd: ok.reduce((n, r) => n + (r.volumeUsd ?? 0), 0),
    };
  }, (m) => m.live > 0);
}

// ------------------------------------------------------------------ chart ---
export const RANGES = {
  "24h": { label: "24H", words: "24 hours", ms: 864e5, kraken: 15, bitfinex: "15m", ttl: 60 },
  "7d": { label: "7D", words: "7 days", ms: 7 * 864e5, kraken: 60, bitfinex: "1h", ttl: 180 },
  "30d": { label: "30D", words: "30 days", ms: 30 * 864e5, kraken: 240, bitfinex: "6h", ttl: 600 },
  "1y": { label: "1Y", words: "1 year", ms: 365 * 864e5, kraken: 1440, bitfinex: "1D", ttl: 1800 },
} as const;
export type RangeId = keyof typeof RANGES;
export type Chart = { points: Array<{ t: number; p: number }>; source: string };

/** Closing prices from Kraken, or from Bitfinex if Kraken doesn't answer. null = neither did. */
export function getChart(id: RangeId): Promise<Chart | null> {
  const r = RANGES[id];
  return cached<Chart | null>("chart" + id, r.ttl, async () => {
    const from = Date.now() - r.ms;
    const clean = (a: Array<{ t: number; p: number }>) => {
      const pts = a.filter((x) => x.t >= from && x.p > 0).sort((x, y) => x.t - y.t);
      if (pts.length < 10) throw new Error("too little history");
      return pts;
    };
    try {
      const j = await get(`https://api.kraken.com/0/public/OHLC?pair=XMRUSD&interval=${r.kraken}&since=${Math.floor(from / 1000)}`);
      if (j.error?.length) throw new Error(String(j.error[0]));
      const c = Object.entries(j.result as Record<string, any>).find(([k]) => k !== "last")?.[1] as any[];
      return { source: "Kraken", points: clean(c.map((x) => ({ t: Number(x[0]) * 1000, p: Number(x[4]) }))) };
    } catch (e: any) {
      console.warn("xmr chart from Kraken failed:", e?.message ?? e);
    }
    try {
      const c: any[] = await get(`https://api-pub.bitfinex.com/v2/candles/trade:${r.bitfinex}:tXMRUSD/hist?limit=400&start=${from}&sort=1`);
      return { source: "Bitfinex", points: clean(c.map((x) => ({ t: Number(x[0]), p: Number(x[2]) }))) };
    } catch (e: any) {
      console.warn("xmr chart from Bitfinex failed:", e?.message ?? e);
      return null;
    }
  }, (c) => c !== null);
}
