import { NextRequest, NextResponse } from "next/server";

// Affiliate links: a visit to any page with ?ref=CODE stores only that code in
// a cookie for 30 days, so a swap made later is credited to the affiliate.
// The first affiliate wins: an existing referral isn't overwritten.
// Nothing else is stored, and no other page sets a cookie.
const CODE_RE = /^[a-z0-9][a-z0-9-]{2,19}$/;

export function middleware(req: NextRequest) {
  const ref = req.nextUrl.searchParams.get("ref")?.trim().toLowerCase();
  if (!ref || !CODE_RE.test(ref) || req.cookies.get("tf_ref")) return NextResponse.next();
  const res = NextResponse.next();
  res.cookies.set("tf_ref", ref, {
    maxAge: 60 * 60 * 24 * 30,
    httpOnly: true,
    sameSite: "lax",
    secure: req.nextUrl.protocol === "https:",
    path: "/",
  });
  return res;
}

export const config = {
  // Pages only: not the API, Next.js files or images.
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
