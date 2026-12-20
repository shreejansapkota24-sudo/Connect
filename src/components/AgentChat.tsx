"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { href, type Locale } from "@/lib/i18n";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  supportEmail: string;
  phone: string;
  responseTime: string;
};

type AgentMessage = {
  id: string;
  role: "agent" | "user";
  text: string;
  time: string;
};

const STORAGE_KEY = "connect_agent_chat_v1";
const SESSION_KEY = "connect_agent_session_id";

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Separate "Talk with agent" live human support panel.
 * Triggered strictly from the navbar "Talk with agent" item (NO floating launcher).
 * Ready to connect to a real-time service backend (posts to /api/agent-chat).
 */
export function AgentChat({ locale, supportEmail, phone, responseTime }: Props) {
  const [status, setStatus] = useState<"closed" | "open" | "minimized">("closed");
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [sessionId, setSessionId] = useState("");

  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isNe = locale === "ne";

  function emitPanelState(next: "closed" | "open" | "minimized") {
    window.dispatchEvent(
      new CustomEvent("connect:panel-state", { detail: { panel: next === "open" ? "agent" : "none" } }),
    );
  }

  useEffect(() => {
    try {
      let sid = sessionStorage.getItem(SESSION_KEY);
      if (!sid) {
        sid = `cnt-${Math.floor(10000 + Math.random() * 90000)}`;
        sessionStorage.setItem(SESSION_KEY, sid);
      }
      setSessionId(sid);

      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AgentMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {}

    setMessages([
      {
        id: "agent-greet",
        role: "agent",
        text: isNe
          ? "नमस्ते! म सुमन, Connect Support टिमबाट। तपाईंलाई कसरी मद्दत गर्न सक्छु?"
          : "Hi, I am Suman from the Connect Support team. How can I help you today?",
        time: nowTime(),
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
      } catch {}
    }
  }, [messages]);

  useEffect(() => {
    const onOpen = () => {
      window.dispatchEvent(new CustomEvent("connect:close-support"));
      setStatus("open");
      emitPanelState("open");
      window.setTimeout(() => inputRef.current?.focus(), 80);
    };
    const onClose = () => setStatus("closed");
    window.addEventListener("connect:open-agent", onOpen);
    window.addEventListener("connect:close-agent", onClose);
    return () => {
      window.removeEventListener("connect:open-agent", onOpen);
      window.removeEventListener("connect:close-agent", onClose);
    };
  }, []);

  useEffect(() => {
    if (status === "open") {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, typing, status]);

  function closePanel() {
    setStatus("closed");
    emitPanelState("closed");
  }

  function minimizePanel() {
    setStatus("minimized");
    emitPanelState("minimized");
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || typing) return;

    const userMsg: AgentMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      time: nowTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);

    try {
      const res = await fetch("/api/agent-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, sessionId, locale }),
      });
      const data = (await res.json()) as { reply?: string };
      window.setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "agent",
            text:
              data.reply ||
              (isNe
                ? "हाम्रो एजेन्टले छिट्टै जवाफ दिनेछन्। तपाईं हामीलाई इमेल वा सम्पर्क पृष्ठबाट पनि लेख्न सक्नुहुन्छ।"
                : "Our agent will reply shortly. You can also email us."),
            time: nowTime(),
          },
        ]);
        setTyping(false);
      }, 650);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "agent",
          text: isNe
            ? "अहिले जडान हुन सकेन। कृपया इमेल वा सम्पर्क पृष्ठ प्रयोग गर्नुहोस्।"
            : "We could not deliver that right now. Our agent will reply shortly once reconnected, or you can email us.",
          time: nowTime(),
        },
      ]);
      setTyping(false);
    }
  }

  if (status === "closed") return null;

  if (status === "minimized") {
    return (
      <div className="fixed bottom-4 right-4 z-[80] flex items-center gap-3 rounded-2xl border border-stone-200 bg-mountain px-4 py-2.5 text-white shadow-lift">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">S</span>
        <button
          type="button"
          onClick={() => {
            setStatus("open");
            emitPanelState("open");
          }}
          className="flex items-center gap-2 text-sm font-semibold"
        >
          <span>{isNe ? "सुमन | सहयोग एजेन्ट" : "Suman | Live Agent"}</span>
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={closePanel}
          aria-label="Close agent chat"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Talk with agent"
      className="fixed inset-0 z-[80] flex h-[100dvh] w-full flex-col overflow-hidden bg-white dark:bg-[#0F172A] sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[540px] sm:w-[380px] sm:rounded-2xl sm:border sm:border-stone-200 sm:shadow-lift dark:sm:border-slate-700"
    >
      {/* Header with agent name & online status */}
      <div className="flex items-center justify-between gap-2 bg-mountain px-4 py-3.5 text-white">
        <div className="flex items-center gap-3">
          <span className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C94100] text-sm font-bold text-white">
            S
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-mountain bg-emerald-400" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold leading-tight text-white">{isNe ? "सुमन | Connect एजेन्ट" : "Suman | Support Agent"}</p>
            <p className="mt-0.5 text-[11px] font-medium text-emerald-300">
              {isNe ? `अनलाइन, सामान्य जवाफ ${responseTime} भित्र` : `Online, replies within ${responseTime}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={minimizePanel}
            aria-label="Minimize agent chat"
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <span className="block h-0.5 w-3.5 rounded-full bg-current" />
          </button>
          <button
            type="button"
            onClick={closePanel}
            aria-label="Close agent chat"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Message stream */}
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4 dark:bg-[#0B1322]">
        <div className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-center text-[11px] text-stone-600 dark:border-slate-700 dark:bg-[#101C30] dark:text-slate-300">
          {isNe
            ? "यो प्रत्यक्ष एजेन्ट च्याट हो। हाम्रो एजेन्टले छिट्टै जवाफ दिनेछन्।"
            : "You are chatting with Connect human support. Our agent will reply shortly. You can also email us."}
        </div>

        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-br-sm bg-[#C94100] text-white"
                  : "rounded-bl-sm border border-stone-200 bg-white text-stone-900 dark:border-slate-700 dark:bg-[#101C30] dark:text-slate-100"
              }`}
            >
              {m.text}
            </div>
            <span className="mt-1 px-1 text-[11px] font-medium text-stone-500 dark:text-slate-400">{m.time}</span>
          </div>
        ))}

        {typing && (
          <div className="flex flex-col items-start">
            <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-stone-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-[#101C30]">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-500 [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-500 [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-500" />
            </div>
          </div>
        )}
      </div>

      {/* Contact / Email shortcuts */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-white px-3.5 py-2 text-[11px] dark:border-slate-800 dark:bg-[#0F172A]">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={href(locale, "/contact")} onClick={closePanel} className="font-semibold text-mountain underline underline-offset-2 dark:text-slate-200">
            {isNe ? "सम्पर्क पृष्ठ" : "Contact page"}
          </Link>
          {supportEmail && (
            <a href={`mailto:${supportEmail}`} className="font-semibold text-brand-deeper hover:underline dark:text-orange-300">
              {supportEmail}
            </a>
          )}
          {phone && (
            <a href={`tel:${phone}`} className="font-semibold text-stone-600 hover:underline dark:text-slate-300">
              {phone}
            </a>
          )}
        </div>
        {sessionId && <span className="font-mono text-[10px] text-stone-500 dark:text-slate-400">#{sessionId}</span>}
      </div>

      {/* Bottom input bar */}
      <form
        onSubmit={sendMessage}
        className="flex items-center gap-2 border-t border-stone-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isNe ? "एजेन्टलाई सन्देश लेख्नुहोस्..." : "Write a message to our agent..."}
          aria-label="Message support agent"
          className="min-h-[44px] flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 text-base text-stone-900 placeholder:text-stone-500 focus:border-brand focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          aria-label="Send message"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#C94100] text-white transition hover:bg-[#AD3700] disabled:opacity-45"
        >
          <Icon name="send" className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
