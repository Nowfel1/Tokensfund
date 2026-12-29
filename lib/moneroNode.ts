// Reads the Monero blockchain for /monero/explorer.
//
// Uses public Monero nodes, in order, moving on when one is down or behind.
// To use your own node instead, set XMR_NODES in Vercel (comma-separated
// addresses, e.g. "https://node.example.com:18089"). A restricted RPC port is
// enough. Nothing else has to change. The page then says "our own Monero
// node", so only put your own nodes there.
//
// SERVER-ONLY: visitors never contact these nodes, so nodes don't see their IP.

const DEFAULT_NODES = [
  "https://node3.monerodevs.org:18089",
  "https://node.monerodevs.org:18089",
  "https://xmr-node.cakewallet.com:18081",
  "https://node.sethforprivacy.com:443",
  "https://node2.monerodevs.org:18089",
];
const NODES = (process.env.XMR_NODES ?? "")
  .split(",").map((s) => s.trim().replace(/\/+$/, "")).filter(Boolean);
const nodes = NODES.length ? NODES : DEFAULT_NODES;
export const OWN_NODE = NODES.length > 0;

const TIMEOUT_MS = 5000;
const STALE_SECONDS = 90 * 60; // a node whose newest block is older than this is behind
let preferred = 0; // the last node that answered, tried first next time

export class NodeDown extends Error {}

