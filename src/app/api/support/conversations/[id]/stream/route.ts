import { NextRequest } from "next/server";
import { getConversation } from "@/lib/support-store";

export const dynamic = "force-dynamic";

/** Real-time Server-Sent Events stream pushing updates whenever queue, agent, messages, or typing change. */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const visitorId = req.nextUrl.searchParams.get("visitorId")?.trim() || "";

  const initial = await getConversation(id);
  if (!initial) {
    return new Response("Not found", { status: 404 });
  }
  if (visitorId && initial.visitorId !== visitorId) {
    return new Response("Forbidden", { status: 403 });
  }

  const encoder = new TextEncoder();
  let lastSnapshot = "";
  let closed = false;

  const stream = new ReadableStream({
    start(controller) {
      const sendEvent = (event: string, data: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        } catch {
          closed = true;
        }
      };

      const pushState = async () => {
        if (closed || req.signal.aborted) return;
        try {
          const current = await getConversation(id);
          if (!current) return;
          const sig = JSON.stringify({
            s: current.status,
            q: current.queuePosition,
            o: current.onlineAgentCount,
            a: current.assignedAgent?.id,
            ao: current.assignedAgent?.isOnline,
            at: current.agentTyping,
            m: current.messages.length,
            u: current.updatedAt,
            r: current.rating,
          });
          if (sig !== lastSnapshot) {
            lastSnapshot = sig;
            sendEvent("state", current);
          }
        } catch {
          // Keep stream alive; client reconnects automatically if needed
        }
      };

      void pushState();
      const pollTimer = setInterval(() => void pushState(), 1200);
      const pingTimer = setInterval(() => {
        if (closed || req.signal.aborted) return;
        try {
          controller.enqueue(encoder.encode(`: keepalive\n\n`));
        } catch {
          closed = true;
        }
      }, 15000);

      const cleanup = () => {
        closed = true;
        clearInterval(pollTimer);
        clearInterval(pingTimer);
        try {
          controller.close();
        } catch {
          // Already closed
        }
      };

      req.signal.addEventListener("abort", cleanup);
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
