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

type QaCategory = "all" | "apps" | "travellers" | "guides" | "safety";

type QaItem = {
  id: string;
  category: Exclude<QaCategory, "all">;
  qEn: string;
  qNe: string;
  aEn: string;
  aNe: string;
  link?: { to: string; labelEn: string; labelNe: string };
};

type AiMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
  links?: { label: string; href: string }[];
  followUps?: string[];
  escalate?: boolean;
  time: string;
};

/** Comprehensive, human-written bilingual automated Q&A covering every part of Connect. */
const QA_ITEMS: QaItem[] = [
  {
    id: "what-is-connect",
    category: "apps",
    qEn: "What is Connect and how do the two apps work?",
    qNe: "Connect के हो र यसका दुईवटा एपले कसरी काम गर्छन्?",
    aEn: "Connect links travellers with manually verified local guides across Nepal using two focused apps: Connect User for travellers (browse guides, chat, agree on a price, and book securely) and Connect Guide for local guides (verify documents, publish tours, set rates, and earn).",
    aNe: "कनेक्टले नेपालभरका यात्रु र प्रमाणित स्थानीय गाइडलाई दुईवटा एपमार्फत जोड्छ: यात्रुका लागि Connect User (गाइड छान्न, च्याट गर्न, मूल्य तय गर्न र सुरक्षित बुकिङ गर्न) र गाइडका लागि Connect Guide (कागजात प्रमाणित गरी आफ्नै मूल्यमा टुर राख्न र कमाउन)।",
    link: { to: "/how-it-works", labelEn: "See how Connect works", labelNe: "कसरी चल्छ हेर्नुहोस्" },
  },
  {
    id: "download-launch",
    category: "apps",
    qEn: "How do I download the Android APK or iOS app?",
    qNe: "एन्ड्रोइड APK वा iOS एप कसरी डाउनलोड गर्ने?",
    aEn: "Our Android and iOS apps are preparing for launch. Leave your email on the Download page to receive the verified Android APK link (with SHA-256 checksum) or iOS TestFlight invite as soon as builds go live.",
    aNe: "हाम्रो एन्ड्रोइड र iOS एप छिट्टै आउँदैछ। डाउनलोड पृष्ठमा आफ्नो इमेल छोड्नुहोस् — एप उपलब्ध हुनेबित्तिकै प्रमाणित APK लिङ्क वा iOS TestFlight निमन्त्रणा तपाईंलाई पठाइनेछ।",
    link: { to: "/download", labelEn: "Open Download page", labelNe: "डाउनलोड पृष्ठ खोल्नुहोस्" },
  },
  {
    id: "how-to-book",
    category: "travellers",
    qEn: "Can I book a guide on the website, or only in the app?",
    qNe: "के वेबसाइटबाटै गाइड बुक गर्न मिल्छ कि एपबाट मात्र?",
    aEn: "All bookings and payments happen exclusively inside the Connect User mobile app — never on the website. This ensures your chat history, agreed quote, itinerary, and payment record remain protected in one place.",
    aNe: "सबै बुकिङ र भुक्तानी Connect User मोबाइल एपभित्रै मात्र हुन्छन् — वेबसाइटबाट होइन। यसो गर्दा तपाईंको च्याट, सहमति भएको मूल्य र यात्रा विवरण सुरक्षित रहन्छ।",
    link: { to: "/guides", labelEn: "Preview verified guides", labelNe: "गाइड सूची हेर्नुहोस्" },
  },
  {
    id: "pricing-negotiation",
    category: "travellers",
    qEn: "How does pricing work? Can I agree on a custom rate?",
    qNe: "मूल्य कसरी तय हुन्छ? के गाइडसँग सिधै मूल्य मिलाउन मिल्छ?",
    aEn: "Yes. You message your guide directly inside Connect User, discuss your dates and route, and agree on a fair custom price with zero middlemen before confirming your booking.",
    aNe: "मिल्छ। Connect User एपभित्रै गाइडसँग सिधै कुराकानी गरेर यात्राको मिति र मार्गअनुसार बिचौलिया बिना दुवैलाई मिल्ने उचित मूल्य तय गर्न सक्नुहुन्छ।",
    link: { to: "/trips", labelEn: "View sample trip budgets", labelNe: "यात्रा खर्च अनुमान हेर्नुहोस्" },
  },
  {
    id: "payments",
    category: "safety",
    qEn: "Which payment methods are accepted inside the app?",
    qNe: "एपभित्र कुन-कुन भुक्तानी माध्यम चल्छन्?",
    aEn: "Connect supports trusted Nepali digital wallets — eSewa, Khalti, Fonepay, and IME Pay — as well as Visa and Mastercard inside the mobile app.",
    aNe: "कनेक्ट मोबाइल एपभित्र नेपालका भरपर्दो वालेट इ-सेवा (eSewa), खल्ती (Khalti), फोनपे (Fonepay), आइएमई पे (IME Pay) साथै Visa र Mastercard बाट सुरक्षित भुक्तानी गर्न सकिन्छ।",
    link: { to: "/how-it-works", labelEn: "Learn about in-app booking", labelNe: "बुकिङ प्रक्रिया हेर्नुहोस्" },
  },
  {
    id: "destinations-permits",
    category: "travellers",
    qEn: "Which regions of Nepal does Connect cover?",
    qNe: "कनेक्टले नेपालका कुन-कुन गन्तव्य समेट्छ?",
    aEn: "Connect covers Kathmandu Valley, Pokhara, Chitwan, the Everest (Khumbu) Region, Annapurna, and Lumbini — with local guides who also help with TIMS, ACAP, and National Park permits.",
    aNe: "कनेक्टले काठमाडौँ उपत्यका, पोखरा, चितवन, सगरमाथा (खुम्बु) क्षेत्र, अन्नपूर्ण र लुम्बिनी समेट्छ। स्थानीय गाइडले टिम्स (TIMS), ACAP र निकुञ्ज अनुमति लिनसमेत मद्दत गर्छन्।",
    link: { to: "/destinations", labelEn: "Explore destinations", labelNe: "गन्तव्यहरू हेर्नुहोस्" },
  },
  {
    id: "guide-verification",
    category: "safety",
    qEn: "How are local guides verified before going live?",
    qNe: "स्थानीय गाइडलाई कसरी प्रमाणित गरिन्छ?",
    aEn: "Every guide submits a government-issued ID (citizenship or passport), their official trekking or city guide licence where applicable, and a clear photo. Our team reviews every document manually — unverified accounts cannot publish tours.",
    aNe: "हरेक गाइडले सरकारी परिचयपत्र (नागरिकता वा राहदानी), लागू हुने क्षेत्रमा गाइड इजाजतपत्र र स्पष्ट फोटो पठाउनुपर्छ। हाम्रो टोलीले प्रत्यक्ष जाँच गरेपछि मात्र खाता सक्रिय हुन्छ।",
    link: { to: "/safety", labelEn: "Read verification process", labelNe: "प्रमाणीकरण प्रक्रिया हेर्नुहोस्" },
  },
  {
    id: "become-guide",
    category: "guides",
    qEn: "How do I join Connect as a local guide?",
    qNe: "स्थानीय गाइडका रूपमा कनेक्टमा कसरी जोडिने?",
    aEn: "Download Connect Guide, set up your profile, and submit your ID and guide licence. Once approved by our team, you can create your own tours, set your own daily rates, and work on your own schedule. You can also pre-register right now on our Guides page.",
    aNe: "Connect Guide एप डाउनलोड गरी प्रोफाइल बनाउनुहोस् र परिचयपत्र तथा इजाजतपत्र पठाउनुहोस्। हाम्रो टोलीबाट स्वीकृत भएपछि आफ्नै टुर राखेर आफ्नै मूल्यमा काम गर्न सक्नुहुन्छ। अहिले नै गाइड पृष्ठमा पूर्व-दर्ता गर्न सकिन्छ।",
    link: { to: "/guides#become-a-guide", labelEn: "Pre-register as a guide", labelNe: "गाइड पूर्व-दर्ता गर्नुहोस्" },
  },
  {
    id: "guide-rates",
    category: "guides",
    qEn: "Do guides set their own prices and schedule?",
    qNe: "के गाइडले आफ्नै मूल्य र समय तोक्न पाउँछन्?",
    aEn: "Yes. Verified guides set their own tour rates, send custom offers directly in chat, and choose which dates they are available. Any applicable platform fee is shown transparently inside the Guide app before publishing.",
    aNe: "पाउँछन्। प्रमाणित गाइडले आफ्नै टुर मूल्य तोक्न, च्याटमै प्रस्ताव पठाउन र चाहेको दिन मात्र काम गर्न सक्छन्। कुनै सेवा शुल्क भए प्रकाशित गर्नुअघि नै एपमा प्रस्ट देखिन्छ।",
    link: { to: "/guides", labelEn: "Explore guide benefits", labelNe: "गाइड सुविधाहरू हेर्नुहोस्" },
  },
  {
    id: "report-safety",
    category: "safety",
    qEn: "What if there is a problem or cancellation during a trip?",
    qNe: "यात्राका क्रममा समस्या आए वा बुकिङ रद्द गर्नुपरे के गर्ने?",
    aEn: "Cancellation terms are shown upfront before you confirm in the app. If anything feels unsafe or goes wrong, use the in-app report button or our Safety page — our Nepal support team reviews every report and suspends accounts that violate our rules.",
    aNe: "बुकिङ पक्का गर्नुअघि नै रद्द नियम एपमा स्पष्ट देखाइन्छ। यात्रामा केही समस्या परे एपको रिपोर्ट बटन वा सुरक्षा पृष्ठ प्रयोग गर्नुहोस् — हाम्रो टोलीले तुरुन्त जाँच गरी कारबाही गर्छ।",
    link: { to: "/safety", labelEn: "Safety & report form", labelNe: "सुरक्षा र रिपोर्ट पृष्ठ" },
  },
  {
    id: "delete-account",
    category: "safety",
    qEn: "How can I delete my Connect account and personal data?",
    qNe: "मेरो कनेक्ट खाता र व्यक्तिगत डाटा कसरी मेटाउने?",
    aEn: "Delete your account anytime inside the app (Profile → Settings → Delete account) or submit a verified request on our Delete Account page. Personal data is permanently deleted or anonymised within 30 days.",
    aNe: "एपभित्र (Profile → Settings → Delete account) बाट वा हाम्रो खाता मेटाउने पृष्ठमार्फत जुनसुकै बेला अनुरोध पठाउन सकिन्छ। ३० दिनभित्र व्यक्तिगत डाटा स्थायी रूपमा मेटाइन्छ।",
    link: { to: "/delete-account", labelEn: "Account deletion page", labelNe: "खाता मेटाउने पृष्ठ" },
  },
];

