import { NextRequest, NextResponse } from "next/server";
import { can, getCurrentUser } from "@/lib/auth";
import { addMessage, setAgentPresence } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "support")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await ctx.params;
  try {
    const body = (await req.json()) as { body?: unknown };
    const text = typeof body.body === "string" ? body.body.trim() : "";
    if (!text) return NextResponse.json({ error: "Message is required." }, { status: 400 });

    await setAgentPresence(user, true);
    const message = await addMessage(id, { senderType: "AGENT", senderName: user.name, body: text });
    if (!message) return NextResponse.json({ error: "Cannot send message to this conversation." }, { status: 409 });
    return NextResponse.json({ message }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to send reply." }, { status: 500 });
  }
}
