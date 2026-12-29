"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, BookOpen, Bot, ChevronDown, ChevronUp, Database, GraduationCap, History, Plus, RefreshCw, Search, Sparkles } from "lucide-react";

type Status = "DRAFT" | "ACTIVE" | "RETIRED";

type DocSummary = {
  id: string;
  docId: string;
  title: string;
  version: string;
  status: Status;
  effectiveDate: string;
  category: string;
  content: string;
  updatedBy: string;
  updatedAt: string;
  chunkCount: number;
  embeddedChunkCount: number;
};

type Revision = {
  id: string;
  version: string;
  title: string;
  status: Status;
  effectiveDate: string;
  changeNote: string;
  editedBy: string;
  createdAt: string;
};

type RagStatus = {
  geminiConfigured: boolean;
  chatModel: string;
  embeddingModel: string;
  anthropicConfigured: boolean;
  storageMode: "postgres" | "memory-fallback";
};

type TestChunk = {
  docId: string;
  docTitle: string;
  version: string;
  heading: string;
  content: string;
  score: number;
  vectorScore: number;
  lexicalScore: number;
};

export function KnowledgeManagerClient() {
  const [docs, setDocs] = useState<DocSummary[]>([]);
  const [status, setStatus] = useState<RagStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Create / Edit state
  const [selectedDoc, setSelectedDoc] = useState<DocSummary | null>(null);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  const [formDocId, setFormDocId] = useState("");
  const [formTitle, setFormTitle] = useState("");
  const [formVersion, setFormVersion] = useState("1.0");
  const [formStatus, setFormStatus] = useState<Status>("ACTIVE");
  const [formEffective, setFormEffective] = useState(new Date().toISOString().slice(0, 10));
  const [formCategory, setFormCategory] = useState("Platform");
  const [formContent, setFormContent] = useState("");
  const [formChangeNote, setFormChangeNote] = useState("");

  // Guide toggle
  const [showGuide, setShowGuide] = useState(true);

  // RAG Tester + Live AI Reply state
  const [testQuery, setTestQuery] = useState("");
  const [testLocale, setTestLocale] = useState<"en" | "ne">("en");
  const [testResult, setTestResult] = useState<{ chunks: TestChunk[]; usedVectors: boolean; storageMode: string } | null>(null);
  const [liveReply, setLiveReply] = useState<{
    text: string;
    provider: string;
    detail: string;
    vectors: string;
    sources: string;
  } | null>(null);
  const [testing, setTesting] = useState(false);
  const [testingLive, setTestingLive] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/knowledge", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load knowledge documents");
      const json = (await res.json()) as { documents: DocSummary[]; status: RagStatus };
      setDocs(json.documents || []);
      setStatus(json.status);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  async function openEdit(doc: DocSummary) {
    setShowCreate(false);
    setSelectedDoc(doc);
    setFormDocId(doc.docId);
    setFormTitle(doc.title);
    setFormVersion(doc.version);
    setFormStatus(doc.status);
    setFormEffective(doc.effectiveDate);
    setFormCategory(doc.category);
    setFormContent(doc.content);
    setFormChangeNote("");
    setNotice("");
    setError("");
    const res = await fetch(`/api/admin/knowledge/${encodeURIComponent(doc.docId)}`, { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { document: { revisions?: Revision[] } };
      setRevisions(json.document?.revisions || []);
    } else {
      setRevisions([]);
    }
  }

  function computeNextDocId(): string {
    let maxNum = 8;
    for (const d of docs) {
      const m = d.docId.match(/^CONNECT-KB-(\d+)$/i);
      if (m) {
        const n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    return `CONNECT-KB-${String(maxNum + 1).padStart(3, "0")}`;
  }

  function openCreate() {
    setSelectedDoc(null);
    setRevisions([]);
    setShowCreate(true);
    setFormDocId(computeNextDocId());
    setFormTitle("");
    setFormVersion("1.0");
    setFormStatus("ACTIVE");
    setFormEffective(new Date().toISOString().slice(0, 10));
    setFormCategory("FAQ");
    setFormContent(
      "## Question 1\nQ: What should travellers ask Connect about?\nA: Write your official confirmed answer clearly here.\n\n## Question 2\nQ: How can I contact Connect support?\nA: Replace with your confirmed support channel or instruction.\n",
    );
    setFormChangeNote("");
    setNotice("");
    setError("");
  }

  function applyTemplate(kind: "qa" | "policy") {
    if (kind === "qa") {
      setFormCategory("FAQ");
      setFormContent(
        "## Question 1\nQ: Ask the question the way a real user would (English or Nepali).\nA: Write the clear, accurate, official answer here.\n\n## Question 2\nQ: Add another common question here.\nA: Write the clear, accurate, official answer here.\n",
      );
    } else {
      setFormCategory("Policy");
      setFormContent(
        "## Overview\nExplain what this Connect rule, guide instruction, or policy covers.\n\n## What Is Confirmed\n- List each officially confirmed fact clearly.\n\n## Not Confirmed Yet\n- List any details that Connect AI must NOT guess yet.\n",
      );
    }
  }

  async function saveCreate(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          docId: formDocId,
          title: formTitle,
          version: formVersion,
          status: formStatus,
          effectiveDate: formEffective,
          category: formCategory,
          content: formContent,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to create document");
      setShowCreate(false);
      setNotice("Document created and indexed.");
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function saveUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDoc) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/knowledge/${encodeURIComponent(selectedDoc.docId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formTitle,
          version: formVersion,
          status: formStatus,
          effectiveDate: formEffective,
          category: formCategory,
          content: formContent,
          changeNote: formChangeNote || "Updated by admin",
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to save document");
      setNotice(`Saved ${selectedDoc.docId} v${formVersion} and refreshed retrieval chunks.`);
      await loadAll();
      setSelectedDoc(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function retireDoc(doc: DocSummary) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/admin/knowledge/${encodeURIComponent(doc.docId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "RETIRED", changeNote: "Retired from active AI retrieval" }),
      });
      if (!res.ok) throw new Error("Failed to retire document");
      setNotice(`${doc.docId} retired from active AI retrieval.`);
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSeed() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/knowledge/seed", { method: "POST" });
      const json = (await res.json()) as { inserted: number; total: number; storageMode: string; error?: string };
      if (!res.ok) throw new Error(json.error || "Seed failed");
      setNotice(`Seed complete: inserted ${json.inserted} new document(s) (total ${json.total}, storage: ${json.storageMode}).`);
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleReindex() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/admin/knowledge/reindex", { method: "POST" });
      const json = (await res.json()) as {
        indexedDocs: number;
        totalChunks: number;
        embeddedChunks: number;
        geminiConfigured: boolean;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error || "Re-index failed");
      setNotice(
        `Re-indexed ${json.indexedDocs} active docs into ${json.totalChunks} chunks (${json.embeddedChunks} Gemini vectors).` +
          (!json.geminiConfigured ? " GEMINI_API_KEY is not set yet, so lexical bilingual retrieval is active." : ""),
      );
      await loadAll();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleTest(e: React.FormEvent) {
    e.preventDefault();
    if (!testQuery.trim()) return;
    setTesting(true);
    try {
      const res = await fetch("/api/admin/knowledge/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: testQuery }),
      });
      if (res.ok) {
        const json = (await res.json()) as { chunks: TestChunk[]; usedVectors: boolean; storageMode: string };
        setTestResult(json);
      }
    } finally {
      setTesting(false);
    }
  }

  async function handleTestLiveAi() {
    if (!testQuery.trim()) return;
    setTestingLive(true);
    setLiveReply({ text: "", provider: "connecting", detail: "", vectors: "false", sources: "" });
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: testQuery.trim(), history: [], locale: testLocale }),
      });
      const provider = res.headers.get("X-Connect-AI-Provider") || "unknown";
      const detail = res.headers.get("X-Connect-AI-Detail") || "";
      const vectors = res.headers.get("X-Connect-AI-Vectors") || "false";
      const sources = res.headers.get("X-Connect-AI-Sources") || "";

      if (!res.body) {
        const text = await res.text();
        setLiveReply({ text, provider, detail, vectors, sources });
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setLiveReply({ text: full, provider, detail, vectors, sources });
      }
    } catch (err) {
      setLiveReply({
        text: (err as Error).message || "Failed to reach /api/chat",
        provider: "error",
        detail: "network_error",
        vectors: "false",
        sources: "",
      });
    } finally {
      setTestingLive(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Live Gemini & Storage Status */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className={`rounded-2xl border p-4 ${status?.geminiConfigured ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`}>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
            <Sparkles className="h-4 w-4" />
            Google Gemini API
          </p>
          <p className="mt-1.5 text-sm font-bold text-slate-900">
            {status?.geminiConfigured ? "Connected (server secret present)" : "GEMINI_API_KEY not configured yet"}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Chat: {status?.chatModel || "gemini-2.5-flash"} | Embed: {status?.embeddingModel || "gemini-embedding-001"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Database className="h-4 w-4" />
            Knowledge Storage
          </p>
          <p className="mt-1.5 text-sm font-bold text-slate-900">
            {status?.storageMode === "postgres" ? "PostgreSQL (Prisma)" : "Built-in baseline fallback"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {docs.filter((d) => d.status === "ACTIVE").length} active docs indexed
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-4">
          <button
            type="button"
            disabled={busy}
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C94100] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#AD3700] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            New doc
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSeed()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Seed 8 baseline
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleReindex()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
            Re-index
          </button>
        </div>
      </div>

      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</div>}
      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</div>}

      {/* How to Train Connect AI (collapsible) */}
      <div className="rounded-2xl border border-orange-200 bg-orange-50/70">
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left"
        >
          <span className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <GraduationCap className="h-4 w-4 text-[#C94100]" />
            How to Train Connect AI (4 Simple Steps)
          </span>
          {showGuide ? <ChevronUp className="h-4 w-4 text-slate-500" /> : <ChevronDown className="h-4 w-4 text-slate-500" />}
        </button>
        {showGuide && (
          <div className="grid gap-3 border-t border-orange-200/70 px-5 py-4 text-xs text-slate-700 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white p-3 shadow-sm">
              <p className="font-bold text-slate-900">1. Seed baseline docs</p>
              <p className="mt-1 text-slate-600">
                Click <strong>Seed 8 baseline</strong> once to load all official Connect docs into PostgreSQL.
              </p>
            </div>
            <div className="rounded-xl bg-white p-3 shadow-sm">
              <p className="font-bold text-slate-900">2. Add or edit ACTIVE docs</p>
              <p className="mt-1 text-slate-600">
                Use <strong>New doc</strong> or <strong>Edit</strong>. Split topics with <code>## Headings</code> or <code>Q: / A:</code> pairs. Set status to <strong>ACTIVE</strong>.
              </p>
            </div>
            <div className="rounded-xl bg-white p-3 shadow-sm">
              <p className="font-bold text-slate-900">3. Re-index vectors</p>
              <p className="mt-1 text-slate-600">
                Click <strong>Re-index</strong> so Gemini creates semantic embeddings for English, Nepali, and mixed questions.
              </p>
            </div>
            <div className="rounded-xl bg-white p-3 shadow-sm">
              <p className="font-bold text-slate-900">4. Test Live AI Reply</p>
              <p className="mt-1 text-slate-600">
                Use the tester below to confirm <strong>gemini-rag</strong> answers cleanly and check vector status.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Document Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Document ID</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Ver / Status</th>
              <th className="px-4 py-3">Effective</th>
              <th className="px-4 py-3">Chunks / Vectors</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-400">
                  Loading knowledge base...
                </td>
              </tr>
            ) : docs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                  No documents stored in database yet. Click <strong>Seed 8 baseline</strong> to load CONNECT-KB-001 through CONNECT-KB-008.
                </td>
              </tr>
            ) : (
              docs.map((doc) => (
                <tr key={doc.docId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-800">{doc.docId}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {doc.title}
                    <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">{doc.category}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="mr-1.5 text-xs text-slate-600">v{doc.version}</span>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        doc.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800"
                          : doc.status === "DRAFT"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{doc.effectiveDate}</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {doc.chunkCount} / {doc.embeddedChunkCount}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => void openEdit(doc)}
                      className="mr-2 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    {doc.status !== "RETIRED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void retireDoc(doc)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Archive className="h-3 w-3" />
                        Retire
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Editor Panel */}
      {(selectedDoc || showCreate) && (
        <form onSubmit={showCreate ? saveCreate : saveUpdate} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              {showCreate ? "Add Knowledge Document" : `Edit ${selectedDoc?.docId}`}
            </h2>
            <button
              type="button"
              onClick={() => {
                setSelectedDoc(null);
                setShowCreate(false);
              }}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Document ID</label>
              <input
                type="text"
                required
                disabled={!showCreate}
                value={formDocId}
                onChange={(e) => setFormDocId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Version</label>
              <input
                type="text"
                required
                value={formVersion}
                onChange={(e) => setFormVersion(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Status</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value as Status)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="DRAFT">DRAFT</option>
                <option value="RETIRED">RETIRED</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Effective Date</label>
              <input
                type="date"
                required
                value={formEffective}
                onChange={(e) => setFormEffective(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-600">Title</label>
              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
              <input
                type="text"
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-semibold text-slate-600">
                Markdown Content (use ## headings to control RAG chunks)
              </label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => applyTemplate("qa")}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Q&amp;A Training Template
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate("policy")}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Guide / Policy Template
                </button>
              </div>
            </div>
            <textarea
              required
              rows={12}
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs leading-relaxed"
            />
          </div>

          {!showCreate && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Change Note</label>
              <input
                type="text"
                value={formChangeNote}
                onChange={(e) => setFormChangeNote(e.target.value)}
                placeholder="e.g. Updated cancellation policy after legal approval"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#C94100] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#AD3700] disabled:opacity-50"
          >
            {busy ? "Saving & indexing..." : showCreate ? "Create & index" : "Save version & re-index"}
          </button>

          {revisions.length > 0 && (
            <div className="mt-4 border-t border-slate-200 pt-4">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <History className="h-3.5 w-3.5" />
                Version History
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {revisions.map((r) => (
                  <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded bg-slate-50 px-3 py-1.5">
                    <span>
                      <strong>v{r.version}</strong> ({r.status}) — {r.changeNote || "Saved"} by {r.editedBy}
                    </span>
                    <span className="text-slate-400">{new Date(r.createdAt).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
      )}

      {/* Retrieval & Live AI Tester */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Search className="h-4 w-4 text-[#C94100]" />
            Test Connect AI &amp; RAG Retrieval
          </h2>
          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTestLocale("en")}
              className={`rounded-md px-2.5 py-1 ${testLocale === "en" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setTestLocale("ne")}
              className={`rounded-md px-2.5 py-1 ${testLocale === "ne" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"}`}
            >
              नेपाली
            </button>
          </div>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Try English, Nepali (e.g. सगरमाथा कहिले घुम्ने?), or mixed Nepali-English (e.g. booking kasari huncha?).
        </p>
        <form onSubmit={handleTest} className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={testQuery}
            onChange={(e) => setTestQuery(e.target.value)}
            placeholder="Ask any question to test retrieval and live Gemini AI..."
            className="min-w-[220px] flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={testing || !testQuery.trim()}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50"
          >
            {testing ? "Searching..." : "Retrieve Chunks"}
          </button>
          <button
            type="button"
            disabled={testingLive || !testQuery.trim()}
            onClick={() => void handleTestLiveAi()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C94100] px-4 py-2 text-sm font-semibold text-white hover:bg-[#AD3700] disabled:opacity-50"
          >
            <Bot className="h-4 w-4" />
            {testingLive ? "Asking AI..." : "Test Live AI Reply"}
          </button>
        </form>

        {liveReply && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span
                className={`rounded-full px-2.5 py-0.5 ${
                  liveReply.provider === "gemini-rag" || liveReply.provider === "claude-rag"
                    ? "bg-emerald-100 text-emerald-800"
                    : liveReply.provider === "connecting"
                      ? "bg-slate-200 text-slate-700"
                      : "bg-amber-100 text-amber-800"
                }`}
              >
                Provider: {liveReply.provider}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 ${
                  liveReply.vectors === "true" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"
                }`}
              >
                Vectors: {liveReply.vectors === "true" ? "Yes" : "No"}
              </span>
              {liveReply.detail && <span className="font-mono font-normal text-slate-600">{liveReply.detail}</span>}
              {liveReply.sources && <span className="font-normal text-slate-500">Sources: {liveReply.sources}</span>}
            </div>
            <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {liveReply.text || "Waiting for response..."}
            </p>
          </div>
        )}

        {testResult && (
          <div className="mt-4 space-y-2.5">
            <p className="text-xs text-slate-500">
              Vectors used: <strong>{testResult.usedVectors ? "Yes (Gemini embeddings)" : "No (lexical bilingual fallback)"}</strong> | Storage: {testResult.storageMode}
            </p>
            {testResult.chunks.map((c, i) => (
              <div key={`${c.docId}-${c.heading}-${i}`} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
                <div className="flex flex-wrap justify-between gap-2 font-semibold text-slate-800">
                  <span>
                    {c.docId} v{c.version} | {c.heading}
                  </span>
                  <span className="text-slate-500">score: {c.score.toFixed(3)}</span>
                </div>
                <p className="mt-1 line-clamp-3 text-slate-600">{c.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
