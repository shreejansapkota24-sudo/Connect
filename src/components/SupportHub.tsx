"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  ChevronDown,
  Clock,
  Headphones,
  HelpCircle,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  Minus,
  RotateCcw,
  Search,
  Send,
  Star,
  UserCheck,
  WifiOff,
  X,
} from "lucide-react";
import { CONNECT_AI_SUGGESTIONS, CONNECT_AI_WELCOME } from "@/data/connect-knowledge";
import { SUPPORT_FAQ_CATEGORIES, SUPPORT_FAQS } from "@/data/support-faq";
import { href, pick, type Locale } from "@/lib/i18n";

type HubTab = "ai" | "faq" | "agent";

type AiMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  time: string;
  sources?: string[];
};

type AgentDTO = {
  id: string;
  name: string;
  avatarUrl: string;
  isOnline: boolean;
};

type LiveMessage = {
  id: string;
  senderType: "VISITOR" | "AGENT" | "SYSTEM";
  senderName: string;
  body: string;
  deliveredAt?: string;
  createdAt: string;
  pending?: boolean;
};

type LiveConversation = {
  id: string;
  status: "QUEUED" | "ACTIVE" | "ENDED";
  assignedAgent: AgentDTO | null;
  rating: number | null;
  feedback: string;
  queuePosition: number;
  onlineAgentCount: number;
  agentTyping: boolean;
  messages: LiveMessage[];
  endedBy?: string;
};

type PrevConversation = {
  id: string;
  status: "QUEUED" | "ACTIVE" | "ENDED";
  assignedAgentName: string | null;
  lastMessage: string;
  messageCount: number;
  rating: number | null;
  createdAt: string;
};

type Props = {
  locale: Locale;
  siteName: string;
  supportEmail: string;
  phone: string;
  responseTime: string;
};

const VISITOR_KEY = "connect_support_visitor_id_v1";
const CONV_KEY = "connect_support_active_conv_v1";
const AI_HIST_KEY = "connect_support_ai_hist_v1";

function nowClock() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function fmtIsoTime(iso: string) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function getOrCreateVisitorId(): string {
  try {
    const existing = localStorage.getItem(VISITOR_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_KEY, generated);
    return generated;
  } catch {
    return `v_${Date.now().toString(36)}`;
  }
}