async function post(node: string, path: string, body: unknown): Promise<any> {
  const res = await fetch(node + path, {
    method: "POST",
    cache: "no-store",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function rpc(node: string, method: string, params: unknown = {}): Promise<any> {
  const j = await post(node, "/json_rpc", { jsonrpc: "2.0", id: "0", method, params });
  if (j.error) throw new RpcError(String(j.error.message ?? "RPC error"));
  if (j.result?.status !== "OK") throw new Error(`status ${j.result?.status}`);
  return j.result;
}
class RpcError extends Error {}

/** Runs fn on the preferred node, then the others until one answers. */
async function onAnyNode<T>(fn: (node: string) => Promise<T>): Promise<T> {
  let last: unknown;
  for (let i = 0; i < nodes.length; i++) {
    const n = (preferred + i) % nodes.length;
    try {
      const v = await fn(nodes[n]);
      preferred = n;
      return v;
    } catch (e) {
      last = e;
      console.warn(`monero node ${nodes[n]} failed:`, (e as any)?.message ?? e);
    }
  }
  throw new NodeDown(String((last as any)?.message ?? last));
}

// Short in-memory cache, so a busy page doesn't hammer volunteer-run nodes.
const cache = new Map<string, { at: number; value: Promise<any> }>();
function cached<T>(key: string, seconds: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < seconds * 1000) return hit.value;
  if (cache.size > 300) cache.clear();
  const value = fn();
  cache.set(key, { at: Date.now(), value });
  value.catch(() => cache.delete(key));
  return value;
}

export type BlockRow = { height: number; hash: string; time: number; txs: number; size: number; reward: number };
export type Overview = { height: number; hashrate: number; waiting: number; feeXmr: number | null; blocks: BlockRow[] };

const row = (h: any): BlockRow => ({
  height: Number(h.height),
  hash: String(h.hash),
  time: Number(h.timestamp),
  txs: Number(h.num_txes),
  size: Number(h.block_size || h.block_weight),
  reward: Number(h.reward) / 1e12,
});

const BLOCK_ROWS = 12;
const TYPICAL_TX_BYTES = 2222; // 2 inputs, 2 outputs

export function getOverview(): Promise<Overview> {
  return cached("overview", 15, () =>
    onAnyNode(async (node) => {
      const info = await rpc(node, "get_info");
      if (info.nettype && info.nettype !== "mainnet") throw new Error("not a mainnet node");
      const top = Number(info.height) - 1; // "height" is a count, so the newest block is one less
      const [range, fee] = await Promise.all([
        rpc(node, "get_block_headers_range", { start_height: Math.max(0, top - BLOCK_ROWS + 1), end_height: top }),
        rpc(node, "get_fee_estimate").catch(() => null),
      ]);
      const blocks: BlockRow[] = range.headers.map(row).reverse();
      if (!blocks.length || Date.now() / 1000 - blocks[0].time > STALE_SECONDS) throw new Error("node is behind");
      const perByte = Number(fee?.fees?.[1] ?? fee?.fee ?? 0); // [1] = normal priority
      return {
        height: top,
        hashrate: Number(info.difficulty) / Number(info.target || 120),
        waiting: Number(info.tx_pool_size),
        feeXmr: perByte > 0 ? (perByte * TYPICAL_TX_BYTES) / 1e12 : null,
        blocks,
      };
    })
  );
}

export type Block = BlockRow & { confirmations: number; minerTx: string; txHashes: string[] };

/** By height or hash. null = no such block. */
export function getBlock(id: string): Promise<Block | null> {
  const byHash = /^[0-9a-f]{64}$/.test(id);
  return cached("b" + id, 15, () =>
    onAnyNode(async (node) => {
      try {
        const r = await rpc(node, "get_block", byHash ? { hash: id } : { height: Number(id) });
        const h = r.block_header;
        return {
          ...row(h),
          confirmations: Number(h.depth) + 1,
          minerTx: String(r.miner_tx_hash || h.miner_tx_hash || ""),
          txHashes: Array.isArray(r.tx_hashes) ? r.tx_hashes : [],
        };
      } catch (e) {
        if (e instanceof RpcError) return null; // the node answered: no such block
        throw e;
      }
    })
  );
}

export type Tx = {
  hash: string;
  pending: boolean;
  doubleSpend: boolean;
  confirmations: number;
  height: number | null;
  time: number | null;
  fee: number | null;
  size: number | null;
  inputs: number | null;
  outputs: number | null;
  ringSize: number | null;
  coinbase: boolean;
};

async function txFrom(node: string, hash: string): Promise<Tx | null> {
  const r = await post(node, "/get_transactions", { txs_hashes: [hash], decode_as_json: true });
  if (r.status !== "OK") throw new Error(`status ${r.status}`);
  const t = r.txs?.[0];
  if (!t) return null;
  let j: any = {};
  try {
    j = JSON.parse(t.as_json || "{}");
  } catch {
    // details stay hidden; confirmations are still shown
  }
  const vin: any[] | null = Array.isArray(j.vin) ? j.vin : null;
  const coinbase = Boolean(vin?.[0]?.gen);
  const hex = String(t.as_hex || "") || String(t.pruned_as_hex || "") + String(t.prunable_as_hex || "");
  const complete = Boolean(t.as_hex || t.prunable_as_hex);
  const ring = vin?.[0]?.key?.key_offsets?.length;
  const fee = j.rct_signatures?.txnFee;
  const pending = t.in_pool === true;
  return {
    hash,
    pending,
    doubleSpend: t.double_spend_seen === true,
    confirmations: pending ? 0 : Number(t.confirmations ?? 0),
    height: pending ? null : Number(t.block_height),
    time: pending ? null : Number(t.block_timestamp),
    fee: coinbase || fee === undefined ? null : Number(fee) / 1e12,
    size: complete && hex ? hex.length / 2 : null,
    inputs: vin ? vin.length : null,
    outputs: Array.isArray(j.vout) ? j.vout.length : null,
    ringSize: ring ? Number(ring) : null,
    coinbase,
  };
}

/** null = two separate nodes don't know this transaction. */
export function getTx(hash: string): Promise<Tx | null> {
  return cached("t" + hash, 10, async () => {
    let misses = 0;
    let last: unknown;
    for (let i = 0; i < nodes.length; i++) {
      try {
        const t = await txFrom(nodes[(preferred + i) % nodes.length], hash);
        if (t) return t;
        // A new transaction can take a moment to reach every node: ask one more.
        if (++misses >= Math.min(2, nodes.length)) return null;
      } catch (e) {
        last = e;
      }
    }
    if (misses) return null;
    throw new NodeDown(String((last as any)?.message ?? last));
  });
}

// ------------------------------------------------------------- formatting ---
export const num = (n: number) => n.toLocaleString("en-US");
export const xmr = (n: number, d = 8) => n.toFixed(d).replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
export const kb = (n: number) => (n / 1000).toFixed(1) + " kB";
export function ago(unix: number): string {
  const m = Math.max(0, Math.floor((Date.now() / 1000 - unix) / 60)); // block clocks can run slightly ahead
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  if (m < 60 * 48) return `${Math.floor(m / 60)} h ago`;
  return `${Math.floor(m / 1440)} days ago`;
}
export const utc = (unix: number) =>
  new Date(unix * 1000).toLocaleString("en-GB", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC",
  }) + " UTC";
