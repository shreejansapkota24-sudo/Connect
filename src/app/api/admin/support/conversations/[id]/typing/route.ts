import { NextRequest, NextResponse } from "next/server";
import { can, getCurrentUser } from "@/lib/auth";
import { setTyping } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "support")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    const body = (await req.json()) as { isTyping?: unknown };
    await setTyping(id, "agent", Boolean(body.isTyping));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
