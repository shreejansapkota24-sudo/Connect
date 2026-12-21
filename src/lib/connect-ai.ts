/**
 * Connect Nepal AI Assistant Knowledge & Prompt Engine.
 *
 * Strictly grounded in:
 *  - data/connect-knowledge.ts (platform facts & guardrails)
 *  - data/support-faq.ts (27+ bilingual FAQs)
 *  - data/destinations.ts, data/trips.ts, data/blog.ts
 *  - NO unconfirmed payment method claims
 *  - Bilingual English & Nepali responses
 */
import { siteConfig, formatRange } from "@/config/site";
import { buildFaqContextText } from "@/data/support-faq";
import { CONNECT_KNOWLEDGE_SECTIONS } from "@/data/connect-knowledge";
import { TRIPS } from "@/data/trips";
import { getDestinationsWithCounts } from "@/data/destinations";
import { STARTER_POSTS } from "@/data/blog";

export interface ChatReply {
  answer: string;
  links: { label: string; href: string }[];
  escalate?: boolean;
}

const DESTS = getDestinationsWithCounts();

function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isDevanagari(s: string): boolean {
  return /[\u0900-\u097F]/.test(s);
}

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}

function scoreOverlap(query: string, corpus: string): number {
  const qWords = norm(query)
    .split(" ")
    .filter((w) => w.length > 2);
  if (!qWords.length) return 0;
  const target = norm(corpus);
  let hits = 0;
  for (const w of qWords) {
    if (target.includes(w)) hits += 1;
  }
  return hits / qWords.length;
}

/**
 * Detailed system prompt for Claude / Gemini API calls.
 * Contains complete website knowledge + every FAQ item so responses stay consistent.
 */
export function buildConnectSystemPrompt(locale: "en" | "ne" = "en"): string {
  const userApkState = siteConfig.apps.user.apkUrl
    ? `Available (${siteConfig.apps.user.version})`
    : "Preparing for launch (launch list open on /download and homepage)";
  const guideApkState = siteConfig.apps.guide.apkUrl
    ? `Available (${siteConfig.apps.guide.version})`
    : "Preparing for launch (launch list open on /download and homepage)";

  const destSummary = DESTS.map(
    (d) => `${d.nameEn} (best season: ${d.bestSeasonEn}, altitude: ${d.altitude}, temp: ${d.tempRange})`,
  ).join("; ");

  const tripSummary = TRIPS.map(
    (t) =>
      `${t.titleEn} (${t.days} days, ${t.difficulty}, estimate ${formatRange(t.priceMinNpr, t.priceMaxNpr, "NPR")}, permits: ${t.permitsEn.join(", ")})`,
  ).join("; ");

  const knowledgeText = CONNECT_KNOWLEDGE_SECTIONS.map((s) => `- ${s.topic}: ${s.content}`).join("\n");
  const faqContext = buildFaqContextText();

  return `You are the official Connect AI Assistant for Connect Nepal (${siteConfig.siteUrl}).
Default response language preference: ${locale === "ne" ? "Nepali (natural conversational Nepali in Devanagari script)" : "English"}. If the user writes in Nepali, respond in natural Nepali; if they write in English, respond in clear English.

Style and accuracy rules:
- Write warmly and clearly like a knowledgeable member of Connect's Kathmandu team.
- Keep answers concise (usually 2 to 5 sentences or short numbered steps).
- Never use em dashes, double hyphens, ASCII arrows, or emojis.
- NEVER invent platform features, payment methods, refund promises, booking statuses, PAN/registration numbers, phone numbers, or email addresses.
- IMPORTANT: Payment methods are NOT yet confirmed. Never claim that eSewa, Khalti, Mobile Banking, Visa, Mastercard, or any specific provider is officially supported. If asked about payments, explain honestly that payment options are being finalised and will be confirmed inside the mobile app before launch.
- If a question cannot be answered from verified Connect facts or needs account-specific assistance, politely advise the user to click the Human Agent tab ("Talk with a Human Agent") or visit /contact.
- If a question is unrelated to Connect or travelling in Nepal, politely steer back to what you can help with.

App status:
- Connect User: ${userApkState}
- Connect Guide: ${guideApkState}

Verified platform knowledge:
${knowledgeText}

Featured Nepal destinations:
${destSummary}

Informational sample trip plans:
${tripSummary}

Official FAQ reference (stay consistent with these answers):
${faqContext}`;
}

