"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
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

type Message = {
  id: string;
  role: "agent" | "user";
  text: string;
  links?: { label: string; href: string }[];
  escalate?: boolean;
  time: string;
};

const QUICK_CHIPS_EN = ["How it works", "Find a guide", "Safety", "Talk to a human"];
const QUICK_CHIPS_NE = ["कसरी चल्छ", "गाइड खोज्नुहोस्", "सुरक्षा", "मानिससँग कुरा गर्नुहोस्"];

const NE_LOCAL_ANSWERS: Record<string, { text: string; links: { label: string; href: string }[]; escalate?: boolean }> = {
  "कसरी चल्छ": {
    text: "कनेक्टले यात्रु र प्रमाणित स्थानीय गाइडलाई दुईवटा एपबाट जोड्छ। Connect User बाट गाइड छान्नुहोस्, च्याटमा उचित मूल्य तय गर्नुहोस्, र एपभित्रै सुरक्षित बुकिङ पक्का गर्नुहोस्।",
    links: [
      { label: "कसरी चल्छ हेर्नुहोस्", href: "/how-it-works" },
      { label: "एप डाउनलोड", href: "/download" },
    ],
  },
  "गाइड खोज्नुहोस्": {
    text: "तपाईं काठमाडौँ, पोखरा, चितवन, सगरमाथा, अन्नपूर्ण र लुम्बिनीका प्रमाणित गाइडको नमुना सूची यहाँ हेर्न सक्नुहुन्छ। वास्तविक बुकिङ भने Connect User एपभित्रै हुन्छ।",
    links: [
      { label: "गाइड सूची हेर्नुहोस्", href: "/guides" },
      { label: "गन्तव्यहरू हेर्नुहोस्", href: "/destinations" },
    ],
  },
  सुरक्षा: {
    text: "हरेक गाइडको सरकारी परिचयपत्र र गाइड इजाजतपत्र हाम्रो टोलीले प्रत्यक्ष जाँच गरेपछि मात्र प्रोफाइल सक्रिय हुन्छ। सबै च्याट र भुक्तानी एपभित्रै सुरक्षित रहन्छन्।",
    links: [
      { label: "सुरक्षा र विश्वास", href: "/safety" },
      { label: "सम्पर्क पृष्ठ", href: "/contact" },
    ],
  },
  "मानिससँग कुरा गर्नुहोस्": {
    text: "अवश्य! हाम्रो काठमाडौँस्थित सहयोग टोलीसँग सिधै कुरा गर्न तलको सम्पर्क पृष्ठ वा इमेल प्रयोग गर्न सक्नुहुन्छ।",
    links: [{ label: "सम्पर्क पृष्ठ खोल्नुहोस्", href: "/contact" }],
    escalate: true,
  },
};

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Single clean Support Chat panel triggered strictly from "Help & Support" in the navbar.
 * No duplicate launcher or floating buttons on the page.
 * Anchored bottom-right on desktop (380x540px) and full-screen (100dvh) on mobile.
 */
