import { NextRequest, NextResponse } from "next/server";
import { getConversation } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const visitorId = req.nextUrl.searchParams.get("visitorId")?.trim() || "";
  const conv = await getConversation(id);
  if (!conv) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  if (visitorId && conv.visitorId !== visitorId) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }
  return NextResponse.json({ conversation: conv });
}
