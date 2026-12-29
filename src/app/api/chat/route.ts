import { NextRequest } from "next/server";
import { answerConnectFromRag, buildConnectRagSystemPrompt } from "@/lib/connect-ai";
import { getGeminiChatModel, retrieveKnowledge } from "@/lib/connect-rag";
import { cleanGeminiApiKey, getCandidateChatModels } from "@/lib/gemini-models";
import { getOnlineAgentCount } from "@/lib/support-store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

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
 * Gemini requires `contents` to:
 *  - Start with role "user" (never "model" / synthetic welcome greeting)
 *  - Strictly alternate "user" and "model"
 */
function buildGeminiContents(history: HistoryMsg[], message: string) {
  const turns: { role: "user" | "model"; text: string }[] = [];

  for (const m of history.slice(-10)) {
    const text = String(m.text || "").trim().slice(0, 1200);
    if (!text) continue;
    const role: "user" | "model" = m.role === "user" ? "user" : "model";
    if (turns.length === 0 && role === "model") continue; // drop leading assistant welcome message
    const last = turns[turns.length - 1];
    if (last && last.role === role) {
      last.text = `${last.text}\n${text}`;
    } else {
      turns.push({ role, text });
    }
  }

  const last = turns[turns.length - 1];
  if (last && last.role === "user") {
    last.text = `${last.text}\n${message}`;
  } else {
    turns.push({ role: "user", text: message });
  }

  return turns.map((t) => ({ role: t.role, parts: [{ text: t.text }] }));
}

/**
 * Streams response chunks from Google Gemini API using server-side GEMINI_API_KEY
 * passed via `x-goog-api-key` header (never exposed to browser or URL query strings).
 */
async function streamFromGemini(
  message: string,
  history: HistoryMsg[],
  systemPrompt: string,
  apiKey: string,
): Promise<{ stream: ReadableStream<Uint8Array>; model: string }> {
  const contents = buildGeminiContents(history, message);
  const primaryModel = getGeminiChatModel();
  const initialModels = Array.from(
    new Set([primaryModel, "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-flash-latest"]),
  );

  const MAX_ATTEMPTS = 6;
  const tried = new Set<string>();
  const attempts: string[] = [];
  let upstream: Response | null = null;
  let usedModel = primaryModel;
  let authFailed = false;

  const tryModels = async (models: string[]) => {
    for (const model of models) {
      if (!model || tried.has(model) || tried.size >= MAX_ATTEMPTS) continue;
      tried.add(model);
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
                maxOutputTokens: 1024,
              },
            }),
            signal: AbortSignal.timeout(22000),
          },
        );
        if (res.ok && res.body) {
          upstream = res;
          usedModel = model;
          return;
        }
        // Capture sanitized error code only (never exposes API key)
        let errCode = "";
        try {
          const errJson = (await res.json()) as { error?: { status?: string } };
          errCode = errJson.error?.status || "";
        } catch {
          // Ignore parse failure
        }
        attempts.push(`${model}:${res.status}${errCode ? `:${errCode}` : ""}`);
        if (res.status === 401 || res.status === 403) {
          authFailed = true;
          return;
        }
        if (res.status !== 404 && res.status !== 429) {
          return;
        }
      } catch (err) {
        attempts.push(`${model}:${(err as Error)?.name || "fetch_error"}`);
      }
    }
  };

  await tryModels(initialModels);

  // If hardcoded aliases returned 404/429, auto-discover live models enabled on this API key
  if (!upstream && !authFailed && tried.size < MAX_ATTEMPTS) {
    const discovered = await getCandidateChatModels(apiKey, primaryModel);
    await tryModels(discovered);
  }

  if (!upstream) {
    throw new Error(attempts.join("|") || "network");
  }
  const activeResponse = upstream as Response;
  if (!activeResponse.body) {
    throw new Error(attempts.join("|") || "empty_body");
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = activeResponse.body.getReader();

  const stream = new ReadableStream<Uint8Array>({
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
                candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
              };
              const parts = evt.candidates?.[0]?.content?.parts || [];
              for (const part of parts) {
                // Skip internal Gemini 2.5 thinking traces so only user-facing answer streams
                if (part && !part.thought && typeof part.text === "string" && part.text.length > 0) {
                  controller.enqueue(encoder.encode(part.text));
                }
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

  return { stream, model: usedModel };
}

/** Optional secondary LLM path when only ANTHROPIC_API_KEY is configured. */
async function streamFromClaude(
  message: string,
  history: HistoryMsg[],
  systemPrompt: string,
  apiKey: string,
): Promise<ReadableStream<Uint8Array>> {
  const messages = [
    ...history
      .slice(-8)
      .filter((m) => String(m.text || "").trim().length > 0)
      .map((m) => ({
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
      max_tokens: 800,
      temperature: 0.25,
      stream: true,
      system: systemPrompt,
      messages,
    }),
    signal: AbortSignal.timeout(22000),
  });

  if (!upstream.ok || !upstream.body) {
    throw new Error(`claude:${upstream.status}`);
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
        await new Promise((r) => setTimeout(r, 16));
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

    const geminiKey = cleanGeminiApiKey(process.env.GEMINI_API_KEY);
    const claudeKey = cleanGeminiApiKey(process.env.ANTHROPIC_API_KEY);

    let stream: ReadableStream<Uint8Array>;
    let provider = "local-rag";
    let detail = "no_key";

    if (geminiKey) {
      try {
        const result = await streamFromGemini(message, history, systemPrompt, geminiKey);
        stream = result.stream;
        provider = "gemini-rag";
        detail = `model=${result.model}`;
      } catch (err) {
        stream = streamTextSmoothly(answerConnectFromRag(message, rag.chunks, locale, liveContext));
        provider = "local-rag-fallback";
        detail = (err as Error)?.message?.slice(0, 240) || "gemini_error";
      }
    } else if (claudeKey) {
      try {
        stream = await streamFromClaude(message, history, systemPrompt, claudeKey);
        provider = "claude-rag";
        detail = `model=${process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest"}`;
      } catch (err) {
        stream = streamTextSmoothly(answerConnectFromRag(message, rag.chunks, locale, liveContext));
        provider = "local-rag-fallback";
        detail = (err as Error)?.message?.slice(0, 120) || "claude_error";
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
        "X-Connect-AI-Detail": detail,
        "X-Connect-AI-Sources": sources,
        "X-Connect-AI-Vectors": rag.usedVectors ? "true" : "false",
      },
    });
  } catch {
    return new Response("Connect AI is temporarily unavailable. Please try again or use Talk with Human Agent.", { status: 500 });
  }
}
