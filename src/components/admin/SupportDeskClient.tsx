"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, MessageSquare, Power, Send, Star, XCircle } from "lucide-react";

type ConvSummary = {
  id: string;
  visitorName: string;
  visitorEmail: string;
  locale: string;
  status: "QUEUED" | "ACTIVE" | "ENDED";
  assignedAgent: { id: string; name: string; isOnline: boolean } | null;
  rating: number | null;
  feedback: string;
  queuePosition: number;
  visitorTyping: boolean;
  createdAt: string;
  updatedAt: string;
  messages: {
    id: string;
    senderType: "VISITOR" | "AGENT" | "SYSTEM";
    senderName: string;
    body: string;
    createdAt: string;
  }[];
};

function fmtTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export function SupportDeskClient({ agentName }: { agentName: string }) {
  const [isOnline, setIsOnline] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [conversations, setConversations] = useState<ConvSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadQueue = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/support/queue", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { conversations: ConvSummary[] };
      setConversations(json.conversations || []);
    } catch {
      // Transient polling error
    }
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/admin/support/status", { cache: "no-store" });
        if (res.ok) {
          const json = (await res.json()) as { agent?: { isOnline: boolean } };
          setIsOnline(Boolean(json.agent?.isOnline));
        }
      } finally {
        setLoadingStatus(false);
      }
      await loadQueue();
    })();
  }, [loadQueue]);

  // Real-time queue polling every 2s + heartbeat if online
  useEffect(() => {
    const qTimer = setInterval(() => void loadQueue(), 2000);
    return () => clearInterval(qTimer);
  }, [loadQueue]);

  useEffect(() => {
    if (!isOnline) return;
    const hb = setInterval(() => {
      void fetch("/api/admin/support/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isOnline: true }),
      });
    }, 60_000);
    return () => clearInterval(hb);
  }, [isOnline]);

  const selected = conversations.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [selected?.messages.length, selected?.visitorTyping]);

  async function toggleOnline() {
    const next = !isOnline;
    setIsOnline(next);
    await fetch("/api/admin/support/status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isOnline: next }),
    });
  }

  async function acceptChat(id: string) {
    const res = await fetch(`/api/admin/support/conversations/${id}/accept`, { method: "POST" });
    if (res.ok) {
      setIsOnline(true);
      setSelectedId(id);
      await loadQueue();
    }
  }

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !draft.trim() || sending) return;
    setSending(true);
    try {
      const res = await fetch(`/api/admin/support/conversations/${selected.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft.trim() }),
      });
      if (res.ok) {
        setDraft("");
        await loadQueue();
      }
    } finally {
      setSending(false);
    }
  }

  function handleTyping(val: string) {
    setDraft(val);
    if (!selected || selected.status !== "ACTIVE") return;
    void fetch(`/api/admin/support/conversations/${selected.id}/typing`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isTyping: val.trim().length > 0 }),
    });
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      void fetch(`/api/admin/support/conversations/${selected.id}/typing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isTyping: false }),
      });
    }, 3000);
  }

  async function endChat(id: string) {
    const res = await fetch(`/api/admin/support/conversations/${id}/end`, { method: "POST" });
    if (res.ok) await loadQueue();
  }

  const queued = conversations.filter((c) => c.status === "QUEUED");
  const active = conversations.filter((c) => c.status === "ACTIVE");
  const ended = conversations.filter((c) => c.status === "ENDED");

  return (
    <div className="space-y-6">
      {/* Status banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <span className={`h-3 w-3 rounded-full ${isOnline ? "bg-emerald-500" : "bg-slate-300"}`} />
          <div>
            <p className="font-bold text-slate-900">
              {agentName}: {loadingStatus ? "Checking status..." : isOnline ? "Online and accepting chats" : "Offline"}
            </p>
            <p className="text-xs text-slate-500">
              Visitors only see an agent online when you explicitly switch this status on.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleOnline}
          disabled={loadingStatus}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
            isOnline
              ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
        >
          <Power className="h-4 w-4" />
          {isOnline ? "Go Offline" : "Go Online"}
        </button>
      </div>

      {/* Console grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Queue & conversations sidebar */}
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 flex items-center justify-between text-sm font-bold uppercase tracking-wider text-slate-500">
              <span>Waiting Queue</span>
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">{queued.length}</span>
            </h2>
            {queued.length === 0 ? (
              <p className="py-3 text-sm text-slate-400">No visitors waiting right now.</p>
            ) : (
              <div className="space-y-2.5">
                {queued.map((c) => (
                  <div key={c.id} className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {c.visitorName || "Visitor"}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {c.visitorEmail || `Queue #${c.queuePosition} | ${c.locale.toUpperCase()}`}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400">{fmtTime(c.createdAt)}</span>
                    </div>
                    {c.messages.length > 0 && (
                      <p className="mt-1.5 line-clamp-2 text-xs text-slate-700">
                        {c.messages[c.messages.length - 1]?.body}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => void acceptChat(c.id)}
                      className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#C94100] px-3 py-2 text-xs font-semibold text-white hover:bg-[#AD3700]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Accept conversation
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 flex items-center justify-between text-sm font-bold uppercase tracking-wider text-slate-500">
              <span>Active Chats</span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-800">{active.length}</span>
            </h2>
            {active.length === 0 ? (
              <p className="py-3 text-sm text-slate-400">No active conversations.</p>
            ) : (
              <div className="space-y-2">
                {active.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      selectedId === c.id ? "border-[#C94100] bg-orange-50/50" : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-slate-900">{c.visitorName || "Visitor"}</span>
                      <span className="text-[11px] text-emerald-700">Active</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {c.messages[c.messages.length - 1]?.body || "Connected"}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>

          {ended.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-slate-500">Recent Ended</h2>
              <div className="space-y-1.5">
                {ended.slice(0, 6).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                      selectedId === c.id ? "bg-slate-100 font-semibold" : "hover:bg-slate-50"
                    }`}
                  >
                    <span className="truncate text-slate-700">{c.visitorName || "Visitor"}</span>
                    {c.rating ? (
                      <span className="inline-flex items-center gap-0.5 text-amber-600">
                        <Star className="h-3 w-3 fill-current" />
                        {c.rating}
                      </span>
                    ) : (
                      <span className="text-slate-400">Ended</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Active conversation thread */}
        <div className="flex min-h-[520px] flex-col rounded-2xl border border-slate-200 bg-white lg:col-span-8">
          {!selected ? (
            <div className="flex flex-1 flex-col items-center justify-center p-10 text-center text-slate-400">
              <MessageSquare className="h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm font-medium text-slate-600">Select or accept a conversation to start replying.</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <h3 className="font-bold text-slate-900">{selected.visitorName || "Visitor"}</h3>
                  <p className="text-xs text-slate-500">
                    {selected.visitorEmail ? `${selected.visitorEmail} | ` : ""}
                    Status: {selected.status} | Language: {selected.locale.toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {selected.status === "QUEUED" && (
                    <button
                      type="button"
                      onClick={() => void acceptChat(selected.id)}
                      className="rounded-lg bg-[#C94100] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#AD3700]"
                    >
                      Accept
                    </button>
                  )}
                  {selected.status !== "ENDED" && (
                    <button
                      type="button"
                      onClick={() => void endChat(selected.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      End chat
                    </button>
                  )}
                </div>
              </div>

              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-5">
                {selected.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.senderType === "AGENT"
                        ? "items-end"
                        : m.senderType === "SYSTEM"
                          ? "items-center"
                          : "items-start"
                    }`}
                  >
                    {m.senderType === "SYSTEM" ? (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        {m.body}
                      </span>
                    ) : (
                      <div
                        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                          m.senderType === "AGENT"
                            ? "bg-[#C94100] text-white"
                            : "bg-slate-100 text-slate-900"
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.body}</p>
                        <p
                          className={`mt-1 text-[10px] ${
                            m.senderType === "AGENT" ? "text-white/75" : "text-slate-400"
                          }`}
                        >
                          {m.senderName} | {fmtTime(m.createdAt)}
                        </p>
                      </div>
                    )}
                  </div>
                ))}

                {selected.visitorTyping && (
                  <p className="text-xs italic text-slate-400">
                    {selected.visitorName || "Visitor"} is typing...
                  </p>
                )}

                {selected.rating && (
                  <div className="mx-auto mt-4 max-w-md rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs text-amber-900">
                    Visitor rating: <strong>{selected.rating}/5</strong>
                    {selected.feedback ? ` — "${selected.feedback}"` : ""}
                  </div>
                )}
              </div>

              {selected.status === "ACTIVE" ? (
                <form onSubmit={sendReply} className="flex items-center gap-2 border-t border-slate-200 p-4">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => handleTyping(e.target.value)}
                    placeholder={`Reply as ${agentName}...`}
                    className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-[#C94100] focus:outline-none focus:ring-2 focus:ring-orange-200"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || sending}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#C94100] text-white transition hover:bg-[#AD3700] disabled:opacity-50"
                    aria-label="Send reply"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              ) : (
                <div className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-center text-xs text-slate-500">
                  {selected.status === "QUEUED"
                    ? "Accept this conversation to send messages."
                    : "This conversation has ended."}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
