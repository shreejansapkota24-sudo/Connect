import { NextRequest, NextResponse } from "next/server";
import { addMessage, getConversation } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const body = (await req.json()) as { visitorId?: unknown; body?: unknown; senderName?: unknown };
    const visitorId = typeof body.visitorId === "string" ? body.visitorId.trim() : "";
    const text = typeof body.body === "string" ? body.body.trim() : "";

    if (!visitorId || !text) {
      return NextResponse.json({ error: "Message text is required." }, { status: 400 });
    }

    const conv = await getConversation(id);
    if (!conv) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    if (conv.visitorId !== visitorId) return NextResponse.json({ error: "Forbidden." }, { status: 403 });
    if (conv.status === "ENDED") {
      return NextResponse.json({ error: "This conversation has ended." }, { status: 409 });
    }

    const senderName =
      (typeof body.senderName === "string" && body.senderName.trim()) || conv.visitorName || "Visitor";
    const message = await addMessage(id, { senderType: "VISITOR", senderName, body: text });
    return NextResponse.json({ message }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not send message." }, { status: 500 });
  }
}
