import { createHash, randomBytes } from "node:crypto";
import { sql, ensureOrdersTable } from "@/lib/db";

// TokensFund affiliate programme.
//
// - Anyone can create a code at /affiliate. No account, no email: they give a
//   payout coin and address and get a private stats link (like an order link).
// - A visit to any page with ?ref=CODE stores just that code in a cookie for
//   30 days (middleware.ts). New orders save the code in orders.ref_code.
// - Affiliates earn RATE_BPS of the USD value of referred swaps that finish
//   with status "success". Payouts are made by hand and recorded in
//   /admin/affiliates.
//
// Settings (Vercel env vars, optional):
//   AFFILIATE_RATE_BPS        default 30  (0.30% of completed volume)
//   AFFILIATE_MIN_PAYOUT_USD  default 20

export const RATE_BPS = Number(process.env.AFFILIATE_RATE_BPS ?? "30");
export const MIN_PAYOUT_USD = Number(process.env.AFFILIATE_MIN_PAYOUT_USD ?? "20");
export const REF_COOKIE = "tf_ref";
export const PAYOUT_COINS = ["XMR", "USDT (TRC20)", "BTC", "LTC"];

// The basic shape of each coin's address, so a payout can't be set up to an
// address that can never receive it.
const B58 = "[1-9A-HJ-NP-Za-km-z]";
const ADDRESS_RE: Record<string, RegExp> = {
  XMR: new RegExp(`^([48]${B58}{94}|4${B58}{105})$`),
  "USDT (TRC20)": new RegExp(`^T${B58}{33}$`),
  BTC: new RegExp(`^(bc1[02-9ac-hj-np-z]{11,71}|[13]${B58}{25,34})$`),
  LTC: new RegExp(`^(ltc1[02-9ac-hj-np-z]{11,71}|[LM3]${B58}{25,34})$`),
};

const CODE_RE = /^[a-z0-9][a-z0-9-]{2,19}$/;
const RESERVED = new Set(["admin", "tokensfund", "support", "official", "team", "staff", "affiliate", "test"]);

export function cleanCode(v: unknown): string | null {
  const c = String(v ?? "").trim().toLowerCase();
  return CODE_RE.test(c) ? c : null;
}

function hashKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export async function ensureAffiliateTables() {
  await ensureOrdersTable();
  await sql`
    CREATE TABLE IF NOT EXISTS affiliates (
      id SERIAL PRIMARY KEY,
      code TEXT UNIQUE NOT NULL,
      payout_coin TEXT NOT NULL,
      payout_address TEXT NOT NULL,
      key_hash TEXT NOT NULL,
      rate_bps INT,
      active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS affiliate_payouts (
      id SERIAL PRIMARY KEY,
      code TEXT NOT NULL,
      amount_usd NUMERIC NOT NULL,
      note TEXT,
      paid_at TIMESTAMPTZ DEFAULT NOW()
    )`;
  // Nobody is paid until their code has been approved in /admin/affiliates.
  await sql`ALTER TABLE affiliates ADD COLUMN IF NOT EXISTS approved BOOLEAN DEFAULT FALSE`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS ref_code TEXT`;
  await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS amount_usd NUMERIC`;
}

export type JoinResult = { ok: true; code: string; key: string } | { ok: false; error: string };

export async function createAffiliate(codeIn: string, coin: string, address: string): Promise<JoinResult> {
  const code = cleanCode(codeIn);
  if (!code) return { ok: false, error: "Codes are 3–20 characters: letters, numbers and dashes." };
  if (RESERVED.has(code)) return { ok: false, error: "That code is reserved. Please pick another." };
  if (!PAYOUT_COINS.includes(coin)) return { ok: false, error: "Please choose a payout coin." };
  const addr = address.trim();
  if (!ADDRESS_RE[coin]?.test(addr)) {
    return { ok: false, error: `Please enter a valid ${coin} address.` };
  }
  await ensureAffiliateTables();
  const key = randomBytes(18).toString("hex");
  try {
    await sql`
      INSERT INTO affiliates (code, payout_coin, payout_address, key_hash)
      VALUES (${code}, ${coin}, ${addr}, ${hashKey(key)})`;
  } catch {
    return { ok: false, error: "That code is already taken. Please pick another." };
  }
  return { ok: true, code, key };
}

/** True if the code exists and is active. */
export async function isActiveCode(code: string): Promise<boolean> {
  try {
    await ensureAffiliateTables();
    const rows = (await sql`SELECT 1 FROM affiliates WHERE code = ${code} AND active LIMIT 1`) as any[];
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function getAffiliateByKey(key: string) {
  if (!/^[0-9a-f]{36}$/.test(key)) return null;
  await ensureAffiliateTables();
  const rows = (await sql`SELECT * FROM affiliates WHERE key_hash = ${hashKey(key)} LIMIT 1`) as any[];
  return rows[0] ?? null;
}

export type AffiliateStats = {
  orders: number;
  completed: number;
  volumeUsd: number;
  earnedUsd: number;
  paidUsd: number;
  owedUsd: number;
  rateBps: number;
};

export async function affiliateStats(code: string, rateBps?: number | null): Promise<AffiliateStats> {
  const rate = rateBps ?? RATE_BPS;
  const [o] = (await sql`
    SELECT COUNT(*)::int AS orders,
           COUNT(*) FILTER (WHERE status = 'success')::int AS completed,
           COALESCE(SUM(amount_usd) FILTER (WHERE status = 'success'), 0)::float AS volume
    FROM orders WHERE ref_code = ${code}`) as any[];
  const [p] = (await sql`
    SELECT COALESCE(SUM(amount_usd), 0)::float AS paid FROM affiliate_payouts WHERE code = ${code}`) as any[];
  const earned = (o.volume * rate) / 10000;
  return {
    orders: o.orders,
    completed: o.completed,
    volumeUsd: o.volume,
    earnedUsd: earned,
    paidUsd: p.paid,
    owedUsd: Math.max(0, earned - p.paid),
    rateBps: rate,
  };
}

export async function recentReferrals(code: string, limit = 50) {
  return (await sql`
    SELECT created_at, from_asset, to_asset, amount, amount_usd, status
    FROM orders WHERE ref_code = ${code}
    ORDER BY created_at DESC LIMIT ${limit}`) as any[];
}

export async function allAffiliates() {
  await ensureAffiliateTables();
  return (await sql`SELECT * FROM affiliates ORDER BY created_at DESC`) as any[];
}

export async function recordPayout(code: string, amountUsd: number, note: string | null) {
  await ensureAffiliateTables();
  await sql`INSERT INTO affiliate_payouts (code, amount_usd, note) VALUES (${code}, ${amountUsd}, ${note})`;
}

export async function setApproved(code: string) {
  await ensureAffiliateTables();
  await sql`UPDATE affiliates SET approved = TRUE WHERE code = ${code}`;
}

export async function isApproved(code: string): Promise<boolean> {
  await ensureAffiliateTables();
  const rows = (await sql`SELECT 1 FROM affiliates WHERE code = ${code} AND approved AND active LIMIT 1`) as any[];
  return rows.length > 0;
}

export async function setActive(code: string, active: boolean) {
  await ensureAffiliateTables();
  await sql`UPDATE affiliates SET active = ${active} WHERE code = ${code}`;
}

export const usd = (n: number) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
