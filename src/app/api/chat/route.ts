import { NextRequest } from "next/server";
import { answerConnectFromRag, buildConnectRagSystemPrompt } from "@/lib/connect-ai";
import { getGeminiChatModel, retrieveKnowledge } from "@/lib/connect-rag";
import { getOnlineAgentCount } from "@/lib/support-store";

export const dynamic = "force-dynamic";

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

/**
 * Streams response chunks from Google Gemini API using the server-side GEMINI_API_KEY
 * passed via `x-goog-api-key` header (never exposed to browser or URL query strings).
 */
async function streamFromGemini(
  message: string,
  history: HistoryMsg[],
  systemPrompt: string,
  apiKey: string,
): Promise<ReadableStream<Uint8Array>> {
  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: String(m.text || "").slice(0, 1200) }],
    })),
    { role: "user", parts: [{ text: message }] },
  ];

  const primaryModel = getGeminiChatModel();
  const candidateModels = Array.from(new Set([primaryModel, "gemini-2.5-flash", "gemini-2.0-flash"]));

  let upstream: Response | null = null;
  let lastStatus = 0;

  for (const model of candidateModels) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.25,
              maxOutputTokens: 600,
            },
          }),
          signal: AbortSignal.timeout(20000),
        },
      );
      if (res.ok && res.body) {
        upstream = res;
        break;
      }
      lastStatus = res.status;
      // Only try fallback model on 404 (deprecated/renamed model ID)
      if (res.status !== 404) break;
    } catch {
      break;
    }
  }

  if (!upstream || !upstream.body) {
    throw new Error(`Gemini API unavailable (${lastStatus || "network"})`);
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
              // Ignore partial SSE frame
            }
          }
        }
      } finally {
        controller.close();
      }
    },
  });
}

/** Optional secondary LLM path when only ANTHROPIC_API_KEY is configured. */
async function streamFromClaude(
  message: string,
  history: HistoryMsg[],
  systemPrompt: string,
  apiKey: string,
): Promise<ReadableStream<Uint8Array>> {
  const messages = [
    ...history.slice(-8).map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      content: String(m.text || "").slice(0, 1200),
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
      max_tokens: 600,
      temperature: 0.25,
      stream: true,
      system: systemPrompt,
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
              // Ignore partial SSE frame
            }
          }
        }
      } finally {
        controller.close();
      }
    },
  });
}

function streamTextSmoothly(text: string): ReadableStream<Uint8Array> {
  const words = text.split(" ");
  const encoder = new TextEncoder();
  return new ReadableStream({
    async start(controller) {
      for (let i = 0; i < words.length; i += 3) {
        const piece = words.slice(i, i + 3).join(" ") + (i + 3 < words.length ? " " : "");
        controller.enqueue(encoder.encode(piece));
        await new Promise((r) => setTimeout(r, 18));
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
    message = typeof body.message === "string" ? body.message.trim().slice(0, 1200) : "";
    history = Array.isArray(body.history) ? body.history : [];
    locale = body.locale === "ne" ? "ne" : "en";
  } catch {
    return new Response("Could not read your message. Please try again.", { status: 400 });
  }

  if (!message) {
    return new Response("Please type a question before sending.", { status: 400 });
  }

  try {
    const [rag, onlineAgentCount] = await Promise.all([
      retrieveKnowledge(message, 6),
      getOnlineAgentCount(),
    ]);

    const liveContext = { onlineAgentCount, storageMode: rag.storageMode };
    const systemPrompt = buildConnectRagSystemPrompt(rag.chunks, locale, liveContext);
    const sources = Array.from(new Set(rag.chunks.map((c) => c.docId))).join(",");

    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    const claudeKey = process.env.ANTHROPIC_API_KEY?.trim();

    let stream: ReadableStream<Uint8Array>;
    let provider = "local-rag";

    if (geminiKey) {
      try {
        stream = await streamFromGemini(message, history, systemPrompt, geminiKey);
        provider = "gemini-rag";
      } catch {
        stream = streamTextSmoothly(answerConnectFromRag(message, rag.chunks, locale, liveContext));
        provider = "local-rag-fallback";
      }
    } else if (claudeKey) {
      try {
        stream = await streamFromClaude(message, history, systemPrompt, claudeKey);
        provider = "claude-rag";
      } catch {
        stream = streamTextSmoothly(answerConnectFromRag(message, rag.chunks, locale, liveContext));
        provider = "local-rag-fallback";
      }
    } else {
      stream = streamTextSmoothly(answerConnectFromRag(message, rag.chunks, locale, liveContext));
    }

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Connect-AI-Provider": provider,
        "X-Connect-AI-Sources": sources,
        "X-Connect-AI-Vectors": rag.usedVectors ? "true" : "false",
      },
    });
  } catch {
    return new Response("Connect AI is temporarily unavailable. Please try again or use Talk with Human Agent.", { status: 500 });
  }
}
