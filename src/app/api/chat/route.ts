import { NextRequest, NextResponse } from "next/server";
import { answerConnectQuery, buildConnectSystemPrompt, type ChatReply } from "@/lib/connect-ai";

const BUCKET = new Map<string, { count: number; reset: number }>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = BUCKET.get(ip);
  if (!entry || entry.reset < now) {
    BUCKET.set(ip, { count: 1, reset: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 30;
}

/** Optional live Gemini upgrade when GEMINI_API_KEY is configured in environment variables. */
async function tryExternalLlm(
  message: string,
  history: { role: string; text: string }[],
  fallback: ChatReply,
): Promise<ChatReply | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) return null;

  try {
    const contents = [
      ...history.slice(-6).map((m) => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: String(m.text || "").slice(0, 600) }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: buildConnectSystemPrompt() }] },
          contents,
          generationConfig: { temperature: 0.3, maxOutputTokens: 360 },
        }),
        signal: AbortSignal.timeout(8000),
      },
    );

    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) return null;
    return {
      answer: text,
      links: fallback.links,
      followUps: fallback.followUps,
      escalate: fallback.escalate,
    };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { answer: "Too many messages right now. Please wait a moment and try again.", links: [], followUps: [] },
      { status: 429 },
    );
  }

  try {
    const body = (await req.json()) as { message?: unknown; history?: { role: string; text: string }[] };
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 800) : "";
    const history = Array.isArray(body.history) ? body.history : [];

    const grounded = answerConnectQuery(message);
    const enhanced = message ? await tryExternalLlm(message, history, grounded) : null;

    return NextResponse.json(enhanced || grounded);
  } catch {
    return NextResponse.json(
      {
        answer: "I couldn't process that message right now. Please try again or use the Contact Team tab.",
        links: [{ label: "Contact page", href: "/contact" }],
        followUps: ["How does Connect work?"],
        escalate: true,
      },
      { status: 400 },
    );
  }
}
