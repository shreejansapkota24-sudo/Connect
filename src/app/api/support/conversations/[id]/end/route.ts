import { NextRequest, NextResponse } from "next/server";
import { endConversation, getConversation } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const body = (await req.json()) as { visitorId?: unknown };
    const visitorId = typeof body.visitorId === "string" ? body.visitorId.trim() : "";
    const conv = await getConversation(id);
    if (!conv) return NextResponse.json({ error: "Not found." }, { status: 404 });
    if (conv.visitorId !== visitorId) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    const updated = await endConversation(id, "visitor", conv.visitorName || "Visitor");
    return NextResponse.json({ conversation: updated });
  } catch {
    return NextResponse.json({ error: "Could not end conversation." }, { status: 500 });
  }
}