const AI_STARTERS = [
  "How do I book a verified guide?",
  "What payments are accepted in-app?",
  "Everest Base Camp cost & permits?",
  "How do local guides get verified?",
];

function nowTime() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function makeTicketId() {
  return `CNT-${Math.floor(1000 + Math.random() * 9000)}`;
}

/**
 * Clean, professional Support Desk (Intercom/Zendesk-inspired, zero AI gimmicks):
 *  - Built-in EN / नेपाली switch right in the header
 *  - Tab 1: Structured Automated Q&A in both English and Nepali with category filters
 *  - Tab 2: Trained Connect English AI Assistant backed by POST /api/chat
 *  - Tab 3: Direct Human Support Team ticket form (saves to /admin/leads)
 */
export function LiveChat({ locale, siteName, supportEmail, phone, responseTime, whatsapp }: Props) {
  const [open, setOpen] = useState(false);
  const [uiLang, setUiLang] = useState<Locale>(locale);
  const [tab, setTab] = useState<"qa" | "ai" | "team">("qa");
  const [category, setCategory] = useState<QaCategory>("all");
  const [expandedQa, setExpandedQa] = useState<string | null>("what-is-connect");

  // Sync default chat language when site locale changes
  useEffect(() => {
    setUiLang(locale);
  }, [locale]);

  const isNe = uiLang === "ne";
  const h = (p: string) => href(locale, p);

  // Trained English AI Assistant state
  const [aiMessages, setAiMessages] = useState<AiMessage[]>(() => [
    {
      id: "ai-welcome",
      role: "assistant",
      text: "Hello. I'm the Connect AI Assistant, trained on Connect's verified guide directory, Nepal itineraries, permits, app downloads, in-app payments, verification, and account policies. Ask any question in English.",
      followUps: AI_STARTERS,
      time: "",
    },
  ]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const aiScrollRef = useRef<HTMLDivElement>(null);

  // Human Support Team form state
  const [dept, setDept] = useState("General Enquiry");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [details, setDetails] = useState("");
  const [sending, setSending] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [formErr, setFormErr] = useState(false);

  const departments = isNe
    ? ["यात्रा र बुकिङ सहयोग", "एप डाउनलोड / प्राविधिक समस्या", "गाइड दर्ता र प्रमाणीकरण", "साझेदारी र विज्ञापन", "सामान्य जिज्ञासा"]
    : ["Trip & Booking Assistance", "App Download / Technical Issue", "Guide Onboarding & Verification", "Partnerships & Advertising", "General Enquiry"];

  useEffect(() => {
    setDept(departments[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uiLang]);

  useEffect(() => {
    if (tab === "ai") {
      aiScrollRef.current?.scrollTo({ top: aiScrollRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [aiMessages, aiLoading, tab, open]);

  const filteredQa = category === "all" ? QA_ITEMS : QA_ITEMS.filter((item) => item.category === category);

  async function sendAiPrompt(rawText: string) {
    const q = rawText.trim();
    if (!q || aiLoading) return;

    const userMsg: AiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
      time: nowTime(),
    };

    const nextHistory = [...aiMessages, userMsg];
    setAiMessages(nextHistory);
    setAiInput("");
    setAiLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        links?: { label: string; href: string }[];
        followUps?: string[];
        escalate?: boolean;
      };
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.answer || "Please try rephrasing your question or contact our team directly.",
          links: data.links,
          followUps: data.followUps,
          escalate: data.escalate,
          time: nowTime(),
        },
      ]);
    } catch {
      setAiMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "I couldn't reach the assistant right now. You can browse the Quick Q&A tab or message our team directly.",
          escalate: true,
          time: nowTime(),
        },
      ]);
    } finally {
      setAiLoading(false);
    }
  }

  async function submitTicket(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !details.trim() || sending) return;
    setSending(true);
    setFormErr(false);

    const refCode = makeTicketId();
    try {
      const res = await fetch("/api/forms/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: userPhone.trim(),
          subject: `[Support ${refCode}] ${dept}`,
          message: details.trim(),
          locale: uiLang,
        }),
      });
      if (!res.ok) throw new Error("failed");
      setTicketId(refCode);
      setDetails("");
    } catch {
      setFormErr(true);
    } finally {
      setSending(false);
    }
  }

  const catLabels: { id: QaCategory; label: string }[] = isNe
    ? [
        { id: "all", label: "सबै" },
        { id: "apps", label: "एप" },
        { id: "travellers", label: "यात्रु" },
        { id: "guides", label: "गाइड" },
        { id: "safety", label: "भुक्तानी र सुरक्षा" },
      ]
    : [
        { id: "all", label: "All" },
        { id: "apps", label: "Apps" },
        { id: "travellers", label: "Travellers" },
        { id: "guides", label: "Guides" },
        { id: "safety", label: "Payments & Safety" },
      ];

  return (
    <>
      {/* Understated, professional Help & Support trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={isNe ? "सहायता केन्द्र खोल्नुहोस्" : "Open Help & Support"}
        className="fixed bottom-20 right-4 z-50 inline-flex min-h-[46px] items-center gap-2.5 rounded-full border border-stone-200/90 bg-mountain px-4 py-2.5 text-sm font-semibold text-white shadow-lift transition hover:bg-mountain-deep focus:outline-none dark:border-slate-700 md:bottom-6 md:right-6"
      >
        {open ? (
          <Icon name="close" className="h-4 w-4" />
        ) : (
          <Icon name="chat" className="h-4 w-4 text-brand-light" />
        )}
        <span>{open ? (isNe ? "बन्द गर्नुहोस्" : "Close") : isNe ? "सहायता केन्द्र" : "Help & Support"}</span>
      </button>

      {/* Clean Corporate Support Panel */}
      {open && (
        <div
          role="dialog"
          aria-label={isNe ? "Connect सहायता केन्द्र" : "Connect Support Desk"}
          className="fixed bottom-32 right-4 z-50 flex max-h-[min(620px,calc(100dvh-10rem))] w-[min(410px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F172A] md:bottom-20 md:right-6"
        >
          {/* Header with official logo & built-in EN / Nepali switch */}
          <div className="border-b border-stone-200 bg-white px-4 py-3.5 dark:border-slate-800 dark:bg-[#0F172A]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/connect-logo.png" alt="" className="h-8 w-8 object-contain" width={32} height={32} />
                <div>
                  <p className="text-sm font-bold leading-tight text-mountain dark:text-white">
                    {isNe ? `${siteName} सहायता` : `${siteName} Support`}
                  </p>
                  <p className="mt-0.5 text-[11px] text-stone-500 dark:text-slate-400">
                    {isNe ? `सामान्यतया ${responseTime} भित्र जवाफ` : `Typical reply within ${responseTime}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Instant EN / नेपाली toggle for Q&A and UI */}
                <div
                  className="inline-flex rounded-lg border border-stone-200 bg-stone-100 p-0.5 text-[11px] font-bold dark:border-slate-700 dark:bg-slate-800"
                  role="group"
                  aria-label="Support language"
                >
                  <button
                    type="button"
                    onClick={() => setUiLang("en")}
                    className={`rounded-md px-2 py-1 transition ${
                      uiLang === "en" ? "bg-white text-mountain shadow-sm dark:bg-slate-700 dark:text-white" : "text-stone-500 hover:text-mountain dark:text-slate-400"
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setUiLang("ne")}
                    className={`rounded-md px-2 py-1 transition ${
                      uiLang === "ne" ? "bg-white text-mountain shadow-sm dark:bg-slate-700 dark:text-white" : "text-stone-500 hover:text-mountain dark:text-slate-400"
                    }`}
                  >
                    नेपाली
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close support"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <Icon name="close" className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Clean Underline Navigation Tabs */}
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-stone-100 p-1 text-xs font-semibold dark:bg-slate-800/80">
              <button
                type="button"
                onClick={() => setTab("qa")}
                className={`rounded-lg py-2 transition ${
                  tab === "qa"
                    ? "bg-white text-mountain shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-stone-600 hover:text-mountain dark:text-slate-300"
                }`}
              >
                {isNe ? "प्रश्नोत्तर" : "Quick Q&A"}
              </button>
              <button
                type="button"
                onClick={() => setTab("ai")}
                className={`rounded-lg py-2 transition ${
                  tab === "ai"
                    ? "bg-white text-mountain shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-stone-600 hover:text-mountain dark:text-slate-300"
                }`}
              >
                {isNe ? "AI सहायता (EN)" : "AI Assistant"}
              </button>
              <button
                type="button"
                onClick={() => setTab("team")}
                className={`rounded-lg py-2 transition ${
                  tab === "team"
                    ? "bg-white text-mountain shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-stone-600 hover:text-mountain dark:text-slate-300"
                }`}
              >
                {isNe ? "टोलीसँग कुरा" : "Contact Team"}
              </button>
            </div>
          </div>

          {/* ───────────── TAB 1: STRUCTURED AUTOMATED Q&A (ENGLISH & NEPALI) ───────────── */}
          {tab === "qa" && (
            <div className="flex flex-1 flex-col overflow-hidden bg-stone-50/60 dark:bg-[#0B1322]">
              {/* Category Filter Strip */}
              <div className="flex gap-1.5 overflow-x-auto border-b border-stone-200/80 bg-white px-4 py-2.5 no-scrollbar dark:border-slate-800 dark:bg-[#0F172A]">
                {catLabels.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      category === c.id
                        ? "bg-mountain text-white dark:bg-brand"
                        : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              {/* Expandable Q&A Accordion */}
              <div className="flex-1 space-y-2 overflow-y-auto p-3.5">
                {filteredQa.map((item) => {
                  const isOpen = expandedQa === item.id;
                  return (
                    <div
                      key={item.id}
                      className="overflow-hidden rounded-xl border border-stone-200/90 bg-white transition dark:border-slate-800 dark:bg-[#101C30]"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedQa(isOpen ? null : item.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-start justify-between gap-3 px-3.5 py-3 text-left text-[13px] font-semibold leading-snug text-mountain hover:bg-stone-50/70 dark:text-white dark:hover:bg-slate-800/50"
                      >
                        <span>{isNe ? item.qNe : item.qEn}</span>
                        <span className={`mt-0.5 shrink-0 text-stone-400 transition-transform ${isOpen ? "rotate-180" : ""}`}>
                          <Icon name="chevron" className="h-4 w-4" />
                        </span>
                      </button>

                      {isOpen && (
                        <div className="border-t border-stone-100 bg-stone-50/60 px-3.5 py-3 text-xs leading-relaxed text-stone-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                          <p>{isNe ? item.aNe : item.aEn}</p>
                          {item.link && (
                            <Link
                              href={h(item.link.to)}
                              onClick={() => setOpen(false)}
                              className="mt-2.5 inline-flex items-center gap-1 font-semibold text-brand-deeper hover:underline dark:text-orange-300"
                            >
                              {isNe ? item.link.labelNe : item.link.labelEn}
                              <Icon name="arrow" className="h-3.5 w-3.5" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Clean Footer Escalation Bar */}
              <div className="flex items-center justify-between gap-2 border-t border-stone-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-[#0F172A]">
                <button
                  type="button"
                  onClick={() => setTab("ai")}
                  className="text-xs font-semibold text-mountain underline underline-offset-4 hover:text-brand-deeper dark:text-slate-200"
                >
                  {isNe ? "अन्य प्रश्न छ? AI सँग सोध्नुहोस् (English)" : "Specific question? Ask Connect AI"}
                </button>
                <button
                  type="button"
                  onClick={() => setTab("team")}
                  className="rounded-lg bg-mountain px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-mountain-deep dark:bg-brand"
                >
                  {isNe ? "टोलीलाई लेख्नुहोस्" : "Contact Team"}
                </button>
              </div>
            </div>
          )}

          {/* ───────────── TAB 2: TRAINED CONNECT AI ASSISTANT (ENGLISH) ───────────── */}
          {tab === "ai" && (
            <div className="flex flex-1 flex-col overflow-hidden bg-stone-50/70 dark:bg-[#0B1322]">
              <div className="border-b border-stone-200/80 bg-white px-4 py-2 text-[11px] font-medium text-stone-500 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-400">
                Trained on Connect guides, trips, Nepal permits, app downloads, payments & safety (English)
              </div>

              <div ref={aiScrollRef} className="flex-1 space-y-3 overflow-y-auto px-3.5 py-3.5">
                {aiMessages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                    <div
                      className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                        m.role === "user"
                          ? "rounded-br-sm bg-mountain text-white dark:bg-brand"
                          : "rounded-bl-sm border border-stone-200/90 bg-white text-stone-800 dark:border-slate-700 dark:bg-[#101C30] dark:text-slate-100"
                      }`}
                    >
                      <p>{m.text}</p>

                      {m.links && m.links.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-stone-100 pt-2 dark:border-slate-700/80">
                          {m.links.map((lk) => (
                            <Link
                              key={lk.href + lk.label}
                              href={lk.href.startsWith("/ne") ? lk.href : h(lk.href)}
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-mountain transition hover:bg-brand-soft hover:text-brand-deeper dark:bg-slate-800 dark:text-slate-200"
                            >
                              {lk.label}
                              <Icon name="arrow" className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {m.escalate && (
                        <button
                          type="button"
                          onClick={() => setTab("team")}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-deeper underline underline-offset-2 hover:text-brand dark:text-orange-300"
                        >
                          Message our human support team
                          <Icon name="arrow" className="h-3 w-3" />
                        </button>
                      )}
                    </div>

                    {m.role === "assistant" && m.followUps && m.followUps.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.followUps.map((fup) => (
                          <button
                            key={fup}
                            type="button"
                            onClick={() => sendAiPrompt(fup)}
                            className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 transition hover:border-brand/50 hover:text-brand-deeper dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            {fup}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {aiLoading && (
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3.5 py-2 text-xs text-stone-500 dark:border-slate-700 dark:bg-[#101C30] dark:text-slate-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-stone-400" />
                    Checking Connect knowledge base…
                  </div>
                )}
              </div>

              {/* Clean Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendAiPrompt(aiInput);
                }}
                className="flex items-center gap-2 border-t border-stone-200 bg-white p-3 dark:border-slate-800 dark:bg-[#0F172A]"
              >
                <input
                  type="text"
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  placeholder="Ask anything about Connect in English…"
                  aria-label="Ask Connect AI Assistant"
                  className="min-h-[42px] flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-mountain focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!aiInput.trim() || aiLoading}
                  aria-label="Send message"
                  className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-mountain text-white transition hover:bg-mountain-deep disabled:opacity-40 dark:bg-brand"
                >
                  <Icon name="send" className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}

          {/* ───────────── TAB 3: HUMAN SUPPORT TEAM DESK ───────────── */}
          {tab === "team" && (
            <div className="flex-1 overflow-y-auto bg-white p-4 dark:bg-[#0F172A]">
              {ticketId ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
                  <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <Icon name="check" className="h-5 w-5" />
                  </span>
                  <h4 className="mt-3 text-sm font-bold text-mountain dark:text-white">
                    {isNe ? "सन्देश प्राप्त भयो" : "Support Request Received"}
                  </h4>
                  <p className="mt-1 inline-block rounded-md bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800 ring-1 ring-emerald-200 dark:bg-slate-900 dark:text-emerald-300">
                    {ticketId}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
                    {isNe
                      ? "तपाईंको सन्देश हाम्रो सहयोग टोलीमा पुगेको छ। हामी छिट्टै इमेलमार्फत जवाफ दिनेछौं।"
                      : "Your message has been routed to our Nepal support team. We will respond directly by email."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTicketId(null)}
                    className="mt-4 rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-mountain hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {isNe ? "अर्को सन्देश पठाउनुहोस्" : "Send another message"}
                  </button>
                </div>
              ) : (
                <form onSubmit={submitTicket} className="space-y-3">
                  <div>
                    <h4 className="text-sm font-bold text-mountain dark:text-white">
                      {isNe ? "हाम्रो टोलीलाई सन्देश पठाउनुहोस्" : "Message the Connect Team"}
                    </h4>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-slate-400">
                      {isNe
                        ? "प्रश्न, गाइड दर्ता वा प्राविधिक सहयोगका लागि विवरण भर्नुहोस्।"
                        : "For bookings, guide verification, partnerships, or account assistance."}
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-700 dark:text-slate-300">
                      {isNe ? "विषय" : "Topic"}
                    </label>
                    <select
                      value={dept}
                      onChange={(e) => setDept(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-mountain focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700 dark:text-slate-300">
                        {isNe ? "नाम *" : "Name *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isNe ? "पूरा नाम" : "Full name"}
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-mountain focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-700 dark:text-slate-300">
                        {isNe ? "इमेल *" : "Email *"}
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@email.com"
                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-mountain focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-700 dark:text-slate-300">
                      {isNe ? "फोन / WhatsApp (ऐच्छिक)" : "Phone / WhatsApp (optional)"}
                    </label>
                    <input
                      type="tel"
                      value={userPhone}
                      onChange={(e) => setUserPhone(e.target.value)}
                      placeholder="+977 ..."
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-mountain focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-stone-700 dark:text-slate-300">
                      {isNe ? "सन्देश *" : "Message *"}
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      placeholder={isNe ? "हामी तपाईंलाई कसरी मद्दत गर्न सक्छौं?" : "How can our team help you?"}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 focus:border-mountain focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>

                  {formErr && (
                    <p className="text-xs font-medium text-red-600">
                      {isNe ? "पठाउन सकिएन। कृपया फेरि प्रयास गर्नुहोस्।" : "Could not send right now. Please try again."}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full rounded-xl bg-mountain py-2.5 text-sm font-semibold text-white transition hover:bg-mountain-deep disabled:opacity-50 dark:bg-brand"
                  >
                    {sending ? (isNe ? "पठाउँदै…" : "Sending…") : isNe ? "सन्देश पठाउनुहोस्" : "Send to Support Team"}
                  </button>
                </form>
              )}

              {/* Direct Channels (only shown when real values exist in config/settings) */}
              {(whatsapp || supportEmail || phone) && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3 dark:border-slate-800">
                  {whatsapp && (
                    <a
                      href={whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-brand/50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Icon name="chat" className="h-3.5 w-3.5 text-emerald-600" />
                      WhatsApp
                    </a>
                  )}
                  {supportEmail && (
                    <a
                      href={`mailto:${supportEmail}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-brand/50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Icon name="mail" className="h-3.5 w-3.5 text-brand" />
                      {isNe ? "इमेल" : "Email"}
                    </a>
                  )}
                  {phone && (
                    <a
                      href={`tel:${phone}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-brand/50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Icon name="phone" className="h-3.5 w-3.5 text-mountain dark:text-slate-300" />
                      {isNe ? "फोन" : "Call"}
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}
