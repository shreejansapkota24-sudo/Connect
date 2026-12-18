/**
 * Connect-Trained English AI Assistant Knowledge & Reasoning Engine.
 *
 * Grounded directly in Connect's real configuration, guide directory, itineraries,
 * destinations, permits, legal policies, and app distribution state.
 * Replies are short, natural, friendly, and formatted cleanly without em dashes or buzzwords.
 */
import { siteConfig, formatRange } from "@/config/site";
import { GUIDES } from "@/data/guides";
import { TRIPS } from "@/data/trips";
import { getDestinationsWithCounts } from "@/data/destinations";
import { STARTER_POSTS } from "@/data/blog";
import { SEED_FAQS } from "@/lib/seed-data";

export interface ChatActionLink {
  label: string;
  href: string;
}

export interface ChatReply {
  answer: string;
  links: ChatActionLink[];
  followUps: string[];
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

/** Builds a compact, accurate Connect system prompt if an optional external LLM key is configured. */
export function buildConnectSystemPrompt(): string {
  const userApkState = siteConfig.apps.user.apkUrl ? `Live APK available (${siteConfig.apps.user.version})` : "Coming soon (notify list open on /download)";
  const guideApkState = siteConfig.apps.guide.apkUrl ? `Live APK available (${siteConfig.apps.guide.version})` : "Coming soon (notify list open on /download)";
  const destList = DESTS.map((d) => `${d.nameEn} (${d.bestSeasonEn}, ${d.altitude})`).join(", ");

  return [
    "You are Connect Support, a concise and friendly human-style support assistant for Connect (Nepal's marketplace linking travellers with verified local guides).",
    "Style: keep replies to 2 or 3 short, clear sentences. Do not use em dashes, decorative symbols, or emojis.",
    `Two apps: Connect User (travellers, ${userApkState}) and Connect Guide (local guides, ${guideApkState}).`,
    `Bookings and payments happen only inside the mobile app, using ${ENABLED_PAYMENTS.join(", ")}.`,
    "Every guide must verify their government ID and guide licence before listing tours.",
    `Destinations covered: ${destList}.`,
  ].join(" ");
}

/** Deterministic Connect-trained English AI response engine (instant, concise, natural). */
export function answerConnectQuery(rawQuestion: string): ChatReply {
  const q = norm(rawQuestion);

  if (!q || q.length < 2) {
    return {
      answer:
        "Hi there. Ask me anything about Connect, such as finding a verified guide, how booking works, app downloads, payments, Nepal permits, or safety.",
      links: [
        { label: "How it works", href: "/how-it-works" },
        { label: "Find a guide", href: "/guides" },
      ],
      followUps: ["How it works", "Find a guide", "Safety", "Talk to a human"],
    };
  }

  // Greetings
  if (/^(hi|hello|hey|namaste|namaskar|good morning|good afternoon|good evening|yo|hii+)$/.test(q)) {
    return {
      answer:
        "Namaste! Happy to help you explore Connect. You can ask about finding verified local guides, how the app works, safety checks, or trip budgets.",
      links: [
        { label: "Find a guide", href: "/guides" },
        { label: "How it works", href: "/how-it-works" },
      ],
      followUps: ["How it works", "Find a guide", "Safety", "Talk to a human"],
    };
  }

  // Quick Reply 1: "How it works"
  if (q === "how it works" || q === "कसरी चल्छ" || hasAny(q, ["how does connect work", "how it works", "what is connect", "two apps"])) {
    return {
      answer:
        "Connect links travellers with verified local guides through two simple apps. Search by destination and reviews in Connect User, chat to agree on a fair price, and confirm your booking safely inside the app.",
      links: [
        { label: "Open How it works", href: "/how-it-works" },
        { label: "Get the apps", href: "/download" },
      ],
      followUps: ["Find a guide", "What payments are accepted?", "Safety"],
    };
  }

  // Quick Reply 2: "Find a guide"
  if (q === "find a guide" || q === "गाइड खोज्नुहोस्") {
    return {
      answer:
        "You can preview our local guides online by destination, language, speciality, and daily rate across Kathmandu, Pokhara, Chitwan, Everest, Annapurna, and Lumbini. Real bookings happen in the Connect User app.",
      links: [
        { label: "Browse guides", href: "/guides" },
        { label: "Explore destinations", href: "/destinations" },
      ],
      followUps: ["How are guides verified?", "Sample trip costs", "How it works"],
    };
  }

  // Quick Reply 3: "Safety"
  if (q === "safety" || q === "सुरक्षा" || hasAny(q, ["safe", "safety", "trust", "scam", "report", "problem", "issue", "complaint", "emergency", "fake"])) {
    return {
      answer:
        "Every guide submits their government ID and official guide licence for manual review before their profile goes live. Keeping all chats and payments inside the Connect app gives you a clear, protected trip record.",
      links: [
        { label: "Safety & trust", href: "/safety" },
        { label: "Contact support", href: "/contact" },
      ],
      followUps: ["What is the cancellation policy?", "Talk to a human"],
    };
  }

  // Quick Reply 4: "Talk to a human"
  if (
    q === "talk to a human" ||
    q === "मानिससँग कुरा गर्नुहोस्" ||
    hasAny(q, ["human", "agent", "person", "talk to someone", "contact", "email", "phone", "whatsapp", "real person"])
  ) {
    return {
      answer: `Sure, our support team in Kathmandu is happy to help directly (typical reply within ${siteConfig.legal.responseTimeEn}). You can send us a message on the Contact page or reach out by email.`,
      links: [{ label: "Open Contact page", href: "/contact" }],
      followUps: ["How it works", "Safety"],
      escalate: true,
    };
  }

  // Specific Guide Lookup
  const matchedGuide = GUIDES.find((g) => q.includes(norm(g.name)) || q.includes(norm(g.slug.replace(/-/g, " "))));
  if (matchedGuide) {
    return {
      answer: `${matchedGuide.name} guides in ${matchedGuide.regionLabelEn} with ${matchedGuide.experienceYears} years experience (rated ${matchedGuide.rating} out of 5). Speaks ${matchedGuide.languages.join(", ")}, with preview rates around ${formatRange(matchedGuide.priceMinNpr, matchedGuide.priceMaxNpr, "NPR")} per day.`,
      links: [
        { label: `View ${matchedGuide.name}`, href: `/guides/${matchedGuide.slug}` },
        { label: "All guides", href: "/guides" },
      ],
      followUps: ["How it works", "Safety", "Talk to a human"],
    };
  }

  // Specific Trip Lookup
  const matchedTrip = TRIPS.find((t) => {
    const k = norm(t.titleEn);
    return (
      q.includes(k) ||
      (t.slug === "everest-base-camp" && hasAny(q, ["ebc", "everest base camp", "kala patthar"])) ||
      (t.slug === "annapurna-base-camp" && hasAny(q, ["abc", "annapurna base camp", "annapurna sanctuary"])) ||
      (t.slug === "kathmandu-heritage-day" && hasAny(q, ["heritage day", "kathmandu tour", "kathmandu day", "newari"])) ||
      (t.slug === "chitwan-safari" && hasAny(q, ["chitwan safari", "rhino", "jungle safari", "tharu"])) ||
      (t.slug === "pokhara-adventure" && hasAny(q, ["pokhara adventure", "sarangkot", "phewa", "pokhara trip"]))
    );
  });
  if (matchedTrip) {
    return {
      answer: `${matchedTrip.titleEn} runs ${matchedTrip.days} ${matchedTrip.days === 1 ? "day" : "days"} (${matchedTrip.difficulty}), usually costing ${formatRange(matchedTrip.priceMinNpr, matchedTrip.priceMaxNpr, "NPR")}. Best season is ${matchedTrip.bestSeasonEn}, and required permits include ${matchedTrip.permitsEn.join(", ")}.`,
      links: [
        { label: "View sample trips", href: "/trips" },
        { label: "Find region guides", href: `/guides?destination=${matchedTrip.destinationSlug}` },
      ],
      followUps: ["What permits do I need?", "What payments are accepted?"],
    };
  }

  // Delete Account / Privacy
  if (
    hasAny(q, ["delete account", "remove account", "erase data", "delete my data", "privacy", "personal data", "gdpr", "close account"]) ||
    (hasAny(q, ["delete", "remove", "erase", "close"]) && hasAny(q, ["account", "data", "profile"]))
  ) {
    return {
      answer:
        "You can delete your account anytime inside the app (Profile, Settings, Delete account) or through our Delete Account page. Your profile, documents, and chat history are deleted or anonymised within 30 days.",
      links: [
        { label: "Delete account page", href: "/delete-account" },
        { label: "Privacy Policy", href: "/privacy" },
      ],
      followUps: ["Safety", "Talk to a human"],
    };
  }

  // Download / APK / iOS / Launch
  if (hasAny(q, ["download", "apk", "install", "ios", "iphone", "android", "testflight", "play store", "app store", "launch", "coming soon", "checksum", "sha256"])) {
    const hasApk = Boolean(siteConfig.apps.user.apkUrl || siteConfig.apps.guide.apkUrl);
    return {
      answer: hasApk
        ? `Connect User and Connect Guide are ready for download (${siteConfig.apps.user.minAndroid} and ${siteConfig.apps.user.minIos}). Head to our Download page to grab the Android APK or join the iOS TestFlight beta.`
        : "Our Android and iOS apps are preparing for launch. Visit the Download page to leave your email, and we will notify you first as soon as the builds go live.",
      links: [
        { label: "Download page", href: "/download" },
        { label: "Beta testing info", href: "/beta" },
      ],
      followUps: ["How it works", "How do I join as a guide?"],
    };
  }

  // Payments & Currencies
  if (hasAny(q, ["payment", "pay", "esewa", "khalti", "fonepay", "ime pay", "imepay", "visa", "mastercard", "card", "wallet", "npr", "usd", "eur", "currency"])) {
    return {
      answer: `All bookings and payments happen inside the Connect mobile app, not on the website. Accepted methods include ${ENABLED_PAYMENTS.join(", ")}, and you can browse estimated prices in NPR, USD, or EUR.`,
      links: [
        { label: "How it works", href: "/how-it-works" },
        { label: "Sample trips", href: "/trips" },
      ],
      followUps: ["Can I negotiate the price?", "Cancellation policy"],
    };
  }

  // Becoming a Guide / Verification
  if (
    hasAny(q, ["become a guide", "join as a guide", "guide app", "connect guide", "register guide", "guide licence", "guide license", "citizenship", "verify", "verification", "verified badge", "documents", "approve", "approval", "earn", "commission", "fee"]) ||
    (hasAny(q, ["guide", "local"]) && hasAny(q, ["join", "apply", "register", "sign up", "signup", "work", "licence", "license"]))
  ) {
    return {
      answer:
        "To join as a local guide, submit your government ID, guide licence (where applicable), and photo inside Connect Guide. Once our team verifies your documents, you can publish tours, set your own daily rates, and accept bookings.",
      links: [
        { label: "Apply as a guide", href: "/guides#become-a-guide" },
        { label: "Verification steps", href: "/safety" },
      ],
      followUps: ["Download apps", "Talk to a human"],
    };
  }

  // Booking & Pricing
  if (hasAny(q, ["book", "booking", "reserve", "negotiate", "bargain", "quote", "offer", "fair price", "how much", "cost", "price", "rate", "middlemen"])) {
    return {
      answer:
        "You book directly inside the Connect User app. Message a verified guide to agree on your route and a fair daily rate (typically NPR 2,800 to 6,500 per day depending on the region), then confirm in-app with local wallets or cards.",
      links: [
        { label: "Browse guides", href: "/guides" },
        { label: "Sample trip costs", href: "/trips" },
      ],
      followUps: ["What payments are accepted?", "Safety"],
    };
  }

  // Cancellations & Refunds
  if (hasAny(q, ["cancel", "cancellation", "refund", "money back", "reschedule"])) {
    return {
      answer:
        "Cancellation and refund rules are shown clearly inside the Connect app before you confirm any booking. If a trip needs changes or a guide cancels, our Nepal support team reviews the in-app booking record to help resolve it.",
      links: [
        { label: "Safety & refunds", href: "/safety" },
        { label: "Terms & Conditions", href: "/terms" },
      ],
      followUps: ["Talk to a human", "Safety"],
    };
  }

  // Permits / Seasons / Altitude / Packing
  if (hasAny(q, ["permit", "tims", "acap", "national park", "sagarmatha", "entry fee", "paperwork"])) {
    return {
      answer:
        "Required permits depend on your region: Khumbu uses Sagarmatha National Park and rural municipality permits, while Annapurna uses ACAP and TIMS. Verified Connect guides help you arrange them smoothly before your trek.",
      links: [
        { label: "Nepal permits guide", href: "/blog/nepal-trekking-permits-guide" },
        { label: "Sample trips", href: "/trips" },
      ],
      followUps: ["Best time to visit Nepal?", "Packing list for Nepal"],
    };
  }

  if (hasAny(q, ["best time", "season", "weather", "monsoon", "when to visit", "october", "november", "march", "april", "winter", "spring", "autumn"])) {
    return {
      answer:
        "The clearest trekking weather in Nepal is Autumn (October to November) and Spring (March to May). Kathmandu, Pokhara, Chitwan, and Lumbini are also great to visit through the cooler Winter months from December to February.",
      links: [
        { label: "Best time to visit article", href: "/blog/best-time-to-visit-nepal" },
        { label: "Destinations & weather", href: "/destinations" },
      ],
      followUps: ["What permits do I need?", "Find a guide"],
    };
  }

  if (hasAny(q, ["altitude", "ams", "acclimat", "sick", "headache", "oxygen", "diamox", "high altitude"])) {
    return {
      answer:
        "Above 2,500m, ascend gradually, include acclimatisation rest days, stay hydrated, and never climb higher if Acute Mountain Sickness symptoms worsen. On Connect, you can filter for First-Aid Trained high-altitude guides.",
      links: [
        { label: "Altitude safety guide", href: "/blog/altitude-sickness-basics" },
        { label: "Find mountain guides", href: "/guides" },
      ],
      followUps: ["Packing list for Nepal", "Everest Base Camp info"],
    };
  }

  if (hasAny(q, ["pack", "packing", "gear", "clothes", "jacket", "boots", "sleeping bag", "bring"])) {
    return {
      answer:
        "Pack in layers: worn-in boots, thermal base layers, fleece, a warm down jacket, rain shell, sun protection, and a refillable bottle. Rental gear is easy to find in Thamel and Lakeside, and your guide can advise beforehand.",
      links: [
        { label: "Nepal packing list", href: "/blog/nepal-trekking-packing-list" },
        { label: "Sample trips", href: "/trips" },
      ],
      followUps: ["Best time to visit Nepal?", "What permits do I need?"],
    };
  }

  // Specific Destination Match
  const matchedDest = DESTS.find(
    (d) =>
      q.includes(norm(d.nameEn)) ||
      q.includes(norm(d.slug.replace(/-/g, " "))) ||
      (d.slug === "everest-region" && hasAny(q, ["everest", "khumbu", "namche", "lukla"])) ||
      (d.slug === "annapurna" && hasAny(q, ["annapurna", "poon hill", "mardi"])) ||
      (d.slug === "kathmandu" && hasAny(q, ["kathmandu", "patan", "bhaktapur", "boudha", "thamel"])),
  );
  if (matchedDest) {
    return {
      answer: `${matchedDest.nameEn} is best visited during ${matchedDest.bestSeasonEn} (altitude ${matchedDest.altitude}, typical temperature ${matchedDest.tempRange}). Popular highlights include ${matchedDest.highlightsEn.join(", ")}.`,
      links: [
        { label: `${matchedDest.nameEn} guides`, href: `/guides?destination=${matchedDest.slug}` },
        { label: "All destinations", href: `/destinations#${matchedDest.slug}` },
      ],
      followUps: ["Find a guide", "Sample trip costs"],
    };
  }

  // Language / Legal / Partners
  if (hasAny(q, ["nepali", "english", "language", "bhasha", "translate"])) {
    return {
      answer:
        "Connect works in both English and Nepali across the website and mobile apps. You can switch languages anytime from the top navbar or inside this support window.",
      links: [{ label: "Switch to Nepali", href: "/ne" }],
      followUps: ["How it works", "Find a guide"],
    };
  }

  if (hasAny(q, ["pan", "company registration", "tourism licence", "legal", "registered", "demo", "about connect", "who made", "who built"])) {
    return {
      answer:
        "Connect is based in Kathmandu, Nepal and is currently in its pre-launch preview stage. Verified company registration and tourism licence documents will be published directly on our Safety and About pages once finalised.",
      links: [
        { label: "About Connect", href: "/about" },
        { label: "Safety & documents", href: "/safety" },
      ],
      followUps: ["When will the app launch?", "Talk to a human"],
    };
  }

  if (hasAny(q, ["advertise", "sponsor", "partner", "partnership", "hotel", "business"])) {
    return {
      answer:
        "Nepali tourism businesses and sponsors can partner with Connect for destination sponsorships and brand placements. Visit our Partners page or contact our team directly to discuss options.",
      links: [
        { label: "Partners & advertise", href: "/advertise" },
        { label: "Contact page", href: "/contact" },
      ],
      followUps: ["Talk to a human"],
    };
  }

  // Fallback overlap check across FAQs & Starter Blog Articles
  let bestFaq = { score: 0, a: "" };
  for (const f of SEED_FAQS) {
    const s = scoreOverlap(q, `${f.qEn} ${f.aEn}`);
    if (s > bestFaq.score) bestFaq = { score: s, a: f.aEn };
  }
  if (bestFaq.score >= 0.35) {
    return {
      answer: bestFaq.a,
      links: [{ label: "How it works", href: "/how-it-works" }],
      followUps: ["Find a guide", "Safety", "Talk to a human"],
    };
  }

  let bestPost = { score: 0, slug: "", title: "", excerpt: "" };
  for (const p of STARTER_POSTS) {
    const s = scoreOverlap(q, `${p.titleEn} ${p.excerptEn} ${p.bodyEn}`);
    if (s > bestPost.score) bestPost = { score: s, slug: p.slug, title: p.titleEn, excerpt: p.excerptEn };
  }
  if (bestPost.score >= 0.35) {
    return {
      answer: `${bestPost.title}: ${bestPost.excerpt}`,
      links: [{ label: `Read ${bestPost.title}`, href: `/blog/${bestPost.slug}` }],
      followUps: ["Find a guide", "Talk to a human"],
    };
  }

  return {
    answer:
      "I can help with anything related to Connect, including verified local guides, how the apps work, safety checks, Nepal permits, and downloads. Would you like to browse those or message our team?",
    links: [
      { label: "Contact page", href: "/contact" },
      { label: "How it works", href: "/how-it-works" },
    ],
    followUps: ["How it works", "Find a guide", "Safety", "Talk to a human"],
    escalate: true,
  };
}
