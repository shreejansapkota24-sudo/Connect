import { NextRequest } from "next/server";
import { routeDownload } from "@/lib/route-download";

export const dynamic = "force-dynamic";

export function GET(req: NextRequest) {
  return routeDownload(req, "user", "android", "smartlink");
}
