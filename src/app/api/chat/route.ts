import { NextRequest } from "next/server";
import { answerConnectQuery, buildConnectSystemPrompt } from "@/lib/connect-ai";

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

type HistoryMsg = { role: string; text: string };

/** Streams text chunks from Anthropic Claude API if ANTHROPIC_API_KEY is configured. */
async function streamFromClaude(message: string, history: HistoryMsg[], locale: "en" | "ne", apiKey: string): Promise<ReadableStream<Uint8Array>> {
  const messages = [
    ...history.slice(-8).map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: String(m.text || "").slice(0, 1000),
    })),
    { role: "user", content: message },
  ];

  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest",
      max_tokens: 450,
      temperature: 0.3,
      stream: true,
      system: buildConnectSystemPrompt(locale),
      messages,
    }),
    signal: AbortSignal.timeout(20000),
  });

  if (!upstream.ok || !upstream.body) {
    throw new Error(`Claude API error ${upstream.status}`);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();

  return new ReadableStream({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr || jsonStr === "[DONE]") continue;
            try {
              const evt = JSON.parse(jsonStr) as { type?: string; delta?: { type?: string; text?: string } };
              if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta" && evt.delta.text) {
                controller.enqueue(encoder.encode(evt.delta.text));
              }
            } catch {
              // Ignore malformed partial frame
            }
          }
        }
      } finally {
        controller.close();
      }
    },
  });
}

/** Streams text chunks from Google Gemini API if GEMINI_API_KEY is configured. */
async function streamFromGemini(message: string, history: HistoryMsg[], locale: "en" | "ne", apiKey: string): Promise<ReadableStream<Uint8Array>> {
  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: String(m.text || "").slice(0, 1000) }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildConnectSystemPrompt(locale) }] },
        contents,
        generationConfig: { temperature: 0.3, maxOutputTokens: 450 },
      }),
      signal: AbortSignal.timeout(20000),
    },
  );

  if (!upstream.ok || !upstream.body) {
    throw new Error(`Gemini API error ${upstream.status}`);
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = upstream.body.getReader();

  return new ReadableStream({
    async start(controller) {
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.startsWith("data:")) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr || jsonStr === "[DONE]") continue;
            try {
              const evt = JSON.parse(jsonStr) as {
                candidates?: { content?: { parts?: { text?: string }[] } }[];
              };
              const chunk = evt.candidates?.[0]?.content?.parts?.[0]?.text;
              if (chunk) controller.enqueue(encoder.encode(chunk));
            } catch {
              // Ignore partial SSE JSON
            }
          }
        }
      } finally {
        controller.close();
      }
    },
  });
}

/** Streams a grounded local answer smoothly in small word chunks when no external LLM key is configured. */
function streamFromLocalKnowledge(message: string, locale: "en" | "ne"): ReadableStream<Uint8Array> {
  const reply = answerConnectQuery(message, locale);
  const words = reply.answer.split(" ");
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      for (let i = 0; i < words.length; i += 3) {
        const piece = words.slice(i, i + 3).join(" ") + (i + 3 < words.length ? " " : "");
        controller.enqueue(encoder.encode(piece));
        await new Promise((r) => setTimeout(r, 22));
      }
      controller.close();
    },
  });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return new Response("Too many messages right now. Please wait a moment and try again.", { status: 429 });
  }

  let message = "";
  let history: HistoryMsg[] = [];
  let locale: "en" | "ne" = "en";
  try {
    const body = (await req.json()) as { message?: unknown; history?: HistoryMsg[]; locale?: unknown };
    message = typeof body.message === "string" ? body.message.trim().slice(0, 1000) : "";
    history = Array.isArray(body.history) ? body.history : [];
    locale = body.locale === "ne" ? "ne" : "en";
  } catch {
    return new Response("Could not read your message. Please try again.", { status: 400 });
  }

  if (!message) {
    return new Response("Please type a question before sending.", { status: 400 });
  }

  const claudeKey = process.env.ANTHROPIC_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  try {
    let stream: ReadableStream<Uint8Array>;
    let provider = "local";

    if (claudeKey) {
      try {
        stream = await streamFromClaude(message, history, locale, claudeKey);
        provider = "claude";
      } catch {
        stream = streamFromLocalKnowledge(message, locale);
        provider = "local-fallback";
      }
    } else if (geminiKey) {
      try {
        stream = await streamFromGemini(message, history, locale, geminiKey);
        provider = "gemini";
      } catch {
        stream = streamFromLocalKnowledge(message, locale);
        provider = "local-fallback";
      }
    } else {
      stream = streamFromLocalKnowledge(message, locale);
    }

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Connect-AI-Provider": provider,
      },
    });
  } catch {
    return new Response("Our assistant is temporarily unavailable. Please try again or click Talk with agent.", { status: 500 });
  }
}
