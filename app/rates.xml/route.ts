import { getRates, ratesXml } from "@/lib/ratesFeed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Rates for exchanger monitoring sites (see lib/ratesFeed.ts).
// Vercel's network keeps each copy for 4 minutes and gets a new one in the
// background, so however often a site reads this, the routes are asked only
// once per 4 minutes and no rate is ever older than about 10 minutes.
export async function GET() {
  const rates = await getRates().catch(() => []);
  const headers = { "Content-Type": "application/xml; charset=utf-8", "X-Robots-Tag": "noindex" };
  if (!rates.length) {
    return new Response(ratesXml([]), { status: 503, headers: { ...headers, "Cache-Control": "public, s-maxage=30" } });
  }
  return new Response(ratesXml(rates), {
    headers: { ...headers, "Cache-Control": "public, max-age=0, s-maxage=240, stale-while-revalidate=360" },
  });
}
