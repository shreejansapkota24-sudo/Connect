import { NextRequest, NextResponse } from "next/server";
import { hasDb, prisma } from "@/lib/db";

/**
 * Backend hook for the "Talk with agent" live human support panel.
 *
 * When a database is connected, incoming messages are saved to the Lead inbox
 * so the Connect team can follow up directly from /admin/leads.
 * Ready to be swapped for a real-time service (WebSocket, Crisp, Intercom, Zendesk)
 * by wiring the adapter below without changing the frontend component.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: unknown;
      sessionId?: unknown;
      email?: unknown;
      name?: unknown;
      locale?: unknown;
    };

    const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.slice(0, 64) : `web-${Date.now()}`;
    const email = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "Website visitor";
    const isNe = body.locale === "ne";

    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    if (hasDb) {
      await prisma.lead
        .create({
          data: {
            type: "CONTACT",
            name,
            email: email || `${sessionId}@pending.connect`,
            message,
            data: JSON.stringify({ channel: "talk-with-agent", sessionId, subject: `Live Agent Chat (${sessionId})` }),
          },
        })
        .catch(() => {
          // Do not break user chat UX if DB write is unavailable
        });
    }

    const reply = isNe
      ? "तपाईंको सन्देशका लागि धन्यवाद। हाम्रो एजेन्टले छिट्टै जवाफ दिनेछन्। तपाईं हामीलाई इमेल वा सम्पर्क पृष्ठबाट पनि लेख्न सक्नुहुन्छ।"
      : "Thanks for reaching out. Our agent will reply shortly. You can also email us or leave your email address here so we can follow up.";

    return NextResponse.json({
      ok: true,
      sessionId,
      reply,
      queued: true,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not send your message right now. Please try again or email us directly." },
      { status: 500 },
    );
  }
}
