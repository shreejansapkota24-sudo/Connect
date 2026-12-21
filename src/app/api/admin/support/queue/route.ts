import { NextResponse } from "next/server";
import { can, getCurrentUser } from "@/lib/auth";
import { listAdminQueue } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "support")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const conversations = await listAdminQueue();
  return NextResponse.json({ conversations });
}
