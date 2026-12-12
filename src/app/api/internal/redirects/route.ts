import { NextResponse } from "next/server";
import { hasDb, prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Public list of active redirect rules, consumed (and cached) by the middleware. */
export async function GET() {
  if (!hasDb) return NextResponse.json({}, { headers: { "cache-control": "public, max-age=60" } });
  try {
    const rows = await prisma.redirect.findMany({ where: { active: true } });
    const map: Record<string, { to: string; permanent: boolean }> = {};
    for (const r of rows) map[r.fromPath] = { to: r.toPath, permanent: r.permanent };
    return NextResponse.json(map, { headers: { "cache-control": "public, max-age=30" } });
  } catch {
    return NextResponse.json({});
  }
}
