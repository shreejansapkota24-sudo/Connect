import { NextRequest, NextResponse } from "next/server";
import { getConversation, setTyping } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const body = (await req.json()) as { visitorId?: unknown; isTyping?: unknown };
    const visitorId = typeof body.visitorId === "string" ? body.visitorId.trim() : "";
    const conv = await getConversation(id);
    if (!conv || conv.visitorId !== visitorId) {
      return NextResponse.json({ ok: false }, { status: 403 });
    }
    await setTyping(id, "visitor", Boolean(body.isTyping));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
