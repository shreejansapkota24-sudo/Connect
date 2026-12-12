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

type Msg = {
  id: string;
  from: "assistant" | "user" | "system";
  text: string;
  link?: { label: string; to: string };
  time: string;
};

type Topic = { id: string; label: string; reply: string; link?: { label: string; to: string } };

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function makeTicketId() {
  return `CNT-${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * Professional Support Desk widget with:
 *  - Tab 1: Instant Help & Guided Assistant (quick answers + direct links + one-click escalate to agent)
 *  - Tab 2: Dedicated "Talk to an Agent" live ticket & direct call/WhatsApp/email desk
 * Submissions save directly into the CMS Leads inbox (/admin/leads) and email the Connect team.
 */
export function LiveChat({ locale, siteName, supportEmail, phone, responseTime, whatsapp }: Props) {
  const isNe = locale === "ne";
  const h = (p: string) => href(locale, p);

  const copy = isNe
    ? {
        launcher: "प्रत्यक्ष सहयोग",
        title: `${siteName} सहयोग केन्द्र`,
        status: `सक्रिय · सामान्यतया ${responseTime} भित्र जवाफ`,
        tabChat: "त्वरित सहायता",
        tabAgent: "एजेन्टसँग कुरा",
        greeting: "Connect सहयोग केन्द्रमा स्वागत छ। तलको विषय छान्नुहोस्, प्रश्न लेख्नुहोस्, वा सिधै हाम्रो एजेन्टसँग जोडिनुहोस्।",
        placeholder: "प्रश्न लेख्नुहोस्…",
        escalateBtn: "एजेन्टसँग जोडिनुहोस्",
        agentHead: "सहयोग एजेन्टसँग जोडिनुहोस्",
        agentSub: "आफ्नो विवरण दिनुहोस् — हाम्रो टोलीले तपाईंलाई प्रत्यक्ष सम्पर्क गर्नेछ।",
        dept: "विषय छान्नुहोस्",
        depts: ["यात्रा र बुकिङ सहयोग", "बेटा एप / प्राविधिक समस्या", "गाइड प्रमाणीकरण", "साझेदारी / विज्ञापन", "सामान्य जिज्ञासा"],
        name: "पूरा नाम",
        email: "इमेल ठेगाना",
        phoneOpt: "फोन / WhatsApp (ऐच्छिक)",
        msg: "आफ्नो सन्देश विस्तारमा लेख्नुहोस्",
        submit: "एजेन्टलाई पठाउनुहोस्",
        sending: "पठाउँदै…",
        ticketTitle: "एजेन्ट अनुरोध दर्ता भयो",
        ticketBody: "तपाईंको अनुरोध हाम्रो सहयोग टोलीमा पठाइएको छ। हामी इमेलमार्फत छिट्टै जवाफ दिनेछौं।",
        newTicket: "अर्को सन्देश पठाउनुहोस्",
        backToChat: "च्याटमा फर्कनुहोस्",
        errReply: "अहिले पठाउन सकिएन। कृपया तलको इमेल वा फोनबाट सम्पर्क गर्नुहोस्।",
        call: "फोन गर्नुहोस्",
        whatsapp: "WhatsApp एजेन्ट",
        emailBtn: "इमेल सहयोग",
      }
    : {
        launcher: "Live Support",
        title: `${siteName} Support`,
        status: `Agents available · Replies within ${responseTime}`,
        tabChat: "Quick Help",
        tabAgent: "Talk to an Agent",
        greeting: "Welcome to Connect Support. Choose a topic below, type your question, or switch to Talk to an Agent to connect directly with our team.",
        placeholder: "Ask a question…",
        escalateBtn: "Connect with a live agent",
        agentHead: "Speak with a Support Agent",
        agentSub: "Share a few details and a member of our Nepal support team will respond directly.",
        dept: "Department",
        depts: ["Booking & Trip Assistance", "Beta App / Technical Issue", "Guide Verification & Onboarding", "Partnerships & Advertising", "General Enquiry"],
        name: "Full name",
        email: "Email address",
        phoneOpt: "Phone / WhatsApp (optional)",
        msg: "How can our agent assist you?",
        submit: "Request Live Agent",
        sending: "Connecting…",
        ticketTitle: "Support Request Received",
        ticketBody: "Your conversation has been assigned to our support team. A confirmation has been sent to your email.",
        newTicket: "Send another message",
        backToChat: "Return to chat",
        errReply: "We couldn't submit your request right now. Please contact us directly by email or phone below.",
        call: "Call Support",
        whatsapp: "WhatsApp Agent",
        emailBtn: "Email Support",
      };

  const topics: Topic[] = isNe
    ? [
        { id: "apk", label: "एन्ड्रोइड APK / iOS बेटा", reply: "डाउनलोड पृष्ठबाट पछिल्लो एन्ड्रोइड APK वा iOS TestFlight लिङ्क प्राप्त गर्न सकिन्छ।", link: { label: "डाउनलोड पृष्ठ", to: h("/download") } },
        { id: "guide", label: "गाइड दर्ता र प्रमाणीकरण", reply: "Connect Guide एप डाउनलोड गरी परिचयपत्र र इजाजतपत्र पेश गर्नुहोस्। एडमिन स्वीकृतिपछि टुर बनाउन सकिन्छ।", link: { label: "गाइड पृष्ठ", to: h("/guides") } },
        { id: "safety", label: "सुरक्षा र रिपोर्टिङ", reply: "हरेक गाइडको कागजात म्यानुअली प्रमाणित हुन्छ। समस्या भए एप वा सहयोग केन्द्रबाट रिपोर्ट गर्नुहोस्।", link: { label: "सुरक्षा विवरण", to: h("/safety") } },
        { id: "dest", label: "गन्तव्य र बुकिङ", reply: "काठमाडौँ, पोखरा, चितवन, सगरमाथा, अन्नपूर्ण र लुम्बिनीमा प्रमाणित गाइड उपलब्ध छन्।", link: { label: "गन्तव्यहरू", to: h("/destinations") } },
      ]
    : [
        { id: "apk", label: "Install Android APK / iOS Beta", reply: "Download the latest verified Android APK (with SHA-256 checksum) or request an iOS TestFlight invite directly on our Download & Beta pages.", link: { label: "Open Download page", to: h("/download") } },
        { id: "guide", label: "Become a Verified Guide", reply: "Install Connect Guide, complete your profile, and submit your ID and guide licence. Once approved by our team, you can publish tours and set your own rates.", link: { label: "Guide onboarding", to: h("/guides") } },
        { id: "safety", label: "Safety & Account Support", reply: "All guides undergo manual document verification. Every chat and booking stays recorded inside the Connect app for your protection.", link: { label: "Safety & Trust", to: h("/safety") } },
        { id: "dest", label: "Explore Regions & Booking", reply: "Connect operates across Kathmandu, Pokhara, Chitwan, Everest Region, Annapurna, and Lumbini.", link: { label: "View Destinations", to: h("/destinations") } },
      ];

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "agent">("chat");
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [agentError, setAgentError] = useState("");
  const [messages, setMessages] = useState<Msg[]>([{ id: "welcome", from: "assistant", text: copy.greeting, time: "" }]);

  const endRef = useRef<HTMLDivElement>(null);
  const startedAt = useRef(Date.now());

  useEffect(() => {
    setMessages((prev) => (prev.length === 1 && prev[0].id === "welcome" ? [{ id: "welcome", from: "assistant", text: copy.greeting, time: nowTime() }] : prev));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing, open, tab]);

  function pushReply(text: string, link?: { label: string; to: string }) {
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMessages((m) => [...m, { id: `${Date.now()}-a`, from: "assistant", text, link, time: nowTime() }]);
    }, 380);
  }

  function pickTopic(t: Topic) {
    setMessages((m) => [...m, { id: `${Date.now()}-u`, from: "user", text: t.label, time: nowTime() }]);
    pushReply(t.reply, t.link);
  }

  function onQuickSend(e: React.FormEvent) {
    e.preventDefault();
    const q = input.trim();
    if (!q) return;
    setInput("");
    setMessages((m) => [...m, { id: `${Date.now()}-u`, from: "user", text: q, time: nowTime() }]);

    const low = q.toLowerCase();
    if (/agent|human|person|call|support|talk|speak|help me/.test(low)) {
      pushReply(
        isNe ? "तपाईंलाई हाम्रो सहयोग एजेन्टसँग जोड्दैछु। कृपया विवरण भर्नुहोस्।" : "Connecting you to our live agent desk. Please complete the short form so an agent can assist you.",
      );
      window.setTimeout(() => setTab("agent"), 650);
    } else if (/apk|beta|download|ios|android|install|testflight/.test(low)) {
      pushReply(topics[0].reply, topics[0].link);
    } else if (/guide|earn|apply|register|partner/.test(low)) {
      pushReply(topics[1].reply, topics[1].link);
    } else if (/safe|verify|trust|scam|report|delete/.test(low)) {
      pushReply(topics[2].reply, topics[2].link);
    } else if (/kathmandu|pokhara|everest|chitwan|annapurna|lumbini|tour|book|destination/.test(low)) {
      pushReply(topics[3].reply, topics[3].link);
    } else {
      pushReply(
        isNe
          ? "यस प्रश्नका लागि हाम्रो सहयोग एजेन्टले प्रत्यक्ष मद्दत गर्न सक्नुहुन्छ। माथिको 'एजेन्टसँग कुरा' ट्याब खोल्नुहोस्।"
          : "Our support team can help with that directly. Switch to 'Talk to an Agent' above and an agent will respond promptly.",
      );
    }
  }

  async function onAgentSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setAgentError("");
    const fd = new FormData(e.currentTarget);
    const dept = String(fd.get("department") || "General");
    const phoneVal = String(fd.get("phone") || "").trim();
    const rawMsg = String(fd.get("message") || "").trim();
    const refId = makeTicketId();

    fd.set("subject", `[Live Agent ${refId}] ${dept}`);
    fd.set("message", `${rawMsg}${phoneVal ? `\n\nPhone/WhatsApp: ${phoneVal}` : ""}`);
    fd.set("_t", String(Math.min(startedAt.current, Date.now() - 3500)));

    try {
      const res = await fetch("/api/forms/contact", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setTicketId(refId);
        setMessages((m) => [
          ...m,
          { id: `${Date.now()}-sys`, from: "system", text: `${copy.ticketTitle} · #${refId}`, time: nowTime() },
        ]);
      } else {
        setAgentError(copy.errReply);
      }
    } catch {
      setAgentError(copy.errReply);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed bottom-20 right-4 z-50 flex flex-col items-end lg:bottom-5 lg:right-5">
      {open && (
        <section
          aria-label={copy.title}
          className="animate-chatPop mb-3 flex max-h-[min(600px,calc(100vh-5.5rem))] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lift"
        >
          {/* Corporate Header */}
          <div className="bg-stone-950 px-5 pb-3.5 pt-4 text-white">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/connect-logo.png" alt="" className="h-9 w-9 rounded-[22%]" width={36} height={36} />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-stone-950 bg-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">{copy.title}</p>
                  <p className="mt-0.5 text-[11px] text-stone-400">{copy.status}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close support"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-stone-300 transition hover:bg-white/20 hover:text-white"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>

            {/* Segmented Mode Switcher: Quick Help vs Talk to an Agent */}
            <div className="mt-3.5 grid grid-cols-2 gap-1 rounded-xl bg-white/10 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setTab("chat")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${tab === "chat" ? "bg-white text-stone-950 shadow-sm" : "text-stone-300 hover:text-white"}`}
              >
                <Icon name="chat" className="h-3.5 w-3.5" />
                {copy.tabChat}
              </button>
              <button
                type="button"
                onClick={() => setTab("agent")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${tab === "agent" ? "bg-brand text-white shadow-sm" : "text-stone-300 hover:text-white"}`}
              >
                <Icon name="headset" className="h-3.5 w-3.5" />
                {copy.tabAgent}
              </button>
            </div>
          </div>

          {/* TAB 1: Quick Help & Guided Assistant */}
          {tab === "chat" && (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto bg-stone-50 p-4 text-sm">
                {messages.map((m) =>
                  m.from === "system" ? (
                    <p key={m.id} className="mx-auto w-fit rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-800">
                      {m.text}
                    </p>
                  ) : (
                    <div key={m.id} className={`flex flex-col ${m.from === "user" ? "items-end" : "items-start"}`}>
                      <div
                        className={`max-w-[86%] rounded-2xl px-4 py-2.5 text-[13.5px] leading-relaxed ${
                          m.from === "user" ? "rounded-br-sm bg-stone-900 text-white" : "rounded-bl-sm border border-stone-200/90 bg-white text-stone-800 shadow-sm"
                        }`}
                      >
                        <p>{m.text}</p>
                        {m.link && (
                          <Link
                            href={m.link.to}
                            onClick={() => setOpen(false)}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand-deeper hover:text-brand"
                          >
                            {m.link.label}
                            <Icon name="chevronRight" className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                      {m.time && <span className="mt-1 px-1 text-[10px] text-stone-400">{m.time}</span>}
                    </div>
                  ),
                )}

                {typing && (
                  <div className="inline-flex items-center gap-1 rounded-2xl border border-stone-200 bg-white px-4 py-3">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:120ms]" />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-stone-400 [animation-delay:240ms]" />
                  </div>
                )}

                {/* Structured quick topics */}
                <div className="space-y-1.5 pt-1">
                  {topics.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => pickTopic(t)}
                      className="flex w-full items-center justify-between rounded-xl border border-stone-200/90 bg-white px-3.5 py-2.5 text-left text-xs font-semibold text-stone-700 transition hover:border-brand/50 hover:text-brand-deeper"
                    >
                      <span>{t.label}</span>
                      <Icon name="chevronRight" className="h-3.5 w-3.5 text-stone-400" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setTab("agent")}
                    className="flex w-full items-center justify-between rounded-xl border border-brand/25 bg-brand-soft/70 px-3.5 py-2.5 text-left text-xs font-bold text-brand-deeper transition hover:border-brand hover:bg-brand-soft"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Icon name="headset" className="h-4 w-4" />
                      {copy.escalateBtn}
                    </span>
                    <Icon name="arrow" className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div ref={endRef} />
              </div>

              <div className="border-t border-stone-200 bg-white p-3">
                <form onSubmit={onQuickSend} className="flex items-center gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={copy.placeholder}
                    aria-label={copy.placeholder}
                    className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-brand focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-900 text-white transition hover:bg-brand"
                  >
                    <Icon name="send" className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </>
          )}

          {/* TAB 2: Dedicated Live Agent Desk */}
          {tab === "agent" && (
            <div className="flex-1 overflow-y-auto bg-stone-50 p-4">
              {ticketId ? (
                <div className="rounded-2xl border border-emerald-200 bg-white p-5 text-center shadow-sm">
                  <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Icon name="checkCircle" className="h-6 w-6" />
                  </span>
                  <h3 className="mt-3 text-base font-bold text-stone-900">{copy.ticketTitle}</h3>
                  <p className="mt-1 font-mono text-xs font-bold text-brand-deeper">Reference #{ticketId}</p>
                  <p className="mt-2 text-xs leading-relaxed text-stone-600">{copy.ticketBody}</p>
                  <div className="mt-5 flex flex-col gap-2">
                    <button type="button" onClick={() => setTicketId(null)} className="btn btn-primary w-full !py-2.5 text-xs">
                      {copy.newTicket}
                    </button>
                    <button type="button" onClick={() => setTab("chat")} className="btn btn-outline w-full !py-2 text-xs">
                      {copy.backToChat}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={onAgentSubmit} className="space-y-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                  <div>
                    <h3 className="text-sm font-bold text-stone-900">{copy.agentHead}</h3>
                    <p className="mt-0.5 text-xs text-stone-500">{copy.agentSub}</p>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-stone-600">{copy.dept}</label>
                    <select name="department" className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 focus:border-brand focus:bg-white focus:outline-none">
                      {copy.depts.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input name="name" required placeholder={copy.name} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:border-brand focus:bg-white focus:outline-none" />
                    <input name="email" type="email" required placeholder={copy.email} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:border-brand focus:bg-white focus:outline-none" />
                  </div>

                  <input name="phone" type="tel" placeholder={copy.phoneOpt} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:border-brand focus:bg-white focus:outline-none" />

                  <textarea name="message" required rows={3} placeholder={copy.msg} className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs focus:border-brand focus:bg-white focus:outline-none" />

                  {agentError && <p className="text-xs font-medium text-red-600">{agentError}</p>}

                  <button type="submit" disabled={sending} className="btn btn-primary w-full !py-2.5 text-xs">
                    <Icon name="headset" className="h-4 w-4" />
                    {sending ? copy.sending : copy.submit}
                  </button>
                </form>
              )}

              {/* Direct live escalation channels */}
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                {phone ? (
                  <a
                    href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 font-semibold text-stone-700 transition hover:border-brand hover:text-brand-deeper"
                  >
                    <Icon name="phone" className="h-3.5 w-3.5 text-brand" />
                    {copy.call}
                  </a>
                ) : (
                  <Link
                    href={h("/contact")}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 font-semibold text-stone-700 transition hover:border-brand hover:text-brand-deeper"
                  >
                    <Icon name="mail" className="h-3.5 w-3.5 text-brand" />
                    {isNe ? "सम्पर्क पृष्ठ" : "Contact page"}
                  </Link>
                )}
                {whatsapp ? (
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    <Icon name="chat" className="h-3.5 w-3.5" />
                    {copy.whatsapp}
                  </a>
                ) : supportEmail ? (
                  <a
                    href={`mailto:${supportEmail}`}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 font-semibold text-stone-700 transition hover:border-brand hover:text-brand-deeper"
                  >
                    <Icon name="mail" className="h-3.5 w-3.5 text-brand" />
                    {copy.emailBtn}
                  </a>
                ) : (
                  <Link
                    href={h("/help")}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 font-semibold text-stone-700 transition hover:border-brand hover:text-brand-deeper"
                  >
                    <Icon name="info" className="h-3.5 w-3.5 text-brand" />
                    FAQ
                  </Link>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Sleek corporate launcher */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={copy.launcher}
        className="group inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-stone-950 px-5 py-3.5 text-sm font-semibold text-white shadow-lift transition duration-300 hover:-translate-y-0.5 hover:bg-brand active:scale-[0.97]"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        <Icon name={open ? "close" : "headset"} className="h-4 w-4" />
        <span className="hidden sm:inline">{copy.launcher}</span>
      </button>
    </div>
  );
}
