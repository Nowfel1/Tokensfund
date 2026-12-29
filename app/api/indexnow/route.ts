import { NextRequest, NextResponse } from "next/server";
import { SITE, siteUrls } from "@/lib/siteUrls";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Tells Bing (and the other IndexNow search engines) about pages added or
// changed in the last few days. Vercel runs this once a day: see vercel.json.
// Google doesn't use IndexNow; it reads the sitemap.
//
// The key is not a secret. It must be publicly readable at /<key>.txt.
const KEY = "7894d74e36904a8abdf52e5463ab3235";
const ENDPOINT = process.env.INDEXNOW_ENDPOINT || "https://api.indexnow.org/indexnow";
const DAYS = 2;

let lastSent = 0; // someone opening this address repeatedly mustn't spam Bing

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET; // optional, sent by Vercel when set
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const since = new Date(Date.now() - DAYS * 86400_000).toISOString().slice(0, 10);
  const urlList = siteUrls().filter((u) => u.lastmod >= since).map((u) => u.loc);
  if (!urlList.length) return NextResponse.json({ sent: 0, note: "No pages changed recently." });
  if (Date.now() - lastSent < 6 * 3600_000) return NextResponse.json({ sent: 0, note: "Already sent recently." });
  lastSent = Date.now();
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      cache: "no-store",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
      signal: AbortSignal.timeout(10_000),
    });
    console.log(`indexnow: HTTP ${res.status} for ${urlList.length} page(s)`);
    if (!res.ok) lastSent = 0;
    return NextResponse.json({ sent: res.ok ? urlList.length : 0, status: res.status, urls: urlList }, { status: res.ok ? 200 : 502 });
  } catch (e: any) {
    lastSent = 0;
    console.warn("indexnow failed:", e?.message ?? e);
    return NextResponse.json({ sent: 0, error: "IndexNow could not be reached." }, { status: 502 });
  }
}