/** Grounded local fallback engine used when neither ANTHROPIC_API_KEY nor GEMINI_API_KEY is configured. */
export function answerConnectQuery(rawQuestion: string, locale: "en" | "ne" = "en"): ChatReply {
  const q = norm(rawQuestion);
  const useNe = locale === "ne" || isDevanagari(rawQuestion);

  if (!q || q.length < 2) {
    return {
      answer: useNe
        ? "नमस्ते! म Connect सम्बन्धी प्रश्न, स्थानीय गाइड, यात्रा योजना, सुरक्षा, अनुमति र एप लन्चबारे सहयोग गर्न सक्छु। के जान्न चाहनुहुन्छ?"
        : "Hello. I can help with Connect, finding or becoming a local guide, Nepal destinations, permits, safety, and mobile app availability. What would you like to know?",
      links: [{ label: useNe ? "कसरी चल्छ" : "How it works", href: "/how-it-works" }],
    };
  }

  if (/^(hi|hello|hey|namaste|namaskar|good morning|good afternoon|good evening|hii+|नमस्ते|नमस्कार)$/.test(q)) {
    return {
      answer: useNe
        ? "नमस्ते! Connect मा स्वागत छ। गाइड खोज्ने, प्रमाणित गाइड बन्ने, नेपालका गन्तव्य, अनुमति वा एप लन्चबारे सोध्न सक्नुहुन्छ।"
        : "Namaste! Welcome to Connect. Ask me how Connect works, how to find or verify as a guide, Nepal destinations, permits, or upcoming app availability.",
      links: [
        { label: useNe ? "कसरी चल्छ" : "How it works", href: "/how-it-works" },
        { label: useNe ? "एप डाउनलोड" : "Mobile apps", href: "/download" },
      ],
    };
  }

  if (
    hasAny(q, [
      "payment",
      "pay",
      "esewa",
      "khalti",
      "mobile banking",
      "visa",
      "mastercard",
      "card",
      "wallet",
      "भुक्तानी",
      "पैसा",
      "तिर्ने",
    ])
  ) {
    return {
      answer: useNe
        ? "Connect मोबाइल एपभित्र प्रयोग हुने भुक्तानी माध्यमहरू अझै अन्तिम रूप दिइँदैछन्। आधिकारिक रूपमा निश्चित भएपछि एपभित्रै स्पष्ट जानकारी दिइनेछ। यो वेबसाइटमा कुनै भुक्तानी हुँदैन।"
        : "Supported in-app payment methods are still being finalised and have not been officially confirmed yet. Once ready, confirmed options will be shown clearly inside the Connect mobile app. This website does not accept payments.",
      links: [{ label: useNe ? "कसरी चल्छ" : "How it works", href: "/how-it-works" }],
    };
  }

  if (
    hasAny(q, [
      "how does connect work",
      "how connect works",
      "what is connect",
      "how it works",
      "two apps",
      "connect user",
      "connect guide",
      "कसरी चल्छ",
      "के हो",
    ])
  ) {
    return {
      answer: useNe
        ? "Connect ले दुईवटा एपमार्फत यात्रु र प्रमाणित स्थानीय गाइडलाई जोड्छ। यात्रुले Connect User मा गाइड खोज्छन्, च्याटमा यात्रा र मूल्य सहमति गर्छन् र एपभित्रै बुकिङ विवरण पक्का गर्छन्। गाइडले Connect Guide मा कागजात पेश गरी टोलीबाट प्रमाणित भएपछि टुर राख्न पाउँछन्।"
        : "Connect links travellers and manually verified local guides through two apps. Travellers use Connect User to browse guides, chat, agree on a fair custom price, and confirm trip details in-app. Local guides use Connect Guide to verify their documents, publish tours, set their own rates, and manage bookings.",
      links: [
        { label: useNe ? "कसरी चल्छ" : "How it works", href: "/how-it-works" },
        { label: useNe ? "स्थानीय गाइडका लागि" : "For local guides", href: "/guides" },
      ],
    };
  }

  if (
    hasAny(q, [
      "itinerary",
      "trip planner",
      "plan my trip",
      "plan a trip",
      "schedule",
      "days in nepal",
      "यात्रा योजना",
      "ट्रिप प्लानर",
    ])
  ) {
    return {
      answer: useNe
        ? "तपाईं हाम्रो AI नेपाल यात्रा योजनाकार (/trip-planner) मा गन्तव्य, दिन, बजेट, कठिनाइ र भाषा छानेर दिन-प्रतिदिनको मस्यौदा र उपयुक्त गाइड श्रेणी तुरुन्त तयार गर्न सक्नुहुन्छ।"
        : "Try our live AI Nepal Trip Planner at /trip-planner. Pick your destination, number of days, difficulty, preferred language, and group type to generate a tailored draft itinerary, permits checklist, and recommended guide specialty.",
      links: [
        { label: useNe ? "AI ट्रिप प्लानर" : "AI Trip Planner", href: "/trip-planner" },
        { label: useNe ? "नमुना यात्रा" : "Sample trips", href: "/trips" },
      ],
    };
  }

  if (
    hasAny(q, [
      "find a local guide",
      "find a guide",
      "search guide",
      "choose guide",
      "hire guide",
      "गाइड कसरी खोज्ने",
      "गाइड खोज",
    ])
  ) {
    return {
      answer: useNe
        ? "Connect User एपभित्र गन्तव्य, बोल्ने भाषा, अनुभव र मूल्याङ्कन हेरेर स्थानीय गाइड खोज्न सकिन्छ। हाम्रो टोलीले परिचयपत्र र इजाजतपत्र जाँचेको प्रमाणित चिह्न भएको प्रोफाइल रोज्नुहोस्, र च्याटमार्फत यात्रा योजना बनाउनुहोस्।"
        : "Once Connect User launches, you can browse local guides by destination, spoken language, specialities, and ratings. Look for the verified badge confirming our team checked their ID and licence documents, then message them directly in chat to plan your trip.",
      links: [
        { label: useNe ? "गन्तव्यहरू" : "Destinations", href: "/destinations" },
        { label: useNe ? "यात्रुका लागि" : "For travellers", href: "/tourists" },
      ],
    };
  }

  if (
    hasAny(q, [
      "become a verified guide",
      "become a guide",
      "join as a guide",
      "verify",
      "verification",
      "verified",
      "licence",
      "license",
      "citizenship",
      "document",
      "प्रमाणित गाइड",
      "कागजात",
      "गाइड बन्ने",
    ])
  ) {
    return {
      answer: useNe
        ? "प्रमाणित गाइड बन्न Connect Guide मा सरकारी परिचयपत्र (नागरिकता वा राहदानी), लागू हुने क्षेत्रमा गाइड इजाजतपत्र र स्पष्ट फोटो पठाउनुहोस्। हाम्रो टोलीले हरेक कागजात प्रत्यक्ष जाँचेपछि मात्र खाता सक्रिय हुन्छ। अहिले Guides पृष्ठमा पूर्व-दर्ता गर्न सकिन्छ।"
        : "To become a verified guide, install Connect Guide when released and upload a government ID (citizenship or passport), your trekking or tourist guide licence where applicable, and a clear recent photo. Our team checks every application manually before approval. You can pre-register right now on our Guides page.",
      links: [
        { label: useNe ? "गाइड पृष्ठ" : "Guides page", href: "/guides" },
        { label: useNe ? "सुरक्षा र विश्वास" : "Safety & trust", href: "/safety" },
      ],
    };
  }

  if (
    hasAny(q, [
      "best destination",
      "where to go",
      "destinations in nepal",
      "places to visit",
      "गन्तव्य",
      "कहाँ घुम्ने",
    ])
  ) {
    return {
      answer: useNe
        ? "Connect ले नेपालका ६ प्रमुख क्षेत्र समेट्छ: काठमाडौँ उपत्यका (सम्पदा), पोखरा (ताल र सूर्योदय), चितवन (जंगल सफारी), सगरमाथा क्षेत्र (उच्च हिमाली पदयात्रा), अन्नपूर्ण (विविध पदमार्ग) र लुम्बिनी (शान्त तीर्थस्थल)। प्रत्येक क्षेत्रको विस्तृत जानकारी Destinations पृष्ठमा छ।"
        : "Connect covers six featured regions in Nepal: Kathmandu Valley for living heritage, Pokhara for lakes and sunrise hikes, Chitwan for wildlife safaris, Everest Region for high-altitude Khumbu treks, Annapurna for diverse mountain routes, and Lumbini for Buddhist heritage. Explore full guides on our Destinations page.",
      links: [
        { label: useNe ? "गन्तव्यहरू" : "Destinations", href: "/destinations" },
        { label: useNe ? "नमुना यात्रा" : "Sample trips", href: "/trips" },
      ],
    };
  }

  if (
    hasAny(q, [
      "download",
      "apk",
      "install",
      "ios",
      "iphone",
      "android",
      "testflight",
      "play store",
      "app store",
      "launch",
      "coming soon",
      "डाउनलोड",
      "एप",
    ])
  ) {
    return {
      answer: useNe
        ? "Connect User र Connect Guide दुवै Android 8.0+ र iOS 15+ का लागि लन्चको तयारीमा छन्। Download पृष्ठ वा गृहपृष्ठको लन्च सूचीमा इमेल राख्नुहोस्, एप तयार हुनेबित्तिकै हामी तपाईंलाई सूचित गर्नेछौं।"
        : "Both Connect User and Connect Guide are preparing for launch on Android 8.0+ and iOS 15+. Join the launch list on the homepage or visit the Download page to get notified as soon as downloads open.",
      links: [{ label: useNe ? "डाउनलोड पृष्ठ" : "Download page", href: "/download" }],
    };
  }

  if (hasAny(q, ["book", "booking", "reserve", "price", "negotiate", "बुकिङ", "मूल्य"])) {
    return {
      answer: useNe
        ? "यो वेबसाइटमा बुकिङ हुँदैन। Connect User एप आएपछि तपाईं प्रमाणित गाइड छान्नुहुन्छ, च्याटमै यात्रा योजना र उचित मूल्यमा सहमति गर्नुहुन्छ, र एपभित्रै बुकिङ विवरण पक्का गर्नुहुन्छ।"
        : "Bookings are not made on this website while the apps are preparing for launch. Inside Connect User, you browse verified guides, chat to plan your route and agree on a fair custom price, and confirm your booking details directly in the app.",
      links: [
        { label: useNe ? "कसरी चल्छ" : "How it works", href: "/how-it-works" },
        { label: useNe ? "नमुना यात्रा" : "Sample trips", href: "/trips" },
      ],
    };
  }

  if (hasAny(q, ["delete", "erase", "close account", "privacy", "data", "खाता मेटाउने", "गोपनीयता"])) {
    return {
      answer: useNe
        ? "कनेक्ट नेपालको गोपनीयता ऐन, २०७५ अनुरूप डाटा सुरक्षा अभ्यास पालना गर्छ। एपभित्र Profile, Settings, Delete account बाट वा हाम्रो सहयोग टोलीलाई सम्पर्क गरेर खाता मेटाउन अनुरोध गर्न सकिन्छ।"
        : "Connect follows practices aligned with Nepal's Privacy Act, 2075 (2018) and does not sell personal data. You can request account deletion inside the app under Profile, Settings, Delete account, or by contacting our support team.",
      links: [
        { label: useNe ? "गोपनीयता नीति" : "Privacy Policy", href: "/privacy" },
        { label: useNe ? "सम्पर्क पृष्ठ" : "Contact page", href: "/contact" },
      ],
    };
  }

  if (hasAny(q, ["safe", "safety", "report", "scam", "problem", "emergency", "सुरक्षा", "रिपोर्ट", "समस्या"])) {
    return {
      answer: useNe
        ? "हरेक गाइडलाई अनुमोदनअघि प्रत्यक्ष प्रमाणित गरिन्छ र सबै कुराकानी एपभित्रै सुरक्षित रहन्छ। कुनै समस्या भए एपको रिपोर्ट बटन, मानव एजेन्ट ट्याब वा Safety पृष्ठमार्फत तुरुन्त जानकारी दिनुहोस्।"
        : "Every guide completes manual ID and licence checks before listing tours, and keeping chats inside the app protects both sides. If something needs attention, report it in the app, switch to the Human Agent tab, or visit our Safety page.",
      links: [{ label: useNe ? "सुरक्षा र विश्वास" : "Safety & trust", href: "/safety" }],
      escalate: true,
    };
  }

  if (hasAny(q, ["permit", "tims", "acap", "national park", "sagarmatha", "अनुमति", "परमिट"])) {
    return {
      answer: useNe
        ? "क्षेत्रअनुसार अनुमति फरक हुन्छ: सगरमाथाका लागि सगरमाथा राष्ट्रिय निकुञ्ज र खुम्बु गाउँपालिका अनुमति, अन्नपूर्णका लागि ACAP र TIMS कार्ड, र चितवनका लागि निकुञ्ज प्रवेश अनुमति चाहिन्छ।"
        : "Permits vary by region. Everest requires Sagarmatha National Park and Khumbu Pasang Lhamu rural municipality permits. Annapurna requires ACAP and a TIMS card. Chitwan requires a national park entry permit. Your verified local guide helps arrange them.",
      links: [
        { label: useNe ? "परमिट जानकारी" : "Nepal permits guide", href: "/blog/nepal-trekking-permits-guide" },
        { label: useNe ? "गन्तव्यहरू" : "Destinations", href: "/destinations" },
      ],
    };
  }

  if (hasAny(q, ["best time", "season", "weather", "monsoon", "when to visit", "मौसम", "कहिले"])) {
    return {
      answer: useNe
        ? "नेपाल पदयात्राका लागि असोज देखि मंसिर (शरद) र चैत देखि जेठ (वसन्त) उत्कृष्ट समय हुन्। जाडोयाम (पुष देखि फागुन) काठमाडौँ, पोखरा, चितवन र लुम्बिनी घुम्न सहज हुन्छ।"
        : "Autumn (October to November) and Spring (March to May) offer the clearest mountain views and best trekking conditions. Winter (December to February) works well for Kathmandu, Pokhara, Chitwan, and Lumbini.",
      links: [{ label: useNe ? "उपयुक्त मौसम" : "Best time to visit", href: "/blog/best-time-to-visit-nepal" }],
    };
  }

  if (hasAny(q, ["altitude", "ams", "sick", "headache", "उचाइ", "लेक"])) {
    return {
      answer: useNe
        ? "२,५०० मिटरमाथि बिस्तारै चढ्नुहोस्, अनुकूलन आराम दिन लिनुहोस्, पर्याप्त पानी पिउनुहोस् र लक्षण बढे तुरुन्त तल झर्नुहोस्। उच्च उचाइ उद्धार समेट्ने बीमा अनिवार्य राख्नुहोस्।"
        : "Above 2,500 metres, climb gradually, schedule acclimatisation rest days, stay hydrated, and descend if symptoms worsen. Always carry insurance covering high-altitude rescue.",
      links: [{ label: useNe ? "लेक लाग्ने जानकारी" : "Altitude sickness basics", href: "/blog/altitude-sickness-basics" }],
    };
  }

  if (hasAny(q, ["pack", "gear", "clothes", "jacket", "boots", "प्याकिङ", "लुगा"])) {
    return {
      answer: useNe
        ? "तह-तहका लुगा, प्रयोग भइसकेका ट्रेकिङ जुत्ता, फ्लीस, डाउन ज्याकेट, वाटरप्रुफ ज्याकेट, घामबाट जोगिने चस्मा र पानीको बोतल राख्नुहोस्। काठमाडौँ र पोखरामा सामान भाडामा पनि पाइन्छ।"
        : "Pack in layers: broken-in boots, moisture-wicking base layers, fleece, a warm down jacket, waterproof shell, sun protection, and a refillable bottle. Rental gear is widely available in Thamel and Lakeside.",
      links: [{ label: useNe ? "प्याकिङ सूची" : "Nepal packing list", href: "/blog/nepal-trekking-packing-list" }],
    };
  }

  // Specific trip match
  const matchedTrip = TRIPS.find((t) => {
    const k = norm(t.titleEn);
    return (
      q.includes(k) ||
      (t.slug === "everest-base-camp" && hasAny(q, ["ebc", "everest", "सगरमाथा"])) ||
      (t.slug === "annapurna-base-camp" && hasAny(q, ["abc", "annapurna", "अन्नपूर्ण"])) ||
      (t.slug === "kathmandu-heritage-day" && hasAny(q, ["kathmandu", "patan", "bhaktapur", "काठमाडौँ"])) ||
      (t.slug === "chitwan-safari" && hasAny(q, ["chitwan", "safari", "rhino", "चितवन"])) ||
      (t.slug === "pokhara-adventure" && hasAny(q, ["pokhara", "sarangkot", "phewa", "पोखरा"]))
    );
  });
  if (matchedTrip) {
    return {
      answer: useNe
        ? `${matchedTrip.titleNe} ${matchedTrip.days} दिनको (${matchedTrip.difficultyNe}) यात्रा हो। उत्तम समय ${matchedTrip.bestSeasonNe} हो। अनुमानित जानकारी र अनुमति विवरण Sample Trips पृष्ठमा हेर्न सकिन्छ।`
        : `${matchedTrip.titleEn} runs ${matchedTrip.days} ${matchedTrip.days === 1 ? "day" : "days"} (${matchedTrip.difficulty}). Best season is ${matchedTrip.bestSeasonEn}. Typical reference estimates are around ${formatRange(matchedTrip.priceMinNpr, matchedTrip.priceMaxNpr, "NPR")}, and required permits include ${matchedTrip.permitsEn.join(", ")}.`,
      links: [
        { label: useNe ? "नमुना यात्रा" : "Sample trips", href: "/trips" },
        { label: useNe ? "गन्तव्य विवरण" : "Destination guide", href: `/destinations/${matchedTrip.destinationSlug}` },
      ],
    };
  }

  if (hasAny(q, ["contact", "email", "phone", "agent", "human", "support", "सम्पर्क", "एजेन्ट", "मानव"])) {
    return {
      answer: useNe
        ? "मानव सहयोगका लागि यही सहायता प्यानलको 'मानव एजेन्ट' ट्याबमा जानुहोस् वा हाम्रो Contact पृष्ठ प्रयोग गर्नुहोस्।"
        : "For personal assistance, switch to the Human Agent tab right inside this panel or send us a message through the Contact page.",
      links: [{ label: useNe ? "सम्पर्क पृष्ठ" : "Contact page", href: "/contact" }],
      escalate: true,
    };
  }

  // Overlap check against blog posts
  let bestPost = { score: 0, slug: "", title: "", excerpt: "" };
  for (const p of STARTER_POSTS) {
    const s = scoreOverlap(q, `${p.titleEn} ${p.excerptEn} ${p.bodyEn}`);
    if (s > bestPost.score) bestPost = { score: s, slug: p.slug, title: p.titleEn, excerpt: p.excerptEn };
  }
  if (bestPost.score >= 0.35) {
    return {
      answer: `${bestPost.title}: ${bestPost.excerpt}`,
      links: [{ label: bestPost.title, href: `/blog/${bestPost.slug}` }],
    };
  }

  return {
    answer: useNe
      ? "मसँग यस प्रश्नको पक्का उत्तर अहिले उपलब्ध छैन। कृपया Connect एप, प्रमाणित गाइड, नेपालका गन्तव्य वा अनुमतिबारे सोध्नुहोस्, अथवा सिधै हाम्रो मानव एजेन्ट ट्याबबाट टोलीसँग जोडिनुहोस्।"
      : "I do not have a confirmed answer for that specific question. I can help with Connect apps, verified local guides, Nepal destinations, permits, and safety, or you can switch to the Human Agent tab to reach our team directly.",
    links: [{ label: useNe ? "सम्पर्क पृष्ठ" : "Contact page", href: "/contact" }],
    escalate: true,
  };
}
