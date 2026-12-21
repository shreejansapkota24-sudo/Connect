import { NextRequest, NextResponse } from "next/server";
import { can, getCurrentUser } from "@/lib/auth";
import { getAgentStatus, setAgentPresence } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "support")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const agent = await getAgentStatus(user);
  return NextResponse.json({ agent });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "support")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { isOnline?: unknown; avatarUrl?: unknown };
    const agent = await setAgentPresence(
      user,
      Boolean(body.isOnline),
      typeof body.avatarUrl === "string" ? body.avatarUrl : undefined,
    );
    return NextResponse.json({ agent });
  } catch {
    return NextResponse.json({ error: "Failed to update status" }, { status: 500 });
  }
}
