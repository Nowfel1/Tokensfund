import { NextRequest, NextResponse } from "next/server";

// 1. swap.tokensfund.xyz: "/" shows the swap-only page and /order pages work
//    there too. Every other page is sent to the main site, so Google never
//    sees a second copy of it.
//
// 2. Affiliate links: a visit to any page with ?ref=CODE stores only that code
//    in a cookie for 30 days, so a swap made later is credited to the
//    affiliate. The first affiliate wins: an existing referral isn't
//    overwritten. Nothing else is stored, and no other page sets a cookie.
const MAIN_HOST = "tokensfund.xyz";
const SWAP_HOST = "swap." + MAIN_HOST;
const SWAP_PAGE = "/swap-only";
const OLD_REFS_END = Date.UTC(2027, 0, 28);
const CODE_RE = /^[a-z0-9][a-z0-9-]{2,19}$/;

function route(req: NextRequest, host: string): NextResponse {
  const path = req.nextUrl.pathname;
  if (host === SWAP_HOST) {
    if (path === "/") return NextResponse.rewrite(new URL(SWAP_PAGE + req.nextUrl.search, req.url));
    if (path === "/order" || path.startsWith("/order/")) return NextResponse.next();
    const to = path === SWAP_PAGE ? "/" : path;
    return NextResponse.redirect(`https://${MAIN_HOST}${to}${req.nextUrl.search}`, 307);
  }
  if (path === SWAP_PAGE && host.endsWith(MAIN_HOST)) {
    return NextResponse.redirect(`https://${MAIN_HOST}/`, 307);
  }
  return NextResponse.next();
}

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").toLowerCase().split(":")[0];
  const res = route(req, host);

  const saved = req.cookies.get("tf_ref")?.value;
  let ref = req.nextUrl.searchParams.get("ref")?.trim().toLowerCase();
  if (saved) {
    // Referrals saved before swap.tokensfund.xyz existed only work on the main
    // site. Save them once more for both. A shared one arrives twice, so a
    // single copy is an old one. They have all expired by the end date.
    const copies = (req.headers.get("cookie") ?? "").split(/;\s*/).filter((c) => c.startsWith("tf_ref=")).length;
    if (host !== MAIN_HOST || copies !== 1 || Date.now() > OLD_REFS_END) return res;
    ref = saved;
  }
  if (!ref || !CODE_RE.test(ref)) return res;

  const secure = req.nextUrl.protocol === "https:" ? "; Secure" : "";
  const cookie = `tf_ref=${ref}; Path=/; Max-Age=${60 * 60 * 24 * 30}; HttpOnly; SameSite=lax${secure}`;
  // For this address only. The .onion mirror needs this one.
  res.headers.append("set-cookie", cookie);
  // Shared by tokensfund.xyz and swap.tokensfund.xyz.
  if (host === MAIN_HOST || host.endsWith("." + MAIN_HOST)) {
    res.headers.append("set-cookie", `${cookie}; Domain=${MAIN_HOST}`);
  }
  return res;
}

export const config = {
  // Pages only: not the API, Next.js files or images.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
