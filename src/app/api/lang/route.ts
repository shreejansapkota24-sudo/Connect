import { NextRequest, NextResponse } from "next/server";

/** Language switcher target: remembers the choice in a cookie, then returns to the same page in the other language. */
export function GET(req: NextRequest) {
  const l = req.nextUrl.searchParams.get("l") === "ne" ? "ne" : "en";
  let to = req.nextUrl.searchParams.get("to") || "/";
  if (!to.startsWith("/") || to.startsWith("//")) to = "/";
  to = to.replace(/^\/ne(?=\/|$)/, "") || "/";
  const target = l === "ne" ? (to === "/" ? "/ne" : `/ne${to}`) : to;
  const res = NextResponse.redirect(new URL(target, req.url), 303);
  res.cookies.set("locale", l, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  return res;
}
