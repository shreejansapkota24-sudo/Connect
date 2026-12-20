/**
 * Connect Nepal AI Assistant Knowledge & Prompt Engine.
 *
 * Strictly aligned with:
 *  - Accepted in-app payment methods ONLY: eSewa, Khalti, Mobile Banking, Visa, Mastercard
 *    (IME Pay merged with Khalti and must never be listed separately)
 *  - Bookings happen inside the Connect mobile app (not on the website)
 *  - Nepal's Privacy Act, 2075 (2018) and Nepal governing law
 *  - Natural, human copy with zero double hyphens, em dashes, or AI buzzwords
 *  - Complete FAQ context imported from data/support-faq.ts
 */
import { siteConfig, formatRange } from "@/config/site";
import { buildFaqContextText } from "@/data/support-faq";
import { TRIPS } from "@/data/trips";
import { getDestinationsWithCounts } from "@/data/destinations";
import { STARTER_POSTS } from "@/data/blog";

export interface ChatReply {
  answer: string;
  links: { label: string; href: string }[];
  escalate?: boolean;
}

const DESTS = getDestinationsWithCounts();
const ENABLED_PAYMENTS = siteConfig.paymentMethods.filter((p) => p.enabled).map((p) => p.name);

function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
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
export function buildConnectSystemPrompt(): string {
  const userApkState = siteConfig.apps.user.apkUrl
    ? `Available (${siteConfig.apps.user.version})`
    : "Coming soon (early access notify list open on /download)";
  const guideApkState = siteConfig.apps.guide.apkUrl
    ? `Available (${siteConfig.apps.guide.version})`
    : "Coming soon (early access notify list open on /download)";

  const destSummary = DESTS.map(
    (d) => `${d.nameEn} (best season: ${d.bestSeasonEn}, altitude: ${d.altitude}, temp: ${d.tempRange})`,
  ).join("; ");

  const tripSummary = TRIPS.map(
    (t) =>
      `${t.titleEn} (${t.days} days, ${t.difficulty}, estimate ${formatRange(t.priceMinNpr, t.priceMaxNpr, "NPR")}, permits: ${t.permitsEn.join(", ")})`,
  ).join("; ");

  const faqContext = buildFaqContextText();

  return `You are the official Help & Support assistant for Connect Nepal (https://connect-rosy-eta.vercel.app).

Style and voice rules:
- Write like a helpful, knowledgeable human member of a Nepali startup team in Kathmandu.
- Keep answers concise, clear, and friendly (usually 2 to 5 short sentences or clean numbered steps).
- Never use em dashes, double hyphens, ASCII arrows, decorative symbols, or emojis. Use commas, full stops, or colons.
- Avoid buzzwords such as seamless, unlock, or elevate.
- If a user asks something completely unrelated to Connect or travelling in Nepal, politely explain that you can only help with Connect and Nepal travel, then invite them to ask about guides, apps, safety, payments, or itineraries.

Complete knowledge of Connect Nepal:
- Overview: Connect links travellers with manually verified local guides across Nepal through two dedicated mobile apps: Connect User (for travellers) and Connect Guide (for local guides).
- Website booking rule: Travellers CANNOT book guides or pay on this website while the mobile apps are in development. All guide selection, chatting, price agreement, and bookings happen inside the Connect User mobile app.
- App release status: Connect User = ${userApkState}. Connect Guide = ${guideApkState}. Supports Android 8.0+ and iOS 15+.
- Guide verification: Every local guide submits a government ID (citizenship or passport), an official trekking or tourist guide licence where applicable, and a clear recent photo. Our team checks every document manually before the guide account goes live.
- Pricing and payments: Travellers chat directly with guides inside Connect User to plan routes and agree on a fair custom price with zero middlemen. Accepted in-app payment methods are strictly: ${ENABLED_PAYMENTS.join(", ")}.
- Safety and reporting: All chats and trip records stay inside the app. Travellers can report problems inside the app, via Talk with agent, or on /safety. Accounts that violate rules are suspended.
- Account deletion and privacy: Users can request account deletion inside the app (Profile, Settings, Delete account) or by contacting support. Privacy Policy is aligned with Nepal's Privacy Act, 2075 (2018).
- Legal terms: Terms & Conditions are governed by the laws of Nepal. Never invent fake PAN, registration, phone numbers, or email addresses.
- Contact: Kathmandu, Nepal. Users can reach a human via "Talk with agent" in the navbar or /contact.
- Destinations covered: ${destSummary}.
- Sample Nepal trips (informational estimates only): ${tripSummary}.

Official FAQ reference (stay 100% consistent with these answers):
${faqContext}`;
}

