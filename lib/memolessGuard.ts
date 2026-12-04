import { createHash } from "node:crypto";
import { sql } from "./db";

// Limits on memoless registrations. Each one spends RUNE from the
// registration wallet, so without limits anyone could drain it by clicking
// Swap (or calling /api/swap) over and over. When a limit is hit, the swap
// still works — it just shows the normal memo / router instructions.
//
// Tune with env vars (all optional):
//   MEMOLESS_PER_IP_HOUR   default 3   registrations per visitor per hour
//   MEMOLESS_PER_DAY       default 40  registrations per day, all visitors
//   MEMOLESS_PER_DEST_DAY  default 3   per destination address per day
//   MEMOLESS_MIN_USD       default 10  smallest swap that gets memoless

const PER_IP_HOUR = Number(process.env.MEMOLESS_PER_IP_HOUR ?? "3");
const PER_DAY = Number(process.env.MEMOLESS_PER_DAY ?? "40");
const PER_DEST_DAY = Number(process.env.MEMOLESS_PER_DEST_DAY ?? "3");
export const MEMOLESS_MIN_USD = Number(process.env.MEMOLESS_MIN_USD ?? "10");

// Visitors are stored only as a salted hash, never as a raw IP, and rows are
// deleted after two days.
const SALT = process.env.MEMOLESS_ADMIN_KEY ?? "tokensfund";
function hash(v: string) {
  return createHash("sha256").update(`${SALT}:${v}`).digest("hex").slice(0, 32);
}

async function ensureTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS memoless_registrations (
      id SERIAL PRIMARY KEY,
      visitor TEXT NOT NULL,
      destination TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
}

/** Returns null if a registration is allowed, or the reason it isn't. */
export async function memolessBlockedReason(ip: string, destination: string): Promise<string | null> {
  try {
    await ensureTable();
    await sql`DELETE FROM memoless_registrations WHERE created_at < NOW() - INTERVAL '2 days'`;
    const v = hash(ip || "unknown");
    const d = hash((destination || "").toLowerCase());
    const [row] = await sql`
      SELECT
        COUNT(*) FILTER (WHERE visitor = ${v} AND created_at > NOW() - INTERVAL '1 hour')::int AS ip_hour,
        COUNT(*) FILTER (WHERE destination = ${d} AND created_at > NOW() - INTERVAL '1 day')::int AS dest_day,
        COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '1 day')::int AS day
      FROM memoless_registrations
    `;
    if (row.ip_hour >= PER_IP_HOUR) return "per-visitor hourly limit";
    if (row.dest_day >= PER_DEST_DAY) return "per-address daily limit";
    if (row.day >= PER_DAY) return "daily limit";
    return null;
  } catch (e: any) {
    // If the limit can't be checked, don't spend RUNE.
    return `limit check failed: ${e?.message ?? e}`;
  }
}

export async function recordMemolessRegistration(ip: string, destination: string): Promise<void> {
  try {
    await ensureTable();
    await sql`INSERT INTO memoless_registrations (visitor, destination)
              VALUES (${hash(ip || "unknown")}, ${hash((destination || "").toLowerCase())})`;
  } catch (e) {
    console.error("memoless: could not record registration", e);
  }
}
