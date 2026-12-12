import { NextRequest } from "next/server";
import { routeDownload } from "@/lib/route-download";

export const dynamic = "force-dynamic";

/** Smart link: /get → Android users to Play Store, iOS users to App Store, everyone else to /download. (/get/guide for the Guide app) */
export function GET(req: NextRequest) {
  return routeDownload(req, "user", "auto", "smartlink");
}
