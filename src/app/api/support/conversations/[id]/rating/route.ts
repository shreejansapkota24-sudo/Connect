import { NextRequest, NextResponse } from "next/server";
import { rateConversation } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    const body = (await req.json()) as { visitorId?: unknown; rating?: unknown; feedback?: unknown };
    const visitorId = typeof body.visitorId === "string" ? body.visitorId.trim() : "";
    const rating = Number(body.rating);
    const feedback = typeof body.feedback === "string" ? body.feedback : "";

    if (!visitorId || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Please select a rating between 1 and 5." }, { status: 400 });
    }
    const updated = await rateConversation(id, visitorId, rating, feedback);
    if (!updated) return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    return NextResponse.json({ conversation: updated });
  } catch {
    return NextResponse.json({ error: "Could not save feedback." }, { status: 500 });
  }
}
