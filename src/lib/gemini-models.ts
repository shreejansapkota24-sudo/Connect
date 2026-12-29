/**
 * Shared Google Gemini API key sanitizer & cached model auto-discovery helper.
 *
 * Uses `GET https://generativelanguage.googleapis.com/v1beta/models` with the
 * `x-goog-api-key` header (never in URL query strings) and caches results in
 * memory for 1 hour so Connect AI automatically stays working even when older
 * hardcoded Gemini model names are retired (404) or rate-limited (429).
 */
import crypto from "crypto";

export interface DiscoveredGeminiModels {
  chatModels: string[];
  embeddingModels: string[];
  fetchedAt: number;
}

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

const EXCLUDED_CHAT_TOKENS = [
  "embedding",
  "imagen",
  "veo",
  "tts",
  "audio",
  "robotics",
  "computer-use",
  "aqa",
  "bisociative",
  "learnlm",
  "deep-research",
  "nano-banana",
  "live",
  "dialog",
  "whisper",
  "vision-only",
];

const globalCache = globalThis as unknown as {
  __connectGeminiModelCache?: Map<string, DiscoveredGeminiModels>;
};

function getCacheMap(): Map<string, DiscoveredGeminiModels> {
  if (!globalCache.__connectGeminiModelCache) {
    globalCache.__connectGeminiModelCache = new Map();
  }
  return globalCache.__connectGeminiModelCache;
}

function keyFingerprint(apiKey: string): string {
  return crypto.createHash("sha256").update(apiKey).digest("hex").slice(0, 16);
}

/** Strips surrounding whitespace and accidental quotes around env API keys. */
export function cleanGeminiApiKey(raw?: string): string {
  return (raw || "").trim().replace(/^["']|["']$/g, "");
}

function scoreChatModel(id: string): number {
  const low = id.toLowerCase();
  let score = 0;

  // Prefer Flash / Flash-Lite for fast streaming chat responses
  if (low.includes("flash-lite")) score += 40;
  else if (low.includes("flash")) score += 50;
  else if (low.includes("pro")) score += 20;

  // Prefer stable / latest aliases over experimental previews when tied
  if (low.endsWith("-latest")) score += 15;
  if (low.includes("-exp") || low.includes("-experimental")) score -= 25;
  if (low.includes("-preview")) score -= 8;
  if (low.includes("-thinking")) score -= 12;

  // Prefer newer major/minor Gemini versions (e.g. gemini-3.x > gemini-2.5 > gemini-2.0 > gemini-1.5)
  const verMatch = low.match(/^gemini-(\d+)(?:\.(\d+))?/);
  if (verMatch) {
    const major = parseInt(verMatch[1] || "0", 10);
    const minor = parseInt(verMatch[2] || "0", 10);
    score += major * 10 + Math.min(minor, 9);
  }

  return score;
}

function scoreEmbeddingModel(id: string): number {
  const low = id.toLowerCase();
  let score = 0;
  if (low.includes("gemini-embedding")) score += 50;
  else if (low.includes("text-embedding")) score += 40;
  if (low.includes("001")) score += 5;
  if (low.includes("004")) score += 6;
  if (low.includes("exp")) score -= 15;
  const verMatch = low.match(/(\d+)/);
  if (verMatch) score += Math.min(parseInt(verMatch[1], 10), 20);
  return score;
}

/**
 * Fetches available chat & embedding models enabled for the given Gemini API key.
 * Cached in memory for 1 hour. Returns empty arrays gracefully on any error.
 */
export async function discoverGeminiModels(apiKey: string): Promise<DiscoveredGeminiModels> {
  const cleaned = cleanGeminiApiKey(apiKey);
  if (!cleaned) {
    return { chatModels: [], embeddingModels: [], fetchedAt: 0 };
  }

  const cache = getCacheMap();
  const fp = keyFingerprint(cleaned);
  const cached = cache.get(fp);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return cached;
  }

  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=100", {
      method: "GET",
      headers: {
        "x-goog-api-key": cleaned,
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return { chatModels: [], embeddingModels: [], fetchedAt: Date.now() };
    }

    const json = (await res.json()) as {
      models?: { name?: string; supportedGenerationMethods?: string[] }[];
    };

    const models = Array.isArray(json.models) ? json.models : [];
    const chatModels: string[] = [];
    const embeddingModels: string[] = [];

    for (const m of models) {
      const rawName = String(m.name || "").trim();
      const id = rawName.startsWith("models/") ? rawName.slice("models/".length) : rawName;
      if (!id) continue;
      const methods = Array.isArray(m.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
      const low = id.toLowerCase();

      if (
        methods.includes("generateContent") &&
        low.startsWith("gemini-") &&
        !EXCLUDED_CHAT_TOKENS.some((tok) => low.includes(tok))
      ) {
        chatModels.push(id);
      }

      if (methods.includes("embedContent")) {
        embeddingModels.push(id);
      }
    }

    chatModels.sort((a, b) => scoreChatModel(b) - scoreChatModel(a));
    embeddingModels.sort((a, b) => scoreEmbeddingModel(b) - scoreEmbeddingModel(a));

    const entry: DiscoveredGeminiModels = {
      chatModels,
      embeddingModels,
      fetchedAt: Date.now(),
    };
    cache.set(fp, entry);
    return entry;
  } catch {
    return { chatModels: [], embeddingModels: [], fetchedAt: Date.now() };
  }
}

/**
 * Returns a deduplicated ordered list of candidate Gemini chat models:
 * preferredModel -> standard aliases -> dynamically discovered models for this key.
 */
export async function getCandidateChatModels(apiKey: string, preferredModel?: string): Promise<string[]> {
  const discovered = await discoverGeminiModels(apiKey);
  const seed = [
    preferredModel?.trim() || "",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
    "gemini-flash-latest",
    ...discovered.chatModels,
  ].filter(Boolean);
  return Array.from(new Set(seed));
}

/**
 * Returns a deduplicated ordered list of candidate Gemini embedding models:
 * preferredModel -> standard embedding models -> dynamically discovered models for this key.
 */
export async function getCandidateEmbeddingModels(apiKey: string, preferredModel?: string): Promise<string[]> {
  const discovered = await discoverGeminiModels(apiKey);
  const seed = [
    preferredModel?.trim() || "",
    "gemini-embedding-001",
    "text-embedding-004",
    ...discovered.embeddingModels,
  ].filter(Boolean);
  return Array.from(new Set(seed));
}