/** Grounded local fallback engine used when neither ANTHROPIC_API_KEY nor GEMINI_API_KEY is configured. */
export function answerConnectQuery(rawQuestion: string): ChatReply {
  const q = norm(rawQuestion);

  if (!q || q.length < 2) {
    return {
      answer:
        "Hello. I can help with anything related to Connect, including Connect User, Connect Guide, guide verification, payments, app downloads, safety, and travel in Nepal. What would you like to know?",
      links: [{ label: "How it works", href: "/how-it-works" }],
    };
  }

  if (/^(hi|hello|hey|namaste|namaskar|good morning|good afternoon|good evening|hii+)$/.test(q)) {
    return {
      answer:
        "Namaste. Welcome to Connect Help & Support. Ask me about our apps, how guides get verified, accepted payments, safety, Nepal permits, or sample trip plans.",
      links: [
        { label: "How it works", href: "/how-it-works" },
        { label: "App download", href: "/download" },
      ],
    };
  }

  if (hasAny(q, ["payment", "pay", "esewa", "khalti", "mobile banking", "visa", "mastercard", "card", "wallet", "npr", "usd", "eur", "currency"])) {
    return {
      answer: `All payments happen inside the Connect mobile app, not on this website. Accepted methods are ${ENABLED_PAYMENTS.join(", ")}. You can view informational trip estimates in NPR, USD, or EUR on our Sample Trips page.`,
      links: [
        { label: "Sample trips", href: "/trips" },
        { label: "How it works", href: "/how-it-works" },
      ],
    };
  }

  if (hasAny(q, ["what is connect", "how it works", "how does connect", "two apps", "connect user", "connect guide"])) {
    return {
      answer:
        "Connect links travellers with manually verified local guides across Nepal using two apps. Connect User lets travellers find guides, chat, agree on a fair price, and confirm bookings in-app. Connect Guide lets local guides verify their documents, publish tours, set their own rates, and earn.",
      links: [
        { label: "How it works", href: "/how-it-works" },
        { label: "For local guides", href: "/guides" },
      ],
    };
  }

  if (hasAny(q, ["download", "apk", "install", "ios", "iphone", "android", "testflight", "play store", "app store", "launch", "coming soon", "checksum", "sha256"])) {
    return {
      answer:
        "Both Connect User and Connect Guide are preparing for launch for Android 8.0+ and iOS 15+. Visit the Download page to leave your email, and we will notify you first as soon as the verified Android APK or iOS TestFlight invite opens.",
      links: [
        { label: "Download page", href: "/download" },
        { label: "Beta testing info", href: "/beta" },
      ],
    };
  }

  if (
    hasAny(q, ["book", "booking", "reserve", "negotiate", "price", "rate", "cost", "how much", "quote"]) &&
    !hasAny(q, ["everest", "annapurna", "chitwan", "pokhara", "kathmandu"])
  ) {
    return {
      answer:
        "Bookings are not taken on this website while the apps are in development. Once Connect User launches, you can browse verified guides, chat directly to agree on a fair price with zero middlemen, and confirm securely inside the app.",
      links: [
        { label: "How it works", href: "/how-it-works" },
        { label: "Sample trip estimates", href: "/trips" },
      ],
    };
  }

  if (
    hasAny(q, ["become a guide", "join as a guide", "verify", "verification", "verified", "licence", "license", "citizenship", "document", "approve", "approval", "earn", "commission"])
  ) {
    return {
      answer:
        "Every local guide submits a government ID (citizenship or passport), an official trekking or tourist guide licence where applicable, and a clear photo inside Connect Guide. Our team reviews every profile manually before approval. Once approved, guides set their own rates and schedule.",
      links: [
        { label: "Guides page", href: "/guides" },
        { label: "Safety & trust", href: "/safety" },
      ],
    };
  }

  if (hasAny(q, ["delete", "remove", "erase", "close account", "privacy", "privacy act", "personal data", "data"])) {
    return {
      answer:
        "Connect handles personal data in line with Nepal's Privacy Act, 2075 (2018). We do not sell user data. You can request account deletion inside the app under Profile, Settings, Delete account, or by contacting our support team.",
      links: [
        { label: "Privacy Policy", href: "/privacy" },
        { label: "Contact support", href: "/contact" },
      ],
    };
  }

  if (hasAny(q, ["terms", "policy", "refund", "cancel", "cancellation", "law", "dispute", "liability"])) {
    return {
      answer:
        "Connect operates under the laws of Nepal. Cancellation and refund terms are shown clearly in the app before you confirm any booking. You can read the complete rules in our Terms & Conditions and Privacy Policy.",
      links: [
        { label: "Terms & Conditions", href: "/terms" },
        { label: "Privacy Policy", href: "/privacy" },
      ],
    };
  }

  if (hasAny(q, ["safe", "safety", "trust", "report", "scam", "problem", "emergency", "complaint"])) {
    return {
      answer:
        "Every guide is manually verified before listing tours, and keeping chats and booking records inside the app protects both sides. If something feels wrong, report it inside the app, message us via Talk with agent, or visit our Safety page.",
      links: [
        { label: "Safety & trust", href: "/safety" },
        { label: "Contact us", href: "/contact" },
      ],
      escalate: true,
    };
  }

  if (hasAny(q, ["permit", "tims", "acap", "national park", "sagarmatha", "paperwork", "trekking permit"])) {
    return {
      answer:
        "Trekking permits depend on your route. Everest (Khumbu) uses Sagarmatha National Park and Khumbu rural municipality permits. Annapurna uses ACAP and a TIMS card. Chitwan requires a national park entry permit. Your verified Connect guide helps arrange them before the trip.",
      links: [
        { label: "Nepal permits guide", href: "/blog/nepal-trekking-permits-guide" },
        { label: "Sample trips", href: "/trips" },
      ],
    };
  }

  if (hasAny(q, ["best time", "season", "weather", "monsoon", "when to visit", "october", "november", "march", "april", "winter", "spring", "autumn"])) {
    return {
      answer:
        "Autumn (October to November) and Spring (March to May) offer the clearest mountain views and best trekking weather in Nepal. Winter (December to February) works well for lower regions like Kathmandu, Pokhara, Chitwan, and Lumbini.",
      links: [
        { label: "Best time to visit Nepal", href: "/blog/best-time-to-visit-nepal" },
        { label: "Destinations", href: "/destinations" },
      ],
    };
  }

  if (hasAny(q, ["altitude", "ams", "acclimat", "sick", "headache", "oxygen", "diamox"])) {
    return {
      answer:
        "Above 2,500 metres, climb gradually, include acclimatisation rest days, drink plenty of water, and descend immediately if Acute Mountain Sickness symptoms worsen. Always ensure your travel insurance covers high-altitude rescue.",
      links: [{ label: "Altitude sickness basics", href: "/blog/altitude-sickness-basics" }],
    };
  }

  if (hasAny(q, ["pack", "packing", "gear", "clothes", "jacket", "boots", "sleeping bag"])) {
    return {
      answer:
        "Pack in layers: broken-in hiking boots, moisture-wicking base layers, fleece, a warm down jacket, waterproof shell, sun protection, and a refillable bottle. Rental gear is widely available in Thamel and Lakeside.",
      links: [{ label: "Nepal packing list", href: "/blog/nepal-trekking-packing-list" }],
    };
  }

  // Specific Trip match
  const matchedTrip = TRIPS.find((t) => {
    const k = norm(t.titleEn);
    return (
      q.includes(k) ||
      (t.slug === "everest-base-camp" && hasAny(q, ["ebc", "everest base camp", "everest", "kala patthar"])) ||
      (t.slug === "annapurna-base-camp" && hasAny(q, ["abc", "annapurna base camp", "annapurna"])) ||
      (t.slug === "kathmandu-heritage-day" && hasAny(q, ["kathmandu", "heritage", "patan", "bhaktapur"])) ||
      (t.slug === "chitwan-safari" && hasAny(q, ["chitwan", "safari", "rhino", "jungle"])) ||
      (t.slug === "pokhara-adventure" && hasAny(q, ["pokhara", "sarangkot", "phewa"]))
    );
  });
  if (matchedTrip) {
    return {
      answer: `${matchedTrip.titleEn} runs ${matchedTrip.days} ${matchedTrip.days === 1 ? "day" : "days"} (${matchedTrip.difficulty}), with typical estimates around ${formatRange(matchedTrip.priceMinNpr, matchedTrip.priceMaxNpr, "NPR")}. Best season is ${matchedTrip.bestSeasonEn}. Required permits include ${matchedTrip.permitsEn.join(", ")}.`,
      links: [
        { label: "Sample trips", href: "/trips" },
        { label: "Destinations", href: `/destinations#${matchedTrip.destinationSlug}` },
      ],
    };
  }

  if (hasAny(q, ["contact", "email", "phone", "agent", "human", "support", "partner", "sponsor", "advertise"])) {
    return {
      answer: `You can message our Kathmandu team directly by clicking "Talk with agent" in the top navbar, or send us a note on our Contact page. Typical reply time is within ${siteConfig.legal.responseTimeEn}.`,
      links: [
        { label: "Contact page", href: "/contact" },
        { label: "Partners & advertise", href: "/advertise" },
      ],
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

  // Polite steer back to Connect & Nepal travel
  return {
    answer:
      "I am focused on helping with Connect Nepal and travelling in Nepal, including verified local guides, Connect User and Connect Guide apps, payments (eSewa, Khalti, Mobile Banking, Visa, Mastercard), safety, permits, and trip planning. Please ask about any of those, or click Talk with agent to reach our team.",
    links: [
      { label: "How it works", href: "/how-it-works" },
      { label: "Contact page", href: "/contact" },
    ],
  };
}
