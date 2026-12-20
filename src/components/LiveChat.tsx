"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SUPPORT_FAQ_CATEGORIES, SUPPORT_FAQS, type FaqCategoryId } from "@/data/support-faq";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  siteName: string;
  supportEmail: string;
  phone: string;
  responseTime: string;
  whatsapp: string;
};

type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  time: string;
  error?: boolean;
};

const STORAGE_KEY = "connect_support_ai_history_v1";

const SUGGESTED_QUESTIONS_EN = [
  "What is Connect?",
  "How do guides get verified?",
  "Which payment methods work?",
  "When are the APK and iOS apps coming?",
];

const SUGGESTED_QUESTIONS_NE = [
  "What is Connect?",
  "How are local guides verified?",
  "Which payment methods are accepted?",
  "When will the Android APK launch?",
];

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Help & Support Panel (Knowledge Base + Streaming AI Assistant).
 * Opened strictly from the navbar "Help & Support" item (NO floating button).
 * Separate from "Talk with agent" (AgentChat.tsx).
 */
export function LiveChat({ locale }: Props) {
  const [status, setStatus] = useState<"closed" | "open" | "minimized">("closed");
  const [tab, setTab] = useState<"ai" | "faq">("ai");
  const [uiLang, setUiLang] = useState<Locale>(locale);
  const [faqCategory, setFaqCategory] = useState<"all" | FaqCategoryId>("all");
  const [faqQuery, setFaqQuery] = useState("");
  const [expandedFaq, setExpandedFaq] = useState<string | null>("gs-1");

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isNe = uiLang === "ne";

  useEffect(() => {
    setUiLang(locale);
  }, [locale]);

  // Broadcast open/closed state so Header highlights active button and ScrollToTop hides cleanly
  function emitPanelState(next: "closed" | "open" | "minimized") {
    window.dispatchEvent(
      new CustomEvent("connect:panel-state", { detail: { panel: next === "open" ? "support" : "none" } }),
    );
  }

  // Restore chat history for this browser session
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {}
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        text: "Hello. Welcome to Connect Help & Support. Ask me anything about Connect User, Connect Guide, verified local guides, payments, safety, or travelling in Nepal, or browse our FAQ tab.",
        time: nowTime(),
      },
    ]);
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
      } catch {}
    }
  }, [messages]);

  // Listen to navbar "Help & Support" trigger & mutual-exclusion close event
  useEffect(() => {
    const onOpen = () => {
      window.dispatchEvent(new CustomEvent("connect:close-agent"));
      setStatus("open");
      emitPanelState("open");
      window.setTimeout(() => inputRef.current?.focus(), 80);
    };
    const onClose = () => {
      setStatus((prev) => (prev === "closed" ? "closed" : "closed"));
    };
    window.addEventListener("connect:open-support", onOpen);
    window.addEventListener("connect:close-support", onClose);
    return () => {
      window.removeEventListener("connect:open-support", onOpen);
      window.removeEventListener("connect:close-support", onClose);
    };
  }, []);

  useEffect(() => {
    if (status === "open" && tab === "ai") {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, streaming, status, tab]);

  function closePanel() {
    setStatus("closed");
    emitPanelState("closed");
  }

  function minimizePanel() {
    setStatus("minimized");
    emitPanelState("minimized");
  }

  function switchToAgent() {
    closePanel();
    window.dispatchEvent(new CustomEvent("connect:open-agent"));
  }

  async function askAi(raw: string) {
    const text = raw.trim();
    if (!text || streaming) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", text, time: nowTime() };
    const assistantId = `a-${Date.now() + 1}`;
    const historySnapshot = [...messages, userMsg];

    setMessages([...historySnapshot, { id: assistantId, role: "assistant", text: "", time: nowTime() }]);
    setInput("");
    setStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: historySnapshot.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        throw new Error(errText || "Assistant error");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assembled = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assembled += decoder.decode(value, { stream: true });
        const snap = assembled;
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? { ...m, text: snap } : m)));
      }

      if (!assembled.trim()) {
        throw new Error("Empty response");
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                error: true,
                text: "Sorry, I could not get a response right now. Please try again in a moment, browse the FAQ tab, or click Talk with agent to reach our team.",
              }
            : m,
        ),
      );
    } finally {
      setStreaming(false);
    }
  }

  function resetChat() {
    const fresh: ChatMessage[] = [
      {
        id: `welcome-${Date.now()}`,
        role: "assistant",
        text: "Chat cleared. Ask me anything about Connect Nepal, guides, payments, safety, or travelling in Nepal.",
        time: nowTime(),
      },
    ];
    setMessages(fresh);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {}
  }

  const filteredFaqs = SUPPORT_FAQS.filter((f) => {
    const catMatch = faqCategory === "all" || f.category === faqCategory;
    if (!catMatch) return false;
    const q = faqQuery.trim().toLowerCase();
    if (!q) return true;
    return `${f.qEn} ${f.aEn} ${f.qNe} ${f.aNe}`.toLowerCase().includes(q);
  });

  if (status === "closed") return null;

  if (status === "minimized") {
    return (
      <div className="fixed bottom-4 right-4 z-[80] flex items-center gap-3 rounded-2xl border border-stone-200 bg-mountain px-4 py-2.5 text-white shadow-lift">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/connect-logo.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" />
        <button
          type="button"
          onClick={() => {
            setStatus("open");
            emitPanelState("open");
          }}
          className="text-sm font-semibold"
        >
          Help & Support
        </button>
        <button
          type="button"
          onClick={closePanel}
          aria-label="Close Help & Support"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const suggestions = isNe ? SUGGESTED_QUESTIONS_NE : SUGGESTED_QUESTIONS_EN;

  return (
    <div
      role="dialog"
      aria-label="Help & Support"
      className="fixed inset-0 z-[80] flex h-[100dvh] w-full flex-col overflow-hidden bg-white dark:bg-[#0F172A] sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[600px] sm:w-[410px] sm:rounded-2xl sm:border sm:border-stone-200 sm:shadow-lift dark:sm:border-slate-700"
    >
      {/* Header */}
      <div className="bg-mountain px-4 py-3 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/connect-logo.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
            <div>
              <p className="text-sm font-bold leading-tight text-white">{isNe ? "सहायता केन्द्र" : "Help & Support"}</p>
              <p className="text-[11px] text-slate-200">{isNe ? "AI सहायक र प्रश्नोत्तर" : "Knowledge Base and AI Assistant"}</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <div className="mr-1 inline-flex rounded-lg bg-white/10 p-0.5 text-[11px] font-semibold" role="group" aria-label="Language">
              <button
                type="button"
                onClick={() => setUiLang("en")}
                className={`rounded-md px-2 py-1 transition ${uiLang === "en" ? "bg-white text-mountain" : "text-slate-200 hover:text-white"}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setUiLang("ne")}
                className={`rounded-md px-2 py-1 transition ${uiLang === "ne" ? "bg-white text-mountain" : "text-slate-200 hover:text-white"}`}
              >
                ने
              </button>
            </div>
            <button
              type="button"
              onClick={minimizePanel}
              aria-label="Minimize Help & Support"
              className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white sm:inline-flex"
            >
              <span className="block h-0.5 w-3.5 rounded-full bg-current" />
            </button>
            <button
              type="button"
              onClick={closePanel}
              aria-label="Close Help & Support"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Two crisp tabs: AI Assistant | FAQ */}
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-white/10 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("ai")}
            className={`rounded-lg py-1.5 transition ${tab === "ai" ? "bg-white text-mountain" : "text-slate-200 hover:text-white"}`}
          >
            {isNe ? "AI सहायक" : "AI Assistant"}
          </button>
          <button
            type="button"
            onClick={() => setTab("faq")}
            className={`rounded-lg py-1.5 transition ${tab === "faq" ? "bg-white text-mountain" : "text-slate-200 hover:text-white"}`}
          >
            {isNe ? "प्रश्नोत्तर (FAQ)" : `FAQ (${SUPPORT_FAQS.length})`}
          </button>
        </div>
      </div>

      {/* AI Assistant Tab */}
      {tab === "ai" && (
        <div className="flex flex-1 flex-col overflow-hidden bg-stone-50 dark:bg-[#0B1322]">
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[86%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "rounded-br-sm bg-[#C94100] text-white"
                      : m.error
                        ? "rounded-bl-sm border border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
                        : "rounded-bl-sm border border-stone-200 bg-white text-stone-900 dark:border-slate-700 dark:bg-[#101C30] dark:text-slate-100"
                  }`}
                >
                  {m.text || (
                    <span className="inline-flex items-center gap-1 py-1">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-500 [animation-delay:-0.2s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-500 [animation-delay:-0.1s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-500" />
                    </span>
                  )}
                </div>
                <span className="mt-1 px-1 text-[11px] font-medium text-stone-500 dark:text-slate-400">{m.time}</span>
              </div>
            ))}

            {/* Tappable suggested questions at the start */}
            {messages.length <= 1 && !streaming && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => askAi(q)}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-left text-xs font-semibold text-mountain transition hover:border-brand hover:text-brand-deeper dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-stone-200 bg-white px-3.5 py-2 text-[11px] dark:border-slate-800 dark:bg-[#0F172A]">
            <button type="button" onClick={switchToAgent} className="font-semibold text-brand-deeper hover:underline dark:text-orange-300">
              {isNe ? "मानिससँग कुरा गर्न Talk with agent खोल्नुहोस्" : "Prefer a person? Talk with agent"}
            </button>
            {messages.length > 1 && (
              <button type="button" onClick={resetChat} className="font-medium text-stone-500 hover:text-mountain dark:text-slate-400">
                {isNe ? "रिसेट" : "Clear"}
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              askAi(input);
            }}
            className="flex items-center gap-2 border-t border-stone-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Connect or travel in Nepal..."
              aria-label="Ask Help & Support AI"
              className="min-h-[44px] flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 text-base text-stone-900 placeholder:text-stone-500 focus:border-brand focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400"
            />
            <button
              type="submit"
              disabled={!input.trim() || streaming}
              aria-label="Send question"
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#C94100] text-white transition hover:bg-[#AD3700] disabled:opacity-45"
            >
              <Icon name="send" className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Categorized FAQ Tab (7 exact categories) */}
      {tab === "faq" && (
        <div className="flex flex-1 flex-col overflow-hidden bg-stone-50 dark:bg-[#0B1322]">
          <div className="border-b border-stone-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="relative">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder={isNe ? "प्रश्न खोज्नुहोस्..." : "Search FAQ..."}
                className="min-h-[40px] w-full rounded-xl border border-stone-200 bg-stone-50 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-500 focus:border-brand focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
              <button
                type="button"
                onClick={() => setFaqCategory("all")}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  faqCategory === "all"
                    ? "bg-mountain text-white dark:bg-brand"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {isNe ? "सबै" : "All"}
              </button>
              {SUPPORT_FAQ_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFaqCategory(c.id)}
                  className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    faqCategory === c.id
                      ? "bg-mountain text-white dark:bg-brand"
                      : "bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {isNe ? c.labelNe : c.labelEn}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
            {filteredFaqs.length === 0 ? (
              <div className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-ink-soft dark:border-slate-700 dark:bg-[#101C30]">
                {isNe ? "कुनै प्रश्न भेटिएन। AI सहायकमा सोध्नुहोस्।" : "No matching FAQ found. Try asking the AI Assistant."}
              </div>
            ) : (
              filteredFaqs.map((item) => {
                const open = expandedFaq === item.id;
                const catObj = SUPPORT_FAQ_CATEGORIES.find((c) => c.id === item.category);
                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-xl border border-stone-200 bg-white dark:border-slate-800 dark:bg-[#101C30]"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(open ? null : item.id)}
                      aria-expanded={open}
                      className="flex w-full items-start justify-between gap-3 px-3.5 py-3 text-left text-[13px] font-semibold leading-snug text-mountain hover:bg-stone-50 dark:text-white dark:hover:bg-slate-800/60"
                    >
                      <span>
                        <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-brand-deeper dark:text-orange-300">
                          {isNe ? catObj?.labelNe : catObj?.labelEn}
                        </span>
                        {isNe ? item.qNe : item.qEn}
                      </span>
                      <span className={`mt-1 shrink-0 text-stone-400 transition-transform ${open ? "rotate-180" : ""}`}>
                        <Icon name="chevron" className="h-4 w-4" />
                      </span>
                    </button>
                    {open && (
                      <div className="border-t border-stone-100 bg-stone-50/70 px-3.5 py-3 text-xs leading-relaxed text-stone-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
                        {isNe ? item.aNe : item.aEn}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-stone-200 bg-white px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-[#0F172A]">
            <Link href={href(locale, "/help")} onClick={closePanel} className="font-semibold text-mountain underline underline-offset-2 dark:text-slate-200">
              {isNe ? "पूरा सहायता पृष्ठ" : "Full Help page"}
            </Link>
            <button
              type="button"
              onClick={switchToAgent}
              className="rounded-lg bg-mountain px-3 py-1.5 font-semibold text-white transition hover:bg-[#C94100] dark:bg-[#C94100]"
            >
              {isNe ? "एजेन्टसँग कुरा" : "Talk with agent"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
