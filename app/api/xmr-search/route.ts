export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// The Monero explorer's search box. It is a plain form sent by POST, so it
// works without JavaScript, and so that something pasted by mistake (a seed
// phrase, a wallet address) never ends up in a web address or a log.
// Redirects are relative, to keep .onion visitors on the .onion site.
const go = (to: string) => new Response(null, { status: 303, headers: { Location: to } });
const HOME = "/monero/explorer";

export async function POST(req: Request) {
  let q = "";
  try {
    q = String((await req.formData()).get("q") ?? "").trim();
  } catch {
    // empty search
  }
  const compact = q.replace(/[\s,]/g, "");
  if (/^\d{1,9}$/.test(compact)) return go(`${HOME}/block/${Number(compact)}`);
  const hash = compact.replace(/^0x/i, "").toLowerCase();
  if (/^[0-9a-f]{64}$/.test(hash)) return go(`${HOME}/tx/${hash}`);
  if (q.split(/\s+/).filter((w) => /^[^\d\s]+$/.test(w)).length >= 8) return go(`${HOME}?e=seed`);
  if (/^[48][1-9A-HJ-NP-Za-km-z]{94}([1-9A-HJ-NP-Za-km-z]{11})?$/.test(compact)) return go(`${HOME}?e=address`);
  return go(`${HOME}?e=${q ? "bad" : "empty"}`);
}

export async function GET() {
  return go(HOME);
}
