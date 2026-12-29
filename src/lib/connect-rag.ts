/**
 * CONNECT AI — RETRIEVAL-AUGMENTED GENERATION (RAG) ENGINE
 *
 * - Stores all 8 official Connect knowledge documents (CONNECT-KB-001..008) as versioned records.
 * - Splits documents cleanly by Markdown `##` headings preserving docId, title, version, and heading metadata.
 * - Generates 768-dim vector embeddings via Google Gemini `gemini-embedding-001` (server-side only via x-goog-api-key).
 * - Hybrid retrieval combines vector cosine similarity (when GEMINI_API_KEY is configured and indexed)
 *   with bilingual EN / Nepali / Romanized-Nepali keyword scoring.
 * - Uses PostgreSQL (Prisma) when DATABASE_URL and tables exist; falls back safely to a pre-seeded
 *   in-memory store ONLY when no database is available or migration has not been pushed yet (P2021).
 */
import crypto from "crypto";
import { INITIAL_KNOWLEDGE_DOCS } from "@/data/connect-kb-docs";
import { hasDb, prisma } from "./db";
import { cleanGeminiApiKey, getCandidateEmbeddingModels } from "./gemini-models";

export type KnowledgeStatus = "DRAFT" | "ACTIVE" | "RETIRED";

export interface KnowledgeChunkDTO {
  id: string;
  docId: string;
  docTitle: string;
  version: string;
  heading: string;
  chunkIndex: number;
  content: string;
  hasEmbedding: boolean;
  embeddingModel: string;
}

export interface RetrievedChunk {
  docId: string;
  docTitle: string;
  version: string;
  heading: string;
  content: string;
  score: number;
  vectorScore: number;
  lexicalScore: number;
}

export interface KnowledgeDocSummaryDTO {
  id: string;
  docId: string;
  title: string;
  version: string;
  status: KnowledgeStatus;
  effectiveDate: string;
  category: string;
  content: string;
  updatedBy: string;
  updatedAt: string;
  chunkCount: number;
  embeddedChunkCount: number;
}

export interface KnowledgeDocRevisionDTO {
  id: string;
  version: string;
  title: string;
  status: KnowledgeStatus;
  effectiveDate: string;
  content: string;
  changeNote: string;
  editedBy: string;
  createdAt: string;
}

export interface KnowledgeDocDetailDTO extends KnowledgeDocSummaryDTO {
  revisions: KnowledgeDocRevisionDTO[];
}

export interface RagConfigStatus {
  geminiConfigured: boolean;
  chatModel: string;
  embeddingModel: string;
  anthropicConfigured: boolean;
  storageMode: "postgres" | "memory-fallback";
}

