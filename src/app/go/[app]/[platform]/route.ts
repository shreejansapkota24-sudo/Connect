import { NextRequest } from "next/server";
import { routeDownload } from "@/lib/route-download";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, { params }: { params: Promise<{ app: string; platform: string }> }) {
  const { app, platform } = await params;
  const src = (req.nextUrl.searchParams.get("src") || "direct").replace(/[^\w-]/g, "").slice(0, 40);
  return routeDownload(req, app, platform, src);
}
