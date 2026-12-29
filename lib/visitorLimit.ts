import { createHash } from "node:crypto";
import { sql } from "@/lib/db";

// Limits how often one visitor can create something, so a script can't fill
// the site with fake orders or affiliate codes.
//
// Visitors are stored only as a salted hash, never as a raw IP address, and
// rows are deleted after two days. Visitors to the .onion site all arrive
// through our own server, so they share one limit: keep it generous.
//
// Settings (Vercel env vars, optional):
//   ORDERS_PER_HOUR          default 30  orders per visitor per hour
//   AFFILIATES_PER_DAY       default 3   new codes per visitor per day
//   AFFILIATES_PER_DAY_ALL   default 20  new codes per day, all visitors

const ORDERS_PER_HOUR = Number(process.env.ORDERS_PER_HOUR ?? "30");
const AFFILIATES_PER_DAY = Number(process.env.AFFILIATES_PER_DAY ?? "3");
const AFFILIATES_PER_DAY_ALL = Number(process.env.AFFILIATES_PER_DAY_ALL ?? "20");
const SALT = process.env.MEMOLESS_ADMIN_KEY ?? "tokensfund";

export function clientIp(headers: Headers): string {
  return (headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || headers.get("x-real-ip") || "unknown";
}

async function count(kind: string, visitor: string): Promise<{ hour: number; day: number; all: number }> {
  await sql`
    CREATE TABLE IF NOT EXISTS visitor_limits (
      id SERIAL PRIMARY KEY,
      kind TEXT NOT NULL,
      visitor TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )`;
  await sql`DELETE FROM visitor_limits WHERE created_at < NOW() - INTERVAL '2 days'`;
  // Counted after inserting, so requests sent at the same moment can't slip past.
  await sql`INSERT INTO visitor_limits (kind, visitor) VALUES (${kind}, ${visitor})`;
  const [r] = (await sql`
    SELECT COUNT(*) FILTER (WHERE visitor = ${visitor} AND created_at > NOW() - INTERVAL '1 hour')::int AS hour,
           COUNT(*) FILTER (WHERE visitor = ${visitor} AND created_at > NOW() - INTERVAL '1 day')::int AS day,
           COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '1 day')::int AS all
    FROM visitor_limits WHERE kind = ${kind}`) as any[];
  return r;
}

const visitorHash = (ip: string) => createHash("sha256").update(`${SALT}:limit:${ip}`).digest("hex").slice(0, 32);

/** True if this visitor may open another order. A database problem never blocks a swap. */
export async function mayCreateOrder(headers: Headers): Promise<boolean> {
  try {
    return (await count("order", visitorHash(clientIp(headers)))).hour <= ORDERS_PER_HOUR;
  } catch (e: any) {
    console.warn("order limit check failed:", e?.message ?? e);
    return true;
  }
}

/** True if this visitor may create another affiliate code. */
export async function mayCreateAffiliate(headers: Headers): Promise<boolean> {
  try {
    const c = await count("affiliate", visitorHash(clientIp(headers)));
    return c.day <= AFFILIATES_PER_DAY && c.all <= AFFILIATES_PER_DAY_ALL;
  } catch (e: any) {
    console.warn("affiliate limit check failed:", e?.message ?? e);
    return false;
  }
}