export function LiveChat({ locale, supportEmail, responseTime }: Props) {
  const [status, setStatus] = useState<"closed" | "open" | "minimized">("closed");
  const [chatLang, setChatLang] = useState<Locale>(locale);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isNe = chatLang === "ne";
  const h = (p: string) => href(locale, p);

  useEffect(() => {
    setChatLang(locale);
  }, [locale]);

  // Seed initial clean welcome message once
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          role: "agent",
          text:
            locale === "ne"
              ? "नमस्ते! Connect Support मा स्वागत छ। तलका विषय छान्नुहोस् वा आफ्नो प्रश्न अंग्रेजीमा लेख्नुहोस्।"
              : "Hello, welcome to Connect Support. Pick a quick topic below or ask any question in English.",
          time: nowTime(),
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Listen for navbar "Help & Support" click event
  useEffect(() => {
    const onOpen = () => {
      setStatus("open");
      window.setTimeout(() => inputRef.current?.focus(), 80);
    };
    window.addEventListener("connect:open-chat", onOpen);
    return () => window.removeEventListener("connect:open-chat", onOpen);
  }, []);

  // Auto-scroll on new messages or typing indicator
  useEffect(() => {
    if (status === "open") {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, typing, status]);

  function switchChatLang(next: Locale) {
    setChatLang(next);
    if (messages.length === 1 && messages[0].id === "welcome") {
      setMessages([
        {
          id: "welcome",
          role: "agent",
          text:
            next === "ne"
              ? "नमस्ते! Connect Support मा स्वागत छ। तलका विषय छान्नुहोस् वा आफ्नो प्रश्न अंग्रेजीमा लेख्नुहोस्।"
              : "Hello, welcome to Connect Support. Pick a quick topic below or ask any question in English.",
          time: nowTime(),
        },
      ]);
    }
  }

  async function sendMessage(raw: string) {
    const text = raw.trim();
    if (!text || typing) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      time: nowTime(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Instant Nepali response for Nepali quick-reply chips
    if (NE_LOCAL_ANSWERS[text]) {
      setTyping(true);
      window.setTimeout(() => {
        const hit = NE_LOCAL_ANSWERS[text];
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "agent",
            text: hit.text,
            links: hit.links,
            escalate: hit.escalate,
            time: nowTime(),
          },
        ]);
        setTyping(false);
      }, 280);
      return;
    }

    setTyping(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6).map((m) => ({ role: m.role === "user" ? "user" : "assistant", text: m.text })),
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        links?: { label: string; href: string }[];
        escalate?: boolean;
      };
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "agent",
          text: data.answer || "Sorry, I could not find an answer to that. You can message our team on the Contact page.",
          links: data.links,
          escalate: data.escalate,
          time: nowTime(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "agent",
          text: isNe
            ? "अहिले जडान हुन सकेन। कृपया सम्पर्क पृष्ठ प्रयोग गर्नुहोस्।"
            : "Sorry, something went wrong. Please use the Contact page to reach our team.",
          links: [{ label: isNe ? "सम्पर्क पृष्ठ" : "Contact page", href: "/contact" }],
          escalate: true,
          time: nowTime(),
        },
      ]);
    } finally {
      setTyping(false);
    }
  }

  if (status === "closed") return null;

  if (status === "minimized") {
    return (
      <div className="fixed bottom-4 right-4 z-[80] flex items-center gap-3 rounded-2xl border border-stone-200 bg-mountain px-4 py-2.5 text-white shadow-lift">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/connect-logo.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" />
        <button type="button" onClick={() => setStatus("open")} className="flex items-center gap-2 text-sm font-semibold">
          <span>Connect Support</span>
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setStatus("closed")}
          aria-label="Close chat"
          className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
        >
          <Icon name="close" className="h-4 w-4" />
        </button>
      </div>
    );
  }

  const chips = isNe ? QUICK_CHIPS_NE : QUICK_CHIPS_EN;

  return (
    <div
      role="dialog"
      aria-label="Connect Support"
      className="fixed inset-0 z-[80] flex h-[100dvh] w-full flex-col overflow-hidden bg-white dark:bg-[#0F172A] sm:inset-auto sm:bottom-4 sm:right-4 sm:h-[540px] sm:w-[380px] sm:rounded-2xl sm:border sm:border-stone-200 sm:shadow-lift dark:sm:border-slate-700"
    >
      {/* Header: Connect logo, "Connect Support", green Online dot, EN/NE switch, minimize & close */}
      <div className="flex items-center justify-between gap-2 bg-mountain px-4 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/connect-logo.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
          <div>
            <p className="text-sm font-bold leading-tight text-white">Connect Support</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-200">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              {isNe ? `अनलाइन, जवाफ ${responseTime} भित्र` : "Online"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <div className="mr-1 inline-flex rounded-lg bg-white/10 p-0.5 text-[11px] font-semibold" role="group" aria-label="Chat language">
            <button
              type="button"
              onClick={() => switchChatLang("en")}
              className={`rounded-md px-2 py-1 transition ${chatLang === "en" ? "bg-white text-mountain" : "text-slate-200 hover:text-white"}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchChatLang("ne")}
              className={`rounded-md px-2 py-1 transition ${chatLang === "ne" ? "bg-white text-mountain" : "text-slate-200 hover:text-white"}`}
            >
              ने
            </button>
          </div>

          <button
            type="button"
            onClick={() => setStatus("minimized")}
            aria-label="Minimize chat"
            className="hidden h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <span className="block h-0.5 w-3.5 rounded-full bg-current" />
          </button>

          <button
            type="button"
            onClick={() => setStatus("closed")}
            aria-label="Close chat"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-200 transition hover:bg-white/10 hover:text-white"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Message stream */}
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4 dark:bg-[#0B1322]">
        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-br-sm bg-[#C94100] text-white"
                  : "rounded-bl-sm border border-stone-200 bg-white text-stone-900 dark:border-slate-700 dark:bg-[#101C30] dark:text-slate-100"
              }`}
            >
              <p>{m.text}</p>

              {(m.links?.length || m.escalate) && (
                <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-stone-100 pt-2 dark:border-slate-700">
                  {m.links?.map((lk) => (
                    <Link
                      key={lk.href + lk.label}
                      href={lk.href.startsWith("/ne") ? lk.href : h(lk.href)}
                      onClick={() => setStatus("closed")}
                      className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-mountain transition hover:bg-brand-soft hover:text-brand-deeper dark:bg-slate-800 dark:text-slate-200"
                    >
                      {lk.label}
                      <Icon name="arrow" className="h-3 w-3" />
                    </Link>
                  ))}
                  {m.escalate && supportEmail && (
                    <a
                      href={`mailto:${supportEmail}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-semibold text-mountain transition hover:bg-brand-soft dark:bg-slate-800 dark:text-slate-200"
                    >
                      <Icon name="mail" className="h-3 w-3" />
                      {supportEmail}
                    </a>
                  )}
                </div>
              )}
            </div>
            <span className="mt-1 px-1 text-[11px] font-medium text-stone-500 dark:text-slate-400">{m.time}</span>
          </div>
        ))}

        {/* Quick reply chips shown at the start before user sends a message */}
        {messages.length === 1 && !typing && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-mountain transition hover:border-brand hover:text-brand-deeper dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {chip}
              </button>
            ))}
          </div>
        )}

        {/* Simple three-dot typing indicator */}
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

      {/* Bottom input bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-stone-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isNe ? "प्रश्न लेख्नुहोस्..." : "Ask a question..."}
          aria-label={isNe ? "सन्देश लेख्नुहोस्" : "Ask a question"}
          className="min-h-[44px] flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 text-base text-stone-900 placeholder:text-stone-500 focus:border-brand focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400"
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          aria-label={isNe ? "पठाउनुहोस्" : "Send"}
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#C94100] text-white transition hover:bg-[#AD3700] disabled:opacity-45"
        >
          <Icon name="send" className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