export function SupportHub({ locale: initialLocale, siteName, supportEmail, phone, responseTime }: Props) {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [tab, setTab] = useState<HubTab>("ai");
  const [lang, setLang] = useState<Locale>(initialLocale);

  // Sync panel state with Navbar & ScrollToTop
  useEffect(() => {
    const panelState = !open || minimized ? "none" : tab === "agent" ? "agent" : "support";
    window.dispatchEvent(new CustomEvent("connect:panel-state", { detail: { panel: panelState } }));
  }, [open, minimized, tab]);

  // Keep local lang synced when route locale changes
  useEffect(() => {
    setLang(initialLocale);
  }, [initialLocale]);

  // ── Tab 1: AI Assistant state ──
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);
  const [aiInput, setAiInput] = useState("");
  const [aiStreaming, setAiStreaming] = useState(false);
  const [aiError, setAiError] = useState("");
  const aiScrollRef = useRef<HTMLDivElement>(null);

  // Initialise welcome message / restore session history
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(AI_HIST_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AiMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAiMessages(parsed);
          return;
        }
      }
    } catch {
      // Ignore storage error
    }
    setAiMessages([
      {
        id: "welcome",
        role: "assistant",
        text: CONNECT_AI_WELCOME[lang],
        time: nowClock(),
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update welcome text when user flips language before sending any messages
  useEffect(() => {
    setAiMessages((prev) => {
      if (prev.length === 1 && prev[0].id === "welcome") {
        return [{ ...prev[0], text: CONNECT_AI_WELCOME[lang] }];
      }
      return prev;
    });
  }, [lang]);

  useEffect(() => {
    if (aiMessages.length > 1) {
      try {
        sessionStorage.setItem(AI_HIST_KEY, JSON.stringify(aiMessages.slice(-24)));
      } catch {
        // Ignore storage error
      }
    }
    if (aiScrollRef.current && tab === "ai" && open && !minimized) {
      aiScrollRef.current.scrollTop = aiScrollRef.current.scrollHeight;
    }
  }, [aiMessages, aiStreaming, tab, open, minimized]);

  // ── Tab 2: FAQ state ──
  const [faqQuery, setFaqQuery] = useState("");
  const [faqCat, setFaqCat] = useState<string>("all");
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return SUPPORT_FAQS.filter((f) => {
      const catMatch = faqCat === "all" || f.category === faqCat;
      if (!catMatch) return false;
      if (!q) return true;
      return `${f.qEn} ${f.qNe} ${f.aEn} ${f.aNe}`.toLowerCase().includes(q);
    });
  }, [faqQuery, faqCat]);

  // ── Tab 3: Genuine Human-Agent state ──
  const [visitorId, setVisitorId] = useState("");
  const [liveConv, setLiveConv] = useState<LiveConversation | null>(null);
  const [prevConvs, setPrevConvs] = useState<PrevConversation[]>([]);
  const [showPrev, setShowPrev] = useState(false);
  const [onlineAgentCount, setOnlineAgentCount] = useState<number>(0);
  const [connecting, setConnecting] = useState(false);
  const [streamState, setStreamState] = useState<"idle" | "connected" | "reconnecting">("idle");
  const [agentJoinedNotice, setAgentJoinedNotice] = useState<string>("");
  const [agentInput, setAgentInput] = useState("");
  const [sendingAgentMsg, setSendingAgentMsg] = useState(false);
  const [ratingVal, setRatingVal] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSaved, setFeedbackSaved] = useState(false);
  const agentScrollRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevStatusRef = useRef<string | null>(null);

  useEffect(() => {
    const vid = getOrCreateVisitorId();
    setVisitorId(vid);
  }, []);

  const loadVisitorHistory = useCallback(async (vid: string) => {
    if (!vid) return;
    try {
      const res = await fetch(`/api/support/conversations?visitorId=${encodeURIComponent(vid)}`, { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { conversations: PrevConversation[]; onlineAgentCount: number };
      setPrevConvs(json.conversations || []);
      setOnlineAgentCount(typeof json.onlineAgentCount === "number" ? json.onlineAgentCount : 0);
    } catch {
      // Ignore network hiccup
    }
  }, []);

  // Initiate a REAL queued human-support conversation (never fakes an agent)
  const startHumanSupport = useCallback(
    async (forceNew = false) => {
      const vid = visitorId || getOrCreateVisitorId();
      if (!vid) return;
      setConnecting(true);
      setFeedbackSaved(false);
      setRatingVal(0);
      setFeedbackText("");
      setAgentJoinedNotice("");
      try {
        // Restore active session if not forcing new
        if (!forceNew) {
          const savedId = sessionStorage.getItem(CONV_KEY);
          if (savedId) {
            const res = await fetch(`/api/support/conversations/${encodeURIComponent(savedId)}?visitorId=${encodeURIComponent(vid)}`, { cache: "no-store" });
            if (res.ok) {
              const json = (await res.json()) as { conversation: LiveConversation };
              if (json.conversation && json.conversation.status !== "ENDED") {
                setLiveConv(json.conversation);
                setOnlineAgentCount(json.conversation.onlineAgentCount);
                prevStatusRef.current = json.conversation.status;
                return;
              }
            }
          }
        }

        const res = await fetch("/api/support/conversations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visitorId: vid,
            locale: lang,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as { conversation: LiveConversation; onlineAgentCount: number };
          setLiveConv(json.conversation);
          setOnlineAgentCount(json.onlineAgentCount);
          prevStatusRef.current = json.conversation.status;
          try {
            sessionStorage.setItem(CONV_KEY, json.conversation.id);
          } catch {
            // Ignore storage error
          }
          void loadVisitorHistory(vid);
        }
      } finally {
        setConnecting(false);
      }
    },
    [visitorId, lang, loadVisitorHistory],
  );

  // Subscribe to real-time SSE stream whenever a live conversation exists and is not ended
  useEffect(() => {
    if (!liveConv || !visitorId || liveConv.status === "ENDED") {
      setStreamState("idle");
      return;
    }

    const url = `/api/support/conversations/${encodeURIComponent(liveConv.id)}/stream?visitorId=${encodeURIComponent(visitorId)}`;
    const es = new EventSource(url);

    es.onopen = () => {
      setStreamState("connected");
    };

    es.addEventListener("state", (evt) => {
      try {
        const next = JSON.parse((evt as MessageEvent).data) as LiveConversation;
        if (prevStatusRef.current === "QUEUED" && next.status === "ACTIVE" && next.assignedAgent?.name) {
          setAgentJoinedNotice(
            lang === "ne"
              ? `${next.assignedAgent.name} जोडिनुभएको छ।`
              : `${next.assignedAgent.name} has joined the conversation.`,
          );
        }
        prevStatusRef.current = next.status;
        setLiveConv(next);
        setOnlineAgentCount(next.onlineAgentCount);
        setStreamState("connected");
        if (next.status === "ENDED") {
          void loadVisitorHistory(visitorId);
        }
      } catch {
        // Ignore malformed SSE payload
      }
    });

    es.onerror = () => {
      setStreamState("reconnecting");
    };

    return () => {
      es.close();
    };
  }, [liveConv?.id, liveConv?.status, visitorId, lang, loadVisitorHistory]);

  // Auto-scroll live chat thread
  useEffect(() => {
    if (agentScrollRef.current && tab === "agent" && open && !minimized) {
      agentScrollRef.current.scrollTop = agentScrollRef.current.scrollHeight;
    }
  }, [liveConv?.messages.length, liveConv?.agentTyping, tab, open, minimized]);

  // Global navbar / button triggers
  useEffect(() => {
    const openSupport = () => {
      setOpen(true);
      setMinimized(false);
      setTab("ai");
    };
    const openAgent = () => {
      setOpen(true);
      setMinimized(false);
      setTab("agent");
      void loadVisitorHistory(visitorId || getOrCreateVisitorId());
      if (!liveConv || liveConv.status === "ENDED") {
        void startHumanSupport(false);
      }
    };
    window.addEventListener("connect:open-support", openSupport);
    window.addEventListener("connect:open-agent", openAgent);
    return () => {
      window.removeEventListener("connect:open-support", openSupport);
      window.removeEventListener("connect:open-agent", openAgent);
    };
  }, [liveConv, visitorId, startHumanSupport, loadVisitorHistory]);

  // Switch tab handler (auto-creates genuine queue request when user switches to Human Agent)
  function selectTab(next: HubTab) {
    setTab(next);
    if (next === "agent") {
      const vid = visitorId || getOrCreateVisitorId();
      void loadVisitorHistory(vid);
      if (!liveConv) {
        void startHumanSupport(false);
      }
    }
  }

  // Send AI Assistant prompt with streaming response
  async function sendAiPrompt(raw: string) {
    const prompt = raw.trim();
    if (!prompt || aiStreaming) return;
    setAiError("");
    setAiInput("");

    const userMsg: AiMessage = { id: `u-${Date.now()}`, role: "user", text: prompt, time: nowClock() };
    const botId = `a-${Date.now() + 1}`;
    const placeholder: AiMessage = { id: botId, role: "assistant", text: "", time: nowClock() };

    const historyPayload = aiMessages
      .filter((m) => m.id !== "welcome" && m.text.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));
    setAiMessages((prev) => [...prev, userMsg, placeholder]);
    setAiStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt, history: historyPayload, locale: lang }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        throw new Error(errText || "Assistant unavailable");
      }

      const rawSources = res.headers.get("X-Connect-AI-Sources") || "";
      const sources = rawSources ? rawSources.split(",").map((s) => s.trim()).filter(Boolean) : [];
      if (sources.length > 0) {
        setAiMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, sources } : m)));
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setAiMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, text: acc } : m)));
      }
    } catch {
      setAiError(
        lang === "ne"
          ? "सहायक अहिले उपलब्ध छैन। कृपया फेरि प्रयास गर्नुहोस् वा मानव एजेन्ट ट्याब प्रयोग गर्नुहोस्।"
          : "Assistant is temporarily unavailable. Please try again or switch to the Human Agent tab.",
      );
      setAiMessages((prev) => prev.filter((m) => m.id !== botId));
    } finally {
      setAiStreaming(false);
    }
  }

  function clearAiHistory() {
    const fresh: AiMessage[] = [{ id: "welcome", role: "assistant", text: CONNECT_AI_WELCOME[lang], time: nowClock() }];
    setAiMessages(fresh);
    setAiError("");
    try {
      sessionStorage.removeItem(AI_HIST_KEY);
    } catch {
      // Ignore
    }
  }

  // Send message to genuine human-support queue / active agent
  async function sendAgentMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = agentInput.trim();
    if (!text || !liveConv || liveConv.status === "ENDED" || sendingAgentMsg) return;

    const vid = visitorId || getOrCreateVisitorId();
    const tempId = `tmp-${Date.now()}`;
    setAgentInput("");
    setSendingAgentMsg(true);

    setLiveConv((prev) =>
      prev
        ? {
            ...prev,
            messages: [
              ...prev.messages,
              {
                id: tempId,
                senderType: "VISITOR",
                senderName: "You",
                body: text,
                createdAt: new Date().toISOString(),
                pending: true,
              },
            ],
          }
        : prev,
    );

    try {
      const res = await fetch(`/api/support/conversations/${encodeURIComponent(liveConv.id)}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId: vid, body: text }),
      });
      if (res.ok) {
        const json = (await res.json()) as { message: LiveMessage };
        setLiveConv((prev) =>
          prev
            ? {
                ...prev,
                messages: prev.messages.map((m) => (m.id === tempId ? json.message : m)),
              }
            : prev,
        );
      }
    } finally {
      setSendingAgentMsg(false);
    }
  }

  function onAgentInputChange(val: string) {
    setAgentInput(val);
    if (!liveConv || liveConv.status === "ENDED" || !visitorId) return;
    void fetch(`/api/support/conversations/${encodeURIComponent(liveConv.id)}/typing`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId, isTyping: val.trim().length > 0 }),
    });
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      void fetch(`/api/support/conversations/${encodeURIComponent(liveConv.id)}/typing`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitorId, isTyping: false }),
      });
    }, 3000);
  }

  async function endLiveChat() {
    if (!liveConv || !visitorId) return;
    const res = await fetch(`/api/support/conversations/${encodeURIComponent(liveConv.id)}/end`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId }),
    });
    if (res.ok) {
      const json = (await res.json()) as { conversation: LiveConversation };
      setLiveConv(json.conversation);
      void loadVisitorHistory(visitorId);
    }
  }

  async function submitRating(e: React.FormEvent) {
    e.preventDefault();
    if (!liveConv || !visitorId || ratingVal < 1) return;
    const res = await fetch(`/api/support/conversations/${encodeURIComponent(liveConv.id)}/rating`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId, rating: ratingVal, feedback: feedbackText }),
    });
    if (res.ok) {
      setFeedbackSaved(true);
      void loadVisitorHistory(visitorId);
    }
  }

  async function openPrevConversation(id: string) {
    if (!visitorId) return;
    const res = await fetch(`/api/support/conversations/${encodeURIComponent(id)}?visitorId=${encodeURIComponent(visitorId)}`, { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as { conversation: LiveConversation };
      setLiveConv(json.conversation);
      prevStatusRef.current = json.conversation.status;
      setShowPrev(false);
    }
  }

  const isNe = lang === "ne";

  return (
    <>
      {/* Floating Connect-branded support button (bottom-right, hides when panel open) */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setMinimized(false);
          }}
          aria-label={isNe ? "सहायता र च्याट खोल्नुहोस्" : "Need help? Chat with us"}
          className="group fixed bottom-5 right-5 z-50 flex h-14 items-center gap-0 overflow-hidden rounded-full bg-[#C94100] pl-2 pr-2 text-white shadow-[0_14px_34px_-10px_rgba(201,65,0,0.65)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#AD3700] hover:gap-2.5 hover:pr-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/connect-logo.png" alt="" className="h-full w-full object-contain" />
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#C94100] bg-emerald-400" aria-hidden="true" />
          </span>
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-all duration-300 ease-out group-hover:max-w-[200px] group-hover:opacity-100 group-focus-visible:max-w-[200px] group-focus-visible:opacity-100">
            {isNe ? "सहयोग चाहिन्छ? कुरा गर्नुहोस्" : "Need help? Chat with us"}
          </span>
        </button>
      )}

      {/* Minimized bar */}
      {open && minimized && (
        <button
          type="button"
          onClick={() => setMinimized(false)}
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl border border-white/15 bg-mountain px-4 py-3 text-white shadow-lift transition hover:bg-mountain-deep"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/connect-logo.png" alt="" className="h-full w-full object-contain" />
          </span>
          <span className="text-left">
            <span className="block text-sm font-bold leading-tight">{siteName} Support</span>
            <span className="block text-[11px] text-slate-300">
              {tab === "agent" && liveConv?.status === "ACTIVE" && liveConv.assignedAgent
                ? `${liveConv.assignedAgent.name} connected`
                : isNe
                  ? "फेरि खोल्न ट्याप गर्नुहोस्"
                  : "Click to expand"}
            </span>
          </span>
        </button>
      )}

      {/* Main unified Help & Support dialog */}
      {open && !minimized && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label="Connect Help & Support"
          className={`fixed z-50 flex flex-col overflow-hidden border border-stone-200 bg-white shadow-[0_28px_80px_-20px_rgba(15,34,61,0.35)] transition-all duration-200 dark:border-slate-700 dark:bg-[#0B1322] ${
            maximized
              ? "inset-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(86dvh,780px)] sm:w-[min(760px,calc(100vw-2.5rem))] sm:rounded-3xl"
              : "inset-0 sm:inset-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100dvh-2.5rem))] sm:w-[420px] sm:rounded-3xl"
          }`}
        >
          {/* Header */}
          <div className="shrink-0 bg-mountain px-4 py-3.5 text-white">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/connect-logo.png" alt="Connect" className="h-full w-full object-contain" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold leading-tight !text-white">
                    {isNe ? `${siteName} सहायता केन्द्र` : `${siteName} Support`}
                  </h2>
                  <p className="truncate text-[11px] text-slate-300">
                    {tab === "ai"
                      ? isNe
                        ? "Connect AI सहायक"
                        : "Connect AI assistant"
                      : tab === "faq"
                        ? isNe
                          ? `${SUPPORT_FAQS.length} वर्गीकृत प्रश्नोत्तर`
                          : `${SUPPORT_FAQS.length} categorised FAQs`
                        : liveConv?.status === "ACTIVE" && liveConv.assignedAgent
                          ? `${liveConv.assignedAgent.name} | ${liveConv.assignedAgent.isOnline ? "Online" : "Reconnecting"}`
                          : isNe
                            ? "मानव सहयोग कतार"
                            : "Human support queue"}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {/* Language toggle */}
                <button
                  type="button"
                  onClick={() => setLang(lang === "en" ? "ne" : "en")}
                  className="mr-1 rounded-lg border border-white/20 bg-white/10 px-2 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
                  aria-label="Switch support language"
                >
                  {lang === "en" ? "नेपाली" : "EN"}
                </button>
                <button
                  type="button"
                  onClick={() => setMinimized(true)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white"
                  aria-label="Minimize support panel"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMaximized((v) => !v)}
                  className="hidden h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white sm:inline-flex"
                  aria-label={maximized ? "Restore panel size" : "Maximize panel"}
                >
                  {maximized ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setMinimized(false);
                  }}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15 hover:text-white"
                  aria-label="Close support panel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 3-Tab navigation */}
            <div role="tablist" aria-label="Support sections" className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-white/10 p-1">
              {(
                [
                  { id: "ai", icon: Bot, en: "AI Assistant", ne: "AI सहायक" },
                  { id: "faq", icon: HelpCircle, en: "FAQ", ne: "प्रश्नोत्तर" },
                  { id: "agent", icon: Headphones, en: "Human Agent", ne: "मानव एजेन्ट" },
                ] as const
              ).map((item) => {
                const active = tab === item.id;
                const TabIcon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectTab(item.id)}
                    className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                      active ? "bg-white text-mountain shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <TabIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{isNe ? item.ne : item.en}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ───────── TAB 1: AI ASSISTANT ───────── */}
          {tab === "ai" && (
            <div className="flex min-h-0 flex-1 flex-col">
              <div ref={aiScrollRef} className="flex-1 space-y-3 overflow-y-auto bg-cream/50 p-4 dark:bg-[#0B1322]">
                {aiMessages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        m.role === "user"
                          ? "rounded-br-sm bg-[#C94100] text-white"
                          : "rounded-bl-sm border border-stone-200 bg-white text-stone-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">
                        {m.text || (
                          <span className="inline-flex items-center gap-1 py-0.5" aria-label="Typing">
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:0.15s]" />
                            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:0.3s]" />
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="mt-1 flex flex-wrap items-center gap-1.5 px-1 text-[10px] text-ink-mute">
                      <span>{m.time}</span>
                      {m.role === "assistant" && m.sources && m.sources.length > 0 && (
                        <span className="inline-flex flex-wrap gap-1">
                          {m.sources.slice(0, 3).map((src) => (
                            <span
                              key={src}
                              className="rounded bg-stone-200/70 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-stone-600 dark:bg-slate-800 dark:text-slate-300"
                            >
                              {src}
                            </span>
                          ))}
                        </span>
                      )}
                    </span>
                  </div>
                ))}

                {/* Suggested questions shown at start of chat */}
                {aiMessages.length <= 1 && (
                  <div className="pt-2">
                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-mute">
                      {isNe ? "सुझाइएका प्रश्नहरू" : "Suggested questions"}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {CONNECT_AI_SUGGESTIONS[lang].map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendAiPrompt(q)}
                          className="rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-mountain transition hover:border-brand hover:bg-brand-soft hover:text-brand-deeper dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {aiError && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                    {aiError}
                  </div>
                )}

                {aiMessages.length > 2 && !aiStreaming && (
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={clearAiHistory}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-mute hover:text-mountain dark:hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {isNe ? "च्याट रिसेट" : "Reset chat"}
                    </button>
                    <button
                      type="button"
                      onClick={() => selectTab("agent")}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-deeper hover:underline dark:text-orange-300"
                    >
                      <Headphones className="h-3 w-3" />
                      {isNe ? "मानव एजेन्टसँग कुरा" : "Talk with a Human Agent"}
                    </button>
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendAiPrompt(aiInput);
                }}
                className="flex shrink-0 items-center gap-2 border-t border-stone-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0B1322]"
              >
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder={isNe ? "Connect बारे प्रश्न सोध्नुहोस्..." : "Ask anything about Connect..."}
                  aria-label={isNe ? "AI सहायकलाई सन्देश" : "Message Connect AI assistant"}
                  className="field min-h-[42px] flex-1 !rounded-xl !py-2 !text-sm"
                />
                <button
                  type="submit"
                  disabled={!aiInput.trim() || aiStreaming}
                  aria-label="Send message"
                  className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#C94100] text-white transition hover:bg-[#AD3700] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* ───────── TAB 2: FAQ ───────── */}
          {tab === "faq" && (
            <div className="flex min-h-0 flex-1 flex-col bg-cream/50 dark:bg-[#0B1322]">
              <div className="shrink-0 space-y-2.5 border-b border-stone-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0B1322]">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    type="search"
                    value={faqQuery}
                    onChange={(e) => setFaqQuery(e.target.value)}
                    placeholder={isNe ? "प्रश्न खोज्नुहोस्..." : "Search FAQs..."}
                    className="field min-h-[40px] !rounded-xl !py-2 !pl-9 !text-sm"
                  />
                </div>
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                  <button
                    type="button"
                    onClick={() => setFaqCat("all")}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      faqCat === "all" ? "bg-mountain text-white dark:bg-brand" : "bg-stone-100 text-stone-700 dark:bg-slate-800 dark:text-slate-200"
                    }`}
                  >
                    {isNe ? "सबै" : "All"}
                  </button>
                  {SUPPORT_FAQ_CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setFaqCat(c.id)}
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        faqCat === c.id ? "bg-mountain text-white dark:bg-brand" : "bg-stone-100 text-stone-700 dark:bg-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {pick(lang, c.labelEn, c.labelNe)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
                {filteredFaqs.length === 0 ? (
                  <p className="rounded-xl bg-white p-5 text-center text-xs text-ink-soft dark:bg-slate-900">
                    {isNe ? "कुनै उत्तर भेटिएन। मानव एजेन्टसँग सोध्नुहोस्।" : "No matching answers found. Try another keyword or ask a human agent."}
                  </p>
                ) : (
                  filteredFaqs.map((f) => {
                    const expanded = openFaqId === f.id;
                    return (
                      <div key={f.id} className="rounded-xl border border-stone-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setOpenFaqId(expanded ? null : f.id)}
                          className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-left text-xs font-semibold text-mountain dark:text-white"
                        >
                          <span>{pick(lang, f.qEn, f.qNe)}</span>
                          <ChevronDown className={`h-4 w-4 shrink-0 text-brand transition-transform ${expanded ? "rotate-180" : ""}`} />
                        </button>
                        {expanded && (
                          <p className="border-t border-stone-100 px-3.5 pb-3 pt-2.5 text-xs leading-relaxed text-ink-soft dark:border-slate-800">
                            {pick(lang, f.aEn, f.aNe)}
                          </p>
                        )}
                      </div>
                    );
                  })
                )}

                <div className="mt-4 rounded-xl border border-brand/25 bg-brand-soft p-3.5 text-center dark:border-brand/30 dark:bg-slate-900">
                  <p className="text-xs font-semibold text-mountain dark:text-white">
                    {isNe ? "अझै उत्तर भेटिएन?" : "Still need help?"}
                  </p>
                  <button
                    type="button"
                    onClick={() => selectTab("agent")}
                    className="btn btn-primary mt-2.5 !min-h-[38px] !px-4 !py-1.5 !text-xs"
                  >
                    <Headphones className="h-3.5 w-3.5" />
                    {isNe ? "मानव एजेन्टसँग कुरा गर्नुहोस्" : "Talk with a Human Agent"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ───────── TAB 3: GENUINE HUMAN AGENT SUPPORT ───────── */}
          {tab === "agent" && (
            <div className="flex min-h-0 flex-1 flex-col">
              {/* Sub-header showing real queue / assigned agent status (NEVER fakes an agent) */}
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-stone-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#0E182B]">
                {liveConv?.status === "ACTIVE" && liveConv.assignedAgent ? (
                  <div className="flex min-w-0 items-center gap-2.5">
                    {liveConv.assignedAgent.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={liveConv.assignedAgent.avatarUrl} alt={liveConv.assignedAgent.name} className="h-8 w-8 rounded-full object-cover" />
                    ) : (
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mountain text-xs font-bold text-white">
                        {liveConv.assignedAgent.name.slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-mountain dark:text-white">{liveConv.assignedAgent.name}</p>
                      <p className="flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                        <span className={`h-1.5 w-1.5 rounded-full ${liveConv.assignedAgent.isOnline ? "bg-emerald-500" : "bg-amber-500"}`} />
                        {liveConv.assignedAgent.isOnline
                          ? isNe
                            ? "अनलाइन"
                            : "Online"
                          : isNe
                            ? "पुनः जडान हुँदै..."
                            : "Away / Reconnecting"}
                      </p>
                    </div>
                  </div>
                ) : liveConv?.status === "QUEUED" ? (
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>
                      {onlineAgentCount > 0
                        ? isNe
                          ? `कतार स्थान #${liveConv.queuePosition}`
                          : `Waiting in queue (#${liveConv.queuePosition})`
                        : isNe
                          ? "अहिले कुनै एजेन्ट अनलाइन छैनन्"
                          : "No agent currently online"}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-xs font-medium text-ink-mute">
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>{connecting ? (isNe ? "जडान हुँदैछ..." : "Connecting...") : isNe ? "मानव सहयोग" : "Human support"}</span>
                  </div>
                )}

                <div className="flex shrink-0 items-center gap-1.5">
                  {streamState === "reconnecting" && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                      <WifiOff className="h-3 w-3" />
                      Reconnecting
                    </span>
                  )}
                  {prevConvs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowPrev((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2 py-1 text-[10px] font-semibold text-stone-700 hover:bg-stone-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Clock className="h-3 w-3" />
                      {isNe ? "अघिल्ला" : "History"}
                    </button>
                  )}
                  {liveConv && liveConv.status !== "ENDED" && (
                    <button
                      type="button"
                      onClick={() => void endLiveChat()}
                      className="rounded-lg border border-stone-200 px-2 py-1 text-[10px] font-semibold text-red-600 hover:bg-red-50 dark:border-slate-700 dark:text-red-400"
                    >
                      {isNe ? "अन्त्य" : "End"}
                    </button>
                  )}
                </div>
              </div>

              {/* Previous conversations drawer */}
              {showPrev ? (
                <div className="flex-1 space-y-2 overflow-y-auto bg-cream/50 p-4 dark:bg-[#0B1322]">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-ink-mute">
                      {isNe ? "अघिल्ला कुराकानी" : "Previous conversations"}
                    </h3>
                    <button type="button" onClick={() => setShowPrev(false)} className="text-xs font-semibold text-brand-deeper">
                      {isNe ? "बन्द" : "Close"}
                    </button>
                  </div>
                  {prevConvs.map((pc) => (
                    <button
                      key={pc.id}
                      type="button"
                      onClick={() => void openPrevConversation(pc.id)}
                      className="w-full rounded-xl border border-stone-200 bg-white p-3 text-left transition hover:border-brand/40 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-mountain dark:text-white">
                          {pc.assignedAgentName || (isNe ? "प्रतीक्षा सूची" : "Support queue")}
                        </span>
                        <span className="text-[10px] text-ink-mute">{fmtIsoTime(pc.createdAt)}</span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-xs text-ink-soft">{pc.lastMessage || pc.status}</p>
                    </button>
                  ))}
                </div>
              ) : (
                <>
                  {/* Main live thread */}
                  <div ref={agentScrollRef} className="flex-1 space-y-3 overflow-y-auto bg-cream/50 p-4 dark:bg-[#0B1322]">
                    {/* Connecting state (A) */}
                    {connecting && !liveConv && (
                      <div className="rounded-2xl border border-stone-200 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900">
                        <Loader2 className="mx-auto h-7 w-7 animate-spin text-brand" />
                        <p className="mt-3 text-sm font-semibold text-mountain dark:text-white">
                          {isNe ? "तपाईंलाई Connect सहयोग एजेन्टसँग जोड्दैछौं..." : "Connecting you with a Connect support agent..."}
                        </p>
                      </div>
                    )}

                    {/* Genuine Queue waiting banner (B) */}
                    {liveConv?.status === "QUEUED" && (
                      <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
                        <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300">
                          <Loader2 className="h-5 w-5 animate-spin" />
                        </div>
                        <p className="mt-2.5 text-sm font-bold text-mountain dark:text-white">
                          {isNe
                            ? "कृपया प्रतीक्षा गर्नुहोस्, हामी उपलब्ध एजेन्ट खोज्दैछौं।"
                            : "Please wait while we find an available agent."}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-soft">
                          {onlineAgentCount > 0
                            ? isNe
                              ? `तपाईं प्रतीक्षा कतारमा #${liveConv.queuePosition} मा हुनुहुन्छ। तल सन्देश लेखेर पठाउन सक्नुहुन्छ।`
                              : `You are #${liveConv.queuePosition} in the queue. You can type your question below while waiting.`
                            : isNe
                              ? `अहिले कुनै मानव एजेन्ट अनलाइन हुनुहुन्न। तपाईं आफ्नो सन्देश तल छोड्न सक्नुहुन्छ, वा Contact पृष्ठबाट सम्पर्क गर्नुहोस् (सामान्य जवाफ समय: ${responseTime})।`
                              : `No support agents are online right now. You can still leave your message below, or reach us through the Contact page (typical reply: ${responseTime}).`}
                        </p>
                        {onlineAgentCount === 0 && (
                          <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
                            <Link href={href(lang, "/contact")} onClick={() => setOpen(false)} className="font-semibold text-brand-deeper underline">
                              {isNe ? "सम्पर्क पृष्ठ" : "Contact page"}
                            </Link>
                            {supportEmail && (
                              <a href={`mailto:${supportEmail}`} className="font-semibold text-brand-deeper underline">
                                {supportEmail}
                              </a>
                            )}
                            {phone && (
                              <a href={`tel:${phone}`} className="font-semibold text-brand-deeper underline">
                                {phone}
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Agent joined notice (C) */}
                    {agentJoinedNotice && (
                      <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                        <UserCheck className="h-3.5 w-3.5" />
                        {agentJoinedNotice}
                      </div>
                    )}

                    {/* Messages */}
                    {liveConv?.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex flex-col ${
                          m.senderType === "VISITOR"
                            ? "items-end"
                            : m.senderType === "SYSTEM"
                              ? "items-center"
                              : "items-start"
                        }`}
                      >
                        {m.senderType === "SYSTEM" ? (
                          <span className="rounded-full bg-stone-200/80 px-3 py-1 text-center text-[11px] font-medium text-stone-700 dark:bg-slate-800 dark:text-slate-300">
                            {m.body}
                          </span>
                        ) : (
                          <div
                            className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                              m.senderType === "VISITOR"
                                ? "rounded-br-sm bg-[#C94100] text-white"
                                : "rounded-bl-sm border border-stone-200 bg-white text-stone-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                            }`}
                          >
                            <p className="whitespace-pre-wrap">{m.body}</p>
                            <p className={`mt-1 text-[10px] ${m.senderType === "VISITOR" ? "text-white/75" : "text-ink-mute"}`}>
                              {m.senderType === "AGENT" ? `${m.senderName} | ` : ""}
                              {fmtIsoTime(m.createdAt)}
                              {m.senderType === "VISITOR" ? (m.pending ? " | Sending..." : " | Delivered") : ""}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Live agent typing indicator (D) */}
                    {liveConv?.agentTyping && liveConv.assignedAgent && (
                      <p className="flex items-center gap-1.5 text-xs italic text-ink-mute">
                        <span>{liveConv.assignedAgent.name} is typing</span>
                        <span className="inline-flex gap-0.5">
                          <span className="h-1 w-1 animate-bounce rounded-full bg-stone-400" />
                          <span className="h-1 w-1 animate-bounce rounded-full bg-stone-400 [animation-delay:0.15s]" />
                          <span className="h-1 w-1 animate-bounce rounded-full bg-stone-400 [animation-delay:0.3s]" />
                        </span>
                      </p>
                    )}

                    {/* Post-conversation rating & feedback (E) */}
                    {liveConv?.status === "ENDED" && (
                      <div className="mt-2 rounded-2xl border border-stone-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                        {feedbackSaved || liveConv.rating ? (
                          <div className="text-center">
                            <p className="text-sm font-bold text-mountain dark:text-white">
                              {isNe ? "तपाईंको प्रतिक्रियाको लागि धन्यवाद!" : "Thank you for your feedback!"}
                            </p>
                            <p className="mt-1 text-xs text-ink-soft">
                              {isNe ? "मूल्याङ्कन:" : "Rating:"} {liveConv.rating || ratingVal}/5
                            </p>
                          </div>
                        ) : (
                          <form onSubmit={submitRating} className="space-y-3">
                            <p className="text-center text-xs font-bold text-mountain dark:text-white">
                              {isNe ? "यो सहयोग अनुभव कस्तो रह्यो?" : "How was your support experience?"}
                            </p>
                            <div className="flex justify-center gap-1.5">
                              {[1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  onClick={() => setRatingVal(n)}
                                  aria-label={`Rate ${n} out of 5`}
                                  className="rounded-lg p-1.5 transition hover:bg-amber-50 dark:hover:bg-slate-800"
                                >
                                  <Star
                                    className={`h-6 w-6 ${
                                      n <= ratingVal ? "fill-amber-400 text-amber-400" : "text-stone-300 dark:text-slate-600"
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                            <textarea
                              value={feedbackText}
                              onChange={(e) => setFeedbackText(e.target.value)}
                              rows={2}
                              placeholder={isNe ? "थप सुझाव (ऐच्छिक)" : "Optional feedback..."}
                              className="field !min-h-[60px] !py-2 !text-xs"
                            />
                            <button type="submit" disabled={ratingVal < 1} className="btn btn-primary w-full !min-h-[38px] !py-2 !text-xs">
                              {isNe ? "प्रतिक्रिया पठाउनुहोस्" : "Submit rating"}
                            </button>
                          </form>
                        )}

                        <button
                          type="button"
                          onClick={() => void startHumanSupport(true)}
                          className="btn btn-outline mt-3 w-full !min-h-[38px] !py-2 !text-xs"
                        >
                          {isNe ? "अर्को एजेन्ट अनुरोध गर्नुहोस्" : "Request another agent"}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Message composer (available while queued & active) */}
                  {liveConv && liveConv.status !== "ENDED" && (
                    <form
                      onSubmit={sendAgentMessage}
                      className="flex shrink-0 items-center gap-2 border-t border-stone-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0B1322]"
                    >
                      <input
                        type="text"
                        value={agentInput}
                        onChange={(e) => onAgentInputChange(e.target.value)}
                        placeholder={isNe ? "आफ्नो सन्देश लेख्नुहोस्..." : "Type your message..."}
                        aria-label="Message support team"
                        className="field min-h-[42px] flex-1 !rounded-xl !py-2 !text-sm"
                      />
                      <button
                        type="submit"
                        disabled={!agentInput.trim() || sendingAgentMsg}
                        aria-label="Send message"
                        className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-[#C94100] text-white transition hover:bg-[#AD3700] disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