export function getGeminiChatModel(): string {
  return (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
}

export function getGeminiEmbeddingModel(): string {
  return (process.env.GEMINI_EMBEDDING_MODEL || "gemini-embedding-001").trim();
}

function getGeminiApiKey(): string {
  return cleanGeminiApiKey(process.env.GEMINI_API_KEY);
}

const gEmbed = globalThis as unknown as { __connectWorkingEmbedModel?: string | null };

export function getRagConfigStatus(storageMode: "postgres" | "memory-fallback" = hasDb ? "postgres" : "memory-fallback"): RagConfigStatus {
  return {
    geminiConfigured: Boolean(getGeminiApiKey()),
    chatModel: getGeminiChatModel(),
    embeddingModel: getGeminiEmbeddingModel(),
    anthropicConfigured: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
    storageMode,
  };
}

// ───────────────────────── Chunking ─────────────────────────

export interface DraftChunk {
  docId: string;
  docTitle: string;
  version: string;
  heading: string;
  chunkIndex: number;
  content: string;
}

export function chunkKnowledgeDocument(doc: {
  docId: string;
  title: string;
  version: string;
  content: string;
}): DraftChunk[] {
  const sections = doc.content
    .split(/\n(?=##\s+)/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: DraftChunk[] = [];
  let idx = 0;

  for (const sec of sections) {
    const lines = sec.split("\n");
    const first = lines[0] || "";
    const heading = first.startsWith("##") ? first.replace(/^##\s+/, "").trim() : "Overview";
    const body = first.startsWith("##") ? lines.slice(1).join("\n").trim() : sec;
    if (!body) continue;

    if (body.length <= 1300) {
      chunks.push({
        docId: doc.docId,
        docTitle: doc.title,
        version: doc.version,
        heading,
        chunkIndex: idx++,
        content: body,
      });
    } else {
      const paras = body.split(/\n\n+/);
      let buf = "";
      for (const p of paras) {
        if ((buf + "\n\n" + p).length > 1100 && buf.trim()) {
          chunks.push({
            docId: doc.docId,
            docTitle: doc.title,
            version: doc.version,
            heading,
            chunkIndex: idx++,
            content: buf.trim(),
          });
          buf = p;
        } else {
          buf = buf ? `${buf}\n\n${p}` : p;
        }
      }
      if (buf.trim()) {
        chunks.push({
          docId: doc.docId,
          docTitle: doc.title,
          version: doc.version,
          heading,
          chunkIndex: idx++,
          content: buf.trim(),
        });
      }
    }
  }

  return chunks;
}

// ───────────────────────── Gemini Embeddings ─────────────────────────

async function tryEmbedWithModel(
  apiKey: string,
  model: string,
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
  title?: string,
  includeOutputDim = true,
): Promise<{ status: number; values?: number[] }> {
  const payload: Record<string, unknown> = {
    model: `models/${model}`,
    taskType,
    ...(includeOutputDim ? { outputDimensionality: 768 } : {}),
    ...(title && taskType === "RETRIEVAL_DOCUMENT" ? { title: title.slice(0, 120) } : {}),
    content: { parts: [{ text: text.slice(0, 6000) }] },
  };
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:embedContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12000),
    },
  );
  if (!res.ok) {
    return { status: res.status };
  }
  const json = (await res.json()) as { embedding?: { values?: number[] } };
  const values = json.embedding?.values;
  if (!Array.isArray(values) || values.length === 0) {
    return { status: 502 };
  }
  return { status: 200, values };
}

export async function embedTextWithGemini(
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_DOCUMENT",
  title?: string,
): Promise<{ values: number[]; model: string } | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const preferred = getGeminiEmbeddingModel();
  const initialModels = Array.from(
    new Set([gEmbed.__connectWorkingEmbedModel || "", preferred, "gemini-embedding-001", "text-embedding-004"].filter(Boolean)),
  );
  const tried = new Set<string>();
  let authFailed = false;

  const runBatch = async (models: string[]): Promise<{ values: number[]; model: string } | null> => {
    for (const model of models) {
      if (!model || tried.has(model) || tried.size >= 5) continue;
      tried.add(model);
      try {
        let attempt = await tryEmbedWithModel(apiKey, model, text, taskType, title, true);
        if (attempt.status === 400) {
          // Some embedding models do not accept outputDimensionality
          attempt = await tryEmbedWithModel(apiKey, model, text, taskType, title, false);
        }
        if (attempt.values) {
          gEmbed.__connectWorkingEmbedModel = model;
          return { values: attempt.values, model };
        }
        if (attempt.status === 401 || attempt.status === 403) {
          authFailed = true;
          return null;
        }
        if (attempt.status !== 404 && attempt.status !== 429 && attempt.status !== 400) {
          return null;
        }
      } catch {
        // Continue to next candidate model
      }
    }
    return null;
  };

  const first = await runBatch(initialModels);
  if (first || authFailed) return first;

  const discovered = await getCandidateEmbeddingModels(apiKey, preferred);
  return await runBatch(discovered);
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

function parseEmbedding(raw: string): number[] | null {
  if (!raw) return null;
  try {
    const arr = JSON.parse(raw) as unknown;
    return Array.isArray(arr) && arr.length > 0 && typeof arr[0] === "number" ? (arr as number[]) : null;
  } catch {
    return null;
  }
}

// ───────────────────────── Bilingual Lexical Expansion ─────────────────────────

const BILINGUAL_MAP: Record<string, string[]> = {
  गाइड: ["guide", "local guide"],
  गाइडहरू: ["guides", "local guide"],
  बुकिङ: ["booking", "request", "accept", "reject"],
  अनुरोध: ["request", "booking request"],
  प्रमाणीकरण: ["verification", "document", "administrator", "review"],
  कागजात: ["document", "verification"],
  प्रमाणित: ["verified", "verification"],
  भुक्तानी: ["payment", "online payment", "esewa", "khalti", "card"],
  पैसा: ["payment", "price", "fee"],
  मूल्य: ["price", "negotiation", "fee"],
  रद्द: ["cancel", "cancellation", "refund"],
  फिर्ता: ["refund", "cancellation"],
  च्याट: ["chat", "in-app chat", "communication"],
  दर्ता: ["register", "registration"],
  खाता: ["account", "registration", "privacy"],
  सुरक्षा: ["safety", "privacy", "security"],
  नेपाल: ["nepal", "province", "destination"],
  घुम्न: ["travel", "destination", "visit"],
  गन्तव्य: ["destination", "province", "travel"],
  अनुमति: ["permit", "restricted", "authority"],
  परमिट: ["permit", "restricted"],
  एजेन्ट: ["agent", "human support", "escalation"],
  मानव: ["human", "agent", "support"],
  सहयोग: ["support", "help", "faq"],
  सम्पर्क: ["contact", "support", "agent"],
  कनेक्ट: ["connect", "platform", "overview"],
  // Romanized Nepali (mixed Nepali-English)
  kasari: ["how", "workflow"],
  kasaari: ["how", "workflow"],
  gaid: ["guide"],
  buking: ["booking", "request"],
  pramanikaran: ["verification", "document", "review"],
  kagajat: ["document", "verification"],
  paisa: ["payment", "price", "fee"],
  bhuktani: ["payment", "online payment"],
  radda: ["cancel", "cancellation", "refund"],
  darta: ["register", "registration"],
  ghumna: ["travel", "destination", "visit"],
  thau: ["destination", "places"],
  anumati: ["permit"],
  madat: ["support", "help"],
  kura: ["chat", "contact", "human"],
  chalcha: ["work", "workflow"],
  huncha: ["how", "work"],
  esewa: ["payment", "esewa", "not confirmed"],
  khalti: ["payment", "khalti", "not confirmed"],
  visa: ["payment", "visa", "card", "not confirmed"],
  mastercard: ["payment", "mastercard", "card", "not confirmed"],
  refund: ["refund", "cancellation", "policy", "not confirmed"],
  cancel: ["cancel", "cancellation", "policy", "not confirmed"],
  negotiate: ["negotiation", "price", "not confirmed"],
  negotiation: ["negotiation", "price", "not confirmed"],
  commission: ["commission", "fee", "not confirmed"],
  password: ["password", "privacy", "security"],
  otp: ["otp", "privacy", "security"],
};

function tokenizeExpanded(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
  const out = new Set<string>(base);
  for (const w of base) {
    const mapped = BILINGUAL_MAP[w];
    if (mapped) {
      for (const m of mapped) {
        for (const t of m.split(/\s+/)) out.add(t);
      }
    }
  }
  return Array.from(out);
}

function lexicalScore(queryTokens: string[], chunk: { docId: string; docTitle: string; heading: string; content: string }): number {
  if (!queryTokens.length) return 0;
  const headingLow = `${chunk.docTitle} ${chunk.heading}`.toLowerCase();
  const bodyLow = chunk.content.toLowerCase();
  let score = 0;
  for (const tok of queryTokens) {
    if (headingLow.includes(tok)) score += 2.2;
    if (bodyLow.includes(tok)) score += 1.0;
  }
  return score / Math.max(queryTokens.length, 3);
}

// ───────────────────────── In-Memory Fallback Store ─────────────────────────

type MemDoc = {
  id: string;
  docId: string;
  title: string;
  version: string;
  status: KnowledgeStatus;
  effectiveDate: Date;
  category: string;
  content: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
  revisions: KnowledgeDocRevisionDTO[];
};

type MemChunk = {
  id: string;
  docId: string;
  docTitle: string;
  version: string;
  heading: string;
  chunkIndex: number;
  content: string;
  embeddingJson: string;
  embeddingModel: string;
};

type MemRagStore = {
  docs: Map<string, MemDoc>;
  chunks: MemChunk[];
  seeded: boolean;
};

const g = globalThis as unknown as { __connectRagMem?: MemRagStore };
function getMem(): MemRagStore {
  if (!g.__connectRagMem) {
    g.__connectRagMem = { docs: new Map(), chunks: [], seeded: false };
  }
  if (!g.__connectRagMem.seeded) {
    for (const d of INITIAL_KNOWLEDGE_DOCS) {
      const now = new Date();
      const doc: MemDoc = {
        id: crypto.randomBytes(8).toString("hex"),
        docId: d.docId,
        title: d.title,
        version: d.version,
        status: d.status,
        effectiveDate: new Date(d.effectiveDate),
        category: d.category,
        content: d.content,
        updatedBy: "system-seed",
        createdAt: now,
        updatedAt: now,
        revisions: [],
      };
      g.__connectRagMem.docs.set(d.docId, doc);
      const drafted = chunkKnowledgeDocument(doc);
      for (const ch of drafted) {
        g.__connectRagMem.chunks.push({
          id: crypto.randomBytes(8).toString("hex"),
          ...ch,
          embeddingJson: "",
          embeddingModel: "",
        });
      }
    }
    g.__connectRagMem.seeded = true;
  }
  return g.__connectRagMem;
}

function isMissingTableError(err: unknown): boolean {
  const code = (err as { code?: string })?.code;
  const msg = String((err as { message?: string })?.message || "");
  return code === "P2021" || /does not exist/i.test(msg);
}

// ───────────────────────── Public Retrieval API ─────────────────────────

export async function retrieveKnowledge(
  query: string,
  topK = 6,
): Promise<{ chunks: RetrievedChunk[]; usedVectors: boolean; totalActiveDocs: number; storageMode: "postgres" | "memory-fallback" }> {
  const qTokens = tokenizeExpanded(query);

  let activeChunks: {
    docId: string;
    docTitle: string;
    version: string;
    heading: string;
    content: string;
    embeddingJson: string;
  }[] = [];
  let totalActiveDocs = 0;
  let storageMode: "postgres" | "memory-fallback" = "memory-fallback";

  if (hasDb) {
    try {
      const count = await prisma.knowledgeDocument.count({ where: { status: "ACTIVE" } });
      if (count > 0) {
        totalActiveDocs = count;
        storageMode = "postgres";
        activeChunks = await prisma.knowledgeChunk.findMany({
          where: { document: { status: "ACTIVE" } },
          select: {
            docId: true,
            docTitle: true,
            version: true,
            heading: true,
            content: true,
            embeddingJson: true,
          },
        });
      }
    } catch (err) {
      if (!isMissingTableError(err)) {
        // Fall through safely to pre-seeded baseline docs
      }
    }
  }

  if (activeChunks.length === 0) {
    const mem = getMem();
    const activeIds = new Set(Array.from(mem.docs.values()).filter((d) => d.status === "ACTIVE").map((d) => d.docId));
    totalActiveDocs = activeIds.size;
    activeChunks = mem.chunks.filter((c) => activeIds.has(c.docId));
    storageMode = "memory-fallback";
  }

  // Only call Gemini embed API if stored chunks actually have embeddings (saves latency and quota)
  const hasStoredVectors = activeChunks.some((c) => Boolean(c.embeddingJson));
  const queryEmbedding = hasStoredVectors ? await embedTextWithGemini(query, "RETRIEVAL_QUERY") : null;

  let usedVectors = false;
  const scored: RetrievedChunk[] = activeChunks.map((ch) => {
    const lex = lexicalScore(qTokens, ch);
    let vec = 0;
    if (queryEmbedding) {
      const storedVec = parseEmbedding(ch.embeddingJson);
      if (storedVec) {
        usedVectors = true;
        vec = Math.max(0, cosineSimilarity(queryEmbedding.values, storedVec));
      }
    }

    // Boost critical guardrail policies when query asks about restricted/unconfirmed topics
    let policyBoost = 0;
    const lowQ = qTokens.join(" ");
    if (/(payment|esewa|khalti|card|visa|mastercard|refund|cancel|commission|fee|negotiation|price)/.test(lowQ) && ch.docId === "CONNECT-KB-007") {
      policyBoost = 0.65;
    }
    if (/(booking|request|confirm|accept|reject)/.test(lowQ) && ch.docId === "CONNECT-KB-005") {
      policyBoost = 0.45;
    }
    if (/(province|nepal|everest|annapurna|chitwan|pokhara|kathmandu|lumbini|rara|dolpo|janakpur|bardia|khaptad|ilam|mustang)/.test(lowQ) && ch.docId === "CONNECT-KB-004") {
      policyBoost = 0.5;
    }
    if (/(verify|verification|document|review|handbook|guide)/.test(lowQ) && ch.docId === "CONNECT-KB-003") {
      policyBoost = 0.3;
    }

    const totalScore = usedVectors ? vec * 0.62 + Math.min(lex, 2.5) * 0.25 + policyBoost : lex + policyBoost;
    return {
      docId: ch.docId,
      docTitle: ch.docTitle,
      version: ch.version,
      heading: ch.heading,
      content: ch.content,
      score: totalScore,
      vectorScore: vec,
      lexicalScore: lex,
    };
  });

  scored.sort((a, b) => b.score - a.score);
  const picked = scored.slice(0, topK);

  // Always keep a relevant fallback if query had zero token hits
  if (picked.every((p) => p.score === 0)) {
    const overview = scored.filter((s) => s.docId === "CONNECT-KB-001" || s.docId === "CONNECT-KB-008").slice(0, 3);
    if (overview.length > 0) {
      return { chunks: overview, usedVectors, totalActiveDocs, storageMode };
    }
  }

  return { chunks: picked, usedVectors, totalActiveDocs, storageMode };
}

// ───────────────────────── Admin CRUD & Indexing API ─────────────────────────

export async function listKnowledgeDocuments(): Promise<{
  documents: KnowledgeDocSummaryDTO[];
  status: RagConfigStatus;
}> {
  if (hasDb) {
    try {
      const rows = await prisma.knowledgeDocument.findMany({
        orderBy: [{ status: "asc" }, { docId: "asc" }],
        include: {
          chunks: { select: { embeddingJson: true } },
        },
      });
      if (rows.length > 0) {
        return {
          documents: rows.map((r) => ({
            id: r.id,
            docId: r.docId,
            title: r.title,
            version: r.version,
            status: r.status as KnowledgeStatus,
            effectiveDate: r.effectiveDate.toISOString().slice(0, 10),
            category: r.category,
            content: r.content,
            updatedBy: r.updatedBy,
            updatedAt: r.updatedAt.toISOString(),
            chunkCount: r.chunks.length,
            embeddedChunkCount: r.chunks.filter((c) => Boolean(c.embeddingJson)).length,
          })),
          status: getRagConfigStatus("postgres"),
        };
      }
      // Return empty DB list with postgres status so admin sees "Seed 8 Baseline Docs" option (while runtime falls back gracefully)
      return { documents: [], status: getRagConfigStatus("postgres") };
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const docs = Array.from(mem.docs.values()).sort((a, b) => a.docId.localeCompare(b.docId));
  return {
    documents: docs.map((d) => {
      const dChunks = mem.chunks.filter((c) => c.docId === d.docId);
      return {
        id: d.id,
        docId: d.docId,
        title: d.title,
        version: d.version,
        status: d.status,
        effectiveDate: d.effectiveDate.toISOString().slice(0, 10),
        category: d.category,
        content: d.content,
        updatedBy: d.updatedBy,
        updatedAt: d.updatedAt.toISOString(),
        chunkCount: dChunks.length,
        embeddedChunkCount: dChunks.filter((c) => Boolean(c.embeddingJson)).length,
      };
    }),
    status: getRagConfigStatus("memory-fallback"),
  };
}

export async function getKnowledgeDocument(docId: string): Promise<KnowledgeDocDetailDTO | null> {
  if (hasDb) {
    try {
      const row = await prisma.knowledgeDocument.findUnique({
        where: { docId },
        include: {
          chunks: { select: { embeddingJson: true } },
          revisions: { orderBy: { createdAt: "desc" } },
        },
      });
      if (!row) return null;
      return {
        id: row.id,
        docId: row.docId,
        title: row.title,
        version: row.version,
        status: row.status as KnowledgeStatus,
        effectiveDate: row.effectiveDate.toISOString().slice(0, 10),
        category: row.category,
        content: row.content,
        updatedBy: row.updatedBy,
        updatedAt: row.updatedAt.toISOString(),
        chunkCount: row.chunks.length,
        embeddedChunkCount: row.chunks.filter((c) => Boolean(c.embeddingJson)).length,
        revisions: row.revisions.map((rev) => ({
          id: rev.id,
          version: rev.version,
          title: rev.title,
          status: rev.status as KnowledgeStatus,
          effectiveDate: rev.effectiveDate.toISOString().slice(0, 10),
          content: rev.content,
          changeNote: rev.changeNote,
          editedBy: rev.editedBy,
          createdAt: rev.createdAt.toISOString(),
        })),
      };
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const d = mem.docs.get(docId);
  if (!d) return null;
  const dChunks = mem.chunks.filter((c) => c.docId === d.docId);
  return {
    id: d.id,
    docId: d.docId,
    title: d.title,
    version: d.version,
    status: d.status,
    effectiveDate: d.effectiveDate.toISOString().slice(0, 10),
    category: d.category,
    content: d.content,
    updatedBy: d.updatedBy,
    updatedAt: d.updatedAt.toISOString(),
    chunkCount: dChunks.length,
    embeddedChunkCount: dChunks.filter((c) => Boolean(c.embeddingJson)).length,
    revisions: d.revisions,
  };
}

async function buildEmbeddedChunks(doc: { docId: string; title: string; version: string; content: string }) {
  const draft = chunkKnowledgeDocument(doc);
  const out = [];
  const BATCH_SIZE = 5;
  for (let i = 0; i < draft.length; i += BATCH_SIZE) {
    const slice = draft.slice(i, i + BATCH_SIZE);
    const batchResults = await Promise.all(
      slice.map(async (ch) => {
        const emb = await embedTextWithGemini(`${doc.title} | ${ch.heading}\n${ch.content}`, "RETRIEVAL_DOCUMENT", doc.title);
        return {
          ...ch,
          embeddingJson: emb ? JSON.stringify(emb.values) : "",
          embeddingModel: emb ? emb.model : "",
        };
      }),
    );
    out.push(...batchResults);
  }
  return out;
}

export async function createKnowledgeDocument(
  input: {
    docId: string;
    title: string;
    version?: string;
    status?: KnowledgeStatus;
    effectiveDate?: string;
    category?: string;
    content: string;
  },
  editorEmail: string,
): Promise<KnowledgeDocDetailDTO> {
  const docId = input.docId.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "-").slice(0, 48);
  const title = input.title.trim().slice(0, 160);
  const version = (input.version || "1.0").trim().slice(0, 20);
  const status: KnowledgeStatus = input.status === "DRAFT" || input.status === "RETIRED" ? input.status : "ACTIVE";
  const effectiveDate = input.effectiveDate ? new Date(input.effectiveDate) : new Date();
  const category = (input.category || "Platform").trim().slice(0, 40);
  const content = input.content.trim();

  const builtChunks = status === "ACTIVE" ? await buildEmbeddedChunks({ docId, title, version, content }) : [];

  if (hasDb) {
    try {
      await prisma.knowledgeDocument.create({
        data: {
          docId,
          title,
          version,
          status,
          effectiveDate,
          category,
          content,
          updatedBy: editorEmail,
          chunks: { create: builtChunks },
        },
      });
      const detail = await getKnowledgeDocument(docId);
      if (detail) return detail;
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const now = new Date();
  const doc: MemDoc = {
    id: crypto.randomBytes(8).toString("hex"),
    docId,
    title,
    version,
    status,
    effectiveDate,
    category,
    content,
    updatedBy: editorEmail,
    createdAt: now,
    updatedAt: now,
    revisions: [],
  };
  mem.docs.set(docId, doc);
  mem.chunks = mem.chunks.filter((c) => c.docId !== docId);
  for (const ch of builtChunks) {
    mem.chunks.push({ id: crypto.randomBytes(8).toString("hex"), ...ch });
  }
  return (await getKnowledgeDocument(docId))!;
}

export async function updateKnowledgeDocument(
  docId: string,
  input: {
    title?: string;
    version?: string;
    status?: KnowledgeStatus;
    effectiveDate?: string;
    category?: string;
    content?: string;
    changeNote?: string;
  },
  editorEmail: string,
): Promise<KnowledgeDocDetailDTO | null> {
  const existing = await getKnowledgeDocument(docId);
  if (!existing) return null;

  const title = (input.title ?? existing.title).trim().slice(0, 160);
  const version = (input.version ?? existing.version).trim().slice(0, 20);
  const status: KnowledgeStatus =
    input.status === "DRAFT" || input.status === "ACTIVE" || input.status === "RETIRED" ? input.status : existing.status;
  const effectiveDate = input.effectiveDate ? new Date(input.effectiveDate) : new Date(existing.effectiveDate);
  const category = (input.category ?? existing.category).trim().slice(0, 40);
  const content = (input.content ?? existing.content).trim();
  const changeNote = (input.changeNote || "Updated document").trim().slice(0, 240);

  const builtChunks = status === "ACTIVE" ? await buildEmbeddedChunks({ docId, title, version, content }) : [];

  if (hasDb) {
    try {
      const dbDoc = await prisma.knowledgeDocument.findUnique({ where: { docId } });
      if (dbDoc) {
        await prisma.$transaction([
          prisma.knowledgeDocumentVersion.create({
            data: {
              documentId: dbDoc.id,
              docId: dbDoc.docId,
              version: dbDoc.version,
              title: dbDoc.title,
              status: dbDoc.status,
              effectiveDate: dbDoc.effectiveDate,
              content: dbDoc.content,
              changeNote,
              editedBy: editorEmail,
            },
          }),
          prisma.knowledgeChunk.deleteMany({ where: { documentId: dbDoc.id } }),
          prisma.knowledgeDocument.update({
            where: { docId },
            data: {
              title,
              version,
              status,
              effectiveDate,
              category,
              content,
              updatedBy: editorEmail,
              chunks: { create: builtChunks },
            },
          }),
        ]);
        return await getKnowledgeDocument(docId);
      }
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  const d = mem.docs.get(docId);
  if (!d) return null;
  d.revisions.unshift({
    id: crypto.randomBytes(6).toString("hex"),
    version: d.version,
    title: d.title,
    status: d.status,
    effectiveDate: d.effectiveDate.toISOString().slice(0, 10),
    content: d.content,
    changeNote,
    editedBy: editorEmail,
    createdAt: new Date().toISOString(),
  });
  d.title = title;
  d.version = version;
  d.status = status;
  d.effectiveDate = effectiveDate;
  d.category = category;
  d.content = content;
  d.updatedBy = editorEmail;
  d.updatedAt = new Date();
  mem.chunks = mem.chunks.filter((c) => c.docId !== docId);
  for (const ch of builtChunks) {
    mem.chunks.push({ id: crypto.randomBytes(8).toString("hex"), ...ch });
  }
  return await getKnowledgeDocument(docId);
}

export async function seedInitialKnowledgeBase(editorEmail: string): Promise<{ inserted: number; total: number; storageMode: string }> {
  let inserted = 0;

  if (hasDb) {
    try {
      for (const d of INITIAL_KNOWLEDGE_DOCS) {
        const exists = await prisma.knowledgeDocument.findUnique({ where: { docId: d.docId } });
        if (!exists) {
          const builtChunks = await buildEmbeddedChunks(d);
          await prisma.knowledgeDocument.create({
            data: {
              docId: d.docId,
              title: d.title,
              version: d.version,
              status: d.status,
              effectiveDate: new Date(d.effectiveDate),
              category: d.category,
              content: d.content,
              updatedBy: editorEmail,
              chunks: { create: builtChunks },
            },
          });
          inserted += 1;
        }
      }
      const total = await prisma.knowledgeDocument.count();
      return { inserted, total, storageMode: "postgres" };
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  return { inserted: 0, total: mem.docs.size, storageMode: "memory-fallback" };
}

export async function reindexAllKnowledgeDocuments(): Promise<{
  indexedDocs: number;
  totalChunks: number;
  embeddedChunks: number;
  geminiConfigured: boolean;
  storageMode: string;
}> {
  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  let indexedDocs = 0;
  let totalChunks = 0;
  let embeddedChunks = 0;

  if (hasDb) {
    try {
      const docs = await prisma.knowledgeDocument.findMany({ where: { status: "ACTIVE" } });
      for (const d of docs) {
        const built = await buildEmbeddedChunks(d);
        await prisma.$transaction([
          prisma.knowledgeChunk.deleteMany({ where: { documentId: d.id } }),
          prisma.knowledgeChunk.createMany({
            data: built.map((b) => ({
              documentId: d.id,
              docId: b.docId,
              docTitle: b.docTitle,
              version: b.version,
              heading: b.heading,
              chunkIndex: b.chunkIndex,
              content: b.content,
              embeddingJson: b.embeddingJson,
              embeddingModel: b.embeddingModel,
            })),
          }),
        ]);
        indexedDocs += 1;
        totalChunks += built.length;
        embeddedChunks += built.filter((b) => Boolean(b.embeddingJson)).length;
      }
      return { indexedDocs, totalChunks, embeddedChunks, geminiConfigured, storageMode: "postgres" };
    } catch (err) {
      if (!isMissingTableError(err)) throw err;
    }
  }

  const mem = getMem();
  mem.chunks = [];
  for (const d of mem.docs.values()) {
    if (d.status !== "ACTIVE") continue;
    const built = await buildEmbeddedChunks(d);
    for (const b of built) {
      mem.chunks.push({ id: crypto.randomBytes(8).toString("hex"), ...b });
    }
    indexedDocs += 1;
    totalChunks += built.length;
    embeddedChunks += built.filter((b) => Boolean(b.embeddingJson)).length;
  }
  return { indexedDocs, totalChunks, embeddedChunks, geminiConfigured, storageMode: "memory-fallback" };
}
