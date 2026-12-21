import { NextRequest, NextResponse } from "next/server";
import { createConversation, getOnlineAgentCount, listVisitorConversations } from "@/lib/support-store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const visitorId = req.nextUrl.searchParams.get("visitorId")?.trim() || "";
  const [conversations, onlineAgentCount] = await Promise.all([
    visitorId ? listVisitorConversations(visitorId) : Promise.resolve([]),
    getOnlineAgentCount(),
  ]);
  return NextResponse.json({ conversations, onlineAgentCount });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      visitorId?: unknown;
      visitorName?: unknown;
      visitorEmail?: unknown;
      locale?: unknown;
      initialMessage?: unknown;
    };
    const visitorId = typeof body.visitorId === "string" ? body.visitorId.trim() : "";
    if (!visitorId || visitorId.length < 6) {
      return NextResponse.json({ error: "Missing visitor identifier." }, { status: 400 });
    }
    const conversation = await createConversation({
      visitorId,
      visitorName: typeof body.visitorName === "string" ? body.visitorName : "",
      visitorEmail: typeof body.visitorEmail === "string" ? body.visitorEmail : "",
      locale: body.locale === "ne" ? "ne" : "en",
      initialMessage: typeof body.initialMessage === "string" ? body.initialMessage : "",
    });
    return NextResponse.json(
      {
        conversation,
        queuePosition: conversation.queuePosition,
        onlineAgentCount: conversation.onlineAgentCount,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ error: "Unable to create support request." }, { status: 500 });
  }
}
