import { NextRequest, NextResponse } from "next/server";

/**
 * 1. Locale routing:  /download → English (rewritten to /en/download), /ne/download → Nepali.
 *    Visitors who chose Nepali earlier (cookie) are sent to /ne/... when they open an unprefixed URL.
 * 2. CMS-managed 301/302 redirects (Admin → Redirects), cached for 60 seconds.
 * Admin, API, file, download and short-link routes are excluded by the matcher below.
 */

type Rule = { to: string; permanent: boolean };
let rules: { at: number; map: Record<string, Rule> } = { at: 0, map: {} };

async function getRules(origin: string): Promise<Record<string, Rule>> {
  if (Date.now() - rules.at < 60_000) return rules.map;
  rules = { at: Date.now(), map: rules.map }; // avoid stampede; keep stale map on failure
  try {
    const res = await fetch(`${origin}/api/internal/redirects`, { signal: AbortSignal.timeout(1500) });
    if (res.ok) rules = { at: Date.now(), map: await res.json() };
  } catch {}
  return rules.map;
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const url = req.nextUrl.clone();

  // /en/... is the same as /... → keep one canonical URL for SEO
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 301);
  }

  // CMS redirects (matched on the path without the locale prefix and without trailing slash)
  const bare = (pathname.replace(/^\/ne(?=\/|$)/, "") || "/").replace(/\/+$/, "") || "/";
  const map = await getRules(req.nextUrl.origin);
  const hit = map[pathname] ?? map[bare];
  if (hit) {
    const target = hit.to.startsWith("http") ? new URL(hit.to) : new URL(hit.to + (hit.to.includes("?") ? "" : search), req.url);
    return NextResponse.redirect(target, hit.permanent ? 301 : 302);
  }

  const isNe = pathname === "/ne" || pathname.startsWith("/ne/");
  const cookieLocale = req.cookies.get("locale")?.value;

  if (!isNe && cookieLocale === "ne") {
    url.pathname = pathname === "/" ? "/ne" : `/ne${pathname}`;
    return NextResponse.redirect(url, 307);
  }

  if (isNe) {
    const res = NextResponse.next();
    if (cookieLocale !== "ne") res.cookies.set("locale", "ne", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return res;
  }

  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/((?!(?:api|admin|files|dl|go|get|android|ios|_next|images|badges|video|screenshots|downloads|documents|opengraph-image|manifest\\.webmanifest)(?:/|$)|.*\\..*).*)"],
};
