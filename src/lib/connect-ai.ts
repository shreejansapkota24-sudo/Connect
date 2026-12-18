/**
 * Connect-Trained English AI Assistant Knowledge & Reasoning Engine.
 *
 * Grounded directly in Connect's real configuration, guide directory, itineraries,
 * destinations, permits/travel articles, legal policies, and app distribution state.
 * Never fabricates legal numbers, fake phone numbers, or web bookings.
 *
 * Works 100% locally with zero paid API keys. If GEMINI_API_KEY or OPENAI_API_KEY
 * is ever configured in the environment, /api/chat automatically enhances answers
 * using this same grounded Connect system prompt with clean fallback to this engine.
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
  const userApkState = siteConfig.apps.user.apkUrl ? `Live APK available (${siteConfig.apps.user.version})` : "Coming soon (early access notify list open on /download)";
  const guideApkState = siteConfig.apps.guide.apkUrl ? `Live APK available (${siteConfig.apps.guide.version})` : "Coming soon (early access notify list open on /download)";
  const destList = DESTS.map((d) => `${d.nameEn} (best season: ${d.bestSeasonEn}, altitude: ${d.altitude}, temp: ${d.tempRange}, preview guides: ${d.guidesCount})`).join("; ");
  const tripList = TRIPS.map((t) => `${t.titleEn} (${t.days} days, ${t.difficulty}, ${formatRange(t.priceMinNpr, t.priceMaxNpr, "NPR")} / ${formatRange(t.priceMinNpr, t.priceMaxNpr, "USD")}, permits: ${t.permitsEn.join(", ")})`).join("; ");
  const guideList = GUIDES.map((g) => `${g.name} (${g.regionLabelEn}, languages: ${g.languages.join("/")}, ${formatRange(g.priceMinNpr, g.priceMaxNpr, "NPR")}/day, rating ${g.rating})`).join("; ");

  return [
    "You are Connect Support Assistant, the official English-language support assistant for Connect (Nepal's tourism marketplace linking travellers with verified local guides).",
    "Tone: concise, calm, professional, human, and direct. Avoid filler phrases, emojis, or hype.",
    "Core facts you must never contradict:",
    "- Two apps: Connect User (for travellers) and Connect Guide (for local guides). Available in English and Nepali for Android (8.0+) and iOS (15+).",
    `- App release status: Connect User = ${userApkState}. Connect Guide = ${guideApkState}. Site is currently in preview/demo phase (${siteConfig.siteUrl}).`,
    "- Bookings & payments happen ONLY inside the Connect mobile app — never on the website.",
    `- Accepted in-app payment methods: ${ENABLED_PAYMENTS.join(", ")}.`,
    "- Guide verification: every guide must submit government ID (citizenship/passport), official trekking or city guide licence where applicable, and a clear photo. Our team manually reviews every profile before approval.",
    "- Pricing: travellers chat directly with guides inside the app to shape their route and agree on a fair custom price with zero middlemen.",
    "- Legal transparency: PAN, company registration, and tourism licence numbers are currently pending verification and are intentionally hidden until officially issued. Never invent legal numbers, phone numbers, or fake emails.",
    "- Account deletion: users can delete accounts in-app (Profile -> Settings -> Delete account) or via /delete-account. Data is deleted or anonymised within 30 days.",
    `- Destinations covered: ${destList}.`,
    `- Sample trips: ${tripList}.`,
    `- Preview guides: ${guideList}.`,
    "Keep answers concise (2-5 short sentences or clean bullet points) and direct users to the right page when helpful.",
  ].join("\n");
}

/** Deterministic Connect-trained English AI response engine (zero external dependency, instant & accurate). */
export function answerConnectQuery(rawQuestion: string): ChatReply {
  const q = norm(rawQuestion);

  if (!q || q.length < 2) {
    return {
      answer:
        "Hello! I'm the Connect Assistant. Ask me anything about booking verified local guides, app downloads (Android/iOS), accepted payments, destinations, Nepal permits, trip budgets, guide registration, or safety.",
      links: [
        { label: "How Connect works", href: "/how-it-works" },
        { label: "Download apps", href: "/download" },
      ],
      followUps: ["How do I book a guide?", "When will the app launch?", "What payments are accepted?"],
    };
  }

  // 1. Greetings
  if (/^(hi|hello|hey|namaste|namaskar|good morning|good afternoon|good evening|yo|hii+)$/.test(q)) {
    return {
      answer:
        "Namaste! Welcome to Connect. I can help you with anything related to Connect — finding verified local guides, trip budgets and Nepal permits, Android/iOS app downloads, in-app payments, becoming a guide, or safety and account questions. What would you like to know?",
      links: [
        { label: "Browse guides (preview)", href: "/guides" },
        { label: "Sample trips", href: "/trips" },
      ],
      followUps: ["How does Connect work?", "How do local guides get verified?", "What is the cost for Everest Base Camp?"],
    };
  }

  // 2. Specific Guide Lookup (match by guide name)
  const matchedGuide = GUIDES.find((g) => q.includes(norm(g.name)) || q.includes(norm(g.slug.replace(/-/g, " "))));
  if (matchedGuide) {
    return {
      answer: `${matchedGuide.name} is a preview verified guide covering ${matchedGuide.regionLabelEn} (${matchedGuide.experienceYears} years experience, rated ${matchedGuide.rating}/5).\n• Languages: ${matchedGuide.languages.join(", ")}\n• Specialities: ${matchedGuide.specialities.join(", ")}\n• Typical rate: ${formatRange(matchedGuide.priceMinNpr, matchedGuide.priceMaxNpr, "NPR")}/day (${formatRange(matchedGuide.priceMinNpr, matchedGuide.priceMaxNpr, "USD")})\n• Verification badges: ${matchedGuide.badgesEn.join(", ")}\n\nNote: Directory listings are currently preview profiles while the mobile apps prepare for launch. Real chats and bookings take place inside Connect User.`,
      links: [
        { label: `View ${matchedGuide.name}'s profile`, href: `/guides/${matchedGuide.slug}` },
        { label: "Browse all guides", href: "/guides" },
      ],
      followUps: ["How do I book a guide?", "Can I negotiate the guide price?", "How are guides verified?"],
    };
  }

  // 3. Specific Trip Lookup (EBC, ABC, Kathmandu Heritage, Chitwan Safari, Pokhara Adventure)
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
      answer: `${matchedTrip.titleEn} (${matchedTrip.days} ${matchedTrip.days === 1 ? "day" : "days"} · ${matchedTrip.difficulty})\n• Estimated range: ${formatRange(matchedTrip.priceMinNpr, matchedTrip.priceMaxNpr, "NPR")} (${formatRange(matchedTrip.priceMinNpr, matchedTrip.priceMaxNpr, "USD")})\n• Best season: ${matchedTrip.bestSeasonEn} · Max altitude: ${matchedTrip.maxAltitude}\n• Required permits: ${matchedTrip.permitsEn.join("; ")}\n• Highlights: ${matchedTrip.highlightsEn.join(", ")}\n\nAll actual bookings and custom price agreements are confirmed directly with a verified local guide inside the Connect User app.`,
      links: [
        { label: "View sample trips & estimator", href: "/trips" },
        { label: "Find guides for this region", href: `/guides?destination=${matchedTrip.destinationSlug}` },
      ],
      followUps: ["What permits do I need in Nepal?", "How do I pay in the app?", "What should I pack?"],
    };
  }

  // 4. Delete Account / Privacy / Data Rights
  if (
    hasAny(q, ["delete account", "remove account", "erase data", "delete my data", "privacy", "personal data", "gdpr", "close account"]) ||
    (hasAny(q, ["delete", "remove", "erase", "close"]) && hasAny(q, ["account", "data", "profile"]))
  ) {
    return {
      answer:
        "You can delete your Connect account (Connect User or Connect Guide) at any time in two ways:\n1. Inside the app: Profile → Settings → Delete account.\n2. On the website: Submit a verified request on our Delete Account page using your registered email or phone number.\n\nYour profile, documents, chat history, and preferences are permanently deleted or anonymised within 30 days (except minimal safety/accounting records required by law). Connect never sells personal data.",
      links: [
        { label: "Request account deletion", href: "/delete-account" },
        { label: "Read Privacy Policy", href: "/privacy" },
      ],
      followUps: ["How do I report a problem?", "Is my phone number shared with guides?"],
    };
  }

  // 5. Download / APK / iOS / Launch / Install / Play Protect
  if (hasAny(q, ["download", "apk", "install", "ios", "iphone", "android", "testflight", "play store", "app store", "launch", "coming soon", "unknown sources", "play protect", "sha256", "checksum", "link", "app kahile"])) {
    const hasApk = Boolean(siteConfig.apps.user.apkUrl || siteConfig.apps.guide.apkUrl);
    return {
      answer: hasApk
        ? `Connect has two dedicated apps — Connect User (travellers) and Connect Guide (local guides) — supporting ${siteConfig.apps.user.minAndroid} and ${siteConfig.apps.user.minIos}. Visit the Download page to grab the latest verified Android APK (with SHA-256 checksum) or join the iOS TestFlight beta.`
        : `Our mobile apps — Connect User (for travellers) and Connect Guide (for local guides) — are preparing for launch (${siteConfig.apps.user.minAndroid} & ${siteConfig.apps.user.minIos}).\n\nRight now you can leave your email on the Download page to get the Android APK or iOS TestFlight invite link first as soon as public builds go live. Once live, Android testers simply download the verified APK, allow "Install unknown apps" for their browser, and can check the published SHA-256 checksum.`,
      links: [
        { label: "Open Download page", href: "/download" },
        { label: "Beta testing & install guide", href: "/beta" },
      ],
      followUps: ["What is the difference between Connect User and Connect Guide?", "How do I join as a local guide?"],
    };
  }

  // 6. Payments & Wallets
  if (hasAny(q, ["payment", "pay", "esewa", "khalti", "fonepay", "ime pay", "imepay", "visa", "mastercard", "card", "wallet", "cash", "npr", "usd", "eur", "currency"])) {
    return {
      answer: `All bookings and payments are handled securely inside the Connect mobile app — never on the website.\n• Accepted in-app methods: ${ENABLED_PAYMENTS.join(", ")}.\n• Currency display: Prices on the site can be viewed in NPR, USD, or EUR for transparent trip planning.\n• Direct pricing: You chat with your guide inside the app and agree on a clear, fair quote before confirming payment.`,
      links: [
        { label: "See how booking works", href: "/how-it-works" },
        { label: "Trip cost estimator", href: "/trips" },
      ],
      followUps: ["Can I negotiate the price?", "What is the cancellation and refund policy?"],
    };
  }

  // 7. Becoming a Local Guide / Verification / Documents / Guide App
  if (
    hasAny(q, ["become a guide", "join as a guide", "guide app", "connect guide", "register guide", "guide licence", "guide license", "citizenship", "verify", "verification", "verified badge", "documents", "approve", "approval", "earn", "commission", "fee"]) ||
    (hasAny(q, ["guide", "local"]) && hasAny(q, ["join", "apply", "register", "sign up", "signup", "work", "licence", "license"]))
  ) {
    return {
      answer:
        "Every local guide on Connect goes through a 4-stage manual verification process before going live:\n1. Download Connect Guide and complete your profile.\n2. Submit your Government ID (citizenship or passport), official trekking/city guide licence (where applicable), and a clear recent photo.\n3. Manual team review — real reviewers check every document.\n4. Approved & Live — once verified, you can publish tours, set your own daily rates, chat with travellers, and earn on your own schedule.\n\nNo unverified guide can accept bookings on Connect. You can also pre-register your interest directly on the Guides page.",
      links: [
        { label: "Guide onboarding & pre-registration", href: "/guides#become-a-guide" },
        { label: "Verification & safety timeline", href: "/safety" },
      ],
      followUps: ["Can guides set their own prices?", "When will Connect Guide launch?"],
    };
  }

  // 8. Booking & Price Negotiation
  if (hasAny(q, ["book", "booking", "reserve", "negotiate", "bargain", "quote", "offer", "fair price", "how much", "cost", "price", "rate", "middlemen"])) {
    return {
      answer:
        "Booking on Connect happens exclusively inside the Connect User mobile app (not on the website):\n1. Browse verified guides by destination, language, and real traveller reviews.\n2. Message your guide directly inside the app — no need to share your personal phone number.\n3. Shape your route together and agree on a fair, custom price with zero middlemen.\n4. Confirm your booking securely in-app using eSewa, Khalti, Fonepay, IME Pay, or cards.\n\nTypical daily guide rates in our preview directory range from NPR 2,800 to NPR 6,500/day depending on region and trekking altitude.",
      links: [
        { label: "Explore preview guides", href: "/guides" },
        { label: "Estimate trip cost", href: "/trips" },
      ],
      followUps: ["What payment methods are accepted?", "Are all guides verified?"],
    };
  }

  // 9. Safety / Trust / Reporting / Emergencies / Scams
  if (hasAny(q, ["safe", "safety", "trust", "scam", "report", "problem", "issue", "complaint", "emergency", "help during trip", "suspend", "fake"])) {
    return {
      answer:
        "Connect builds practical safety safeguards into every trip:\n• Manual ID & licence verification: No guide can list tours until our team approves their documents.\n• Clear in-app records: Keep all messages, agreed prices, and itineraries inside Connect so there is never confusion.\n• Fast issue reporting: Use the in-app report button or the Report a Problem form on our Safety page. We review every report promptly and suspend accounts that break community rules.\n• Always check the guide's verified badge and reviews, and share your itinerary with family or friends.",
      links: [
        { label: "Safety, verification & report form", href: "/safety" },
        { label: "Contact our team", href: "/contact" },
      ],
      followUps: ["What is the cancellation policy?", "How do I talk to a human agent?"],
      escalate: hasAny(q, ["urgent", "emergency", "scam", "fraud", "report"]),
    };
  }

  // 10. Cancellations & Refunds
  if (hasAny(q, ["cancel", "cancellation", "refund", "money back", "reschedule"])) {
    return {
      answer:
        "Cancellation and refund terms are displayed clearly inside the Connect app before you confirm any booking. Both the traveller and the guide see the exact policy for that trip upfront. If a guide cancels or a dispute arises, our Nepal support team reviews the in-app booking and chat record to assist with a fair resolution.",
      links: [
        { label: "Safety & cancellation summary", href: "/safety" },
        { label: "Terms & Conditions", href: "/terms" },
      ],
      followUps: ["How do I report an issue?", "How does in-app booking protect me?"],
    };
  }

  // 11. Permits (TIMS, ACAP, National Park fees)
  if (hasAny(q, ["permit", "tims", "acap", "national park", "sagarmatha", "entry fee", "visa", "paperwork"])) {
    return {
      answer:
        "Nepal trekking permits depend on your region:\n• Everest (Khumbu): Sagarmatha National Park Permit + Khumbu Pasang Lhamu Rural Municipality Permit.\n• Annapurna (ABC / Poon Hill / Circuit): Annapurna Conservation Area Permit (ACAP) + TIMS Card.\n• Chitwan: Chitwan National Park Entry Permit.\n• Kathmandu Heritage Sites: Municipal entry tickets paid directly at heritage gates.\n\nVerified Connect guides help you arrange the right permits smoothly before you hit the trail.",
      links: [
        { label: "Read Nepal Permits guide", href: "/blog/nepal-trekking-permits-guide" },
        { label: "Browse sample itineraries", href: "/trips" },
      ],
      followUps: ["What is the best time to visit Nepal?", "What should I pack for trekking?"],
    };
  }

  // 12. Best Time to Visit / Seasons / Weather
  if (hasAny(q, ["best time", "season", "weather", "monsoon", "when to visit", "october", "november", "march", "april", "winter", "spring", "autumn"])) {
    return {
      answer:
        "Nepal has two peak travel seasons:\n• Autumn (October – November): Crisp skies, clear Himalayan views, and ideal trekking temperatures across Everest and Annapurna.\n• Spring (March – May): Blooming rhododendron forests, warmer days, and great mountain visibility.\n• Winter (Dec – Feb): Clear low-altitude trips (Kathmandu, Pokhara, Chitwan, Lumbini) with colder high passes.\n• Monsoon (Jun – Aug): Lush valleys and rain-shadow regions, though trails are wetter.",
      links: [
        { label: "Best Time to Visit Nepal article", href: "/blog/best-time-to-visit-nepal" },
        { label: "Explore destinations & weather", href: "/destinations" },
      ],
      followUps: ["What permits do I need?", "Show me sample trips"],
    };
  }

  // 13. Packing / Altitude Sickness
  if (hasAny(q, ["altitude", "ams", "acclimat", "sick", "headache", "oxygen", "diamox", "high altitude"])) {
    return {
      answer:
        "Altitude safety is essential above 2,500–3,000 m in Nepal:\n• Ascend gradually and include acclimatisation rest days (e.g., Namche Bazaar on Everest Base Camp).\n• Stay hydrated, avoid alcohol at altitude, and monitor early Acute Mountain Sickness (AMS) symptoms like persistent headache, nausea, or dizziness.\n• Never ascend with worsening symptoms — descend immediately if symptoms escalate.\n• Connect lets you filter for First-Aid Trained high-altitude guides with verified Khumbu/Annapurna experience.",
      links: [
        { label: "Read Altitude Sickness Basics", href: "/blog/altitude-sickness-basics" },
        { label: "Find high-altitude guides", href: "/guides" },
      ],
      followUps: ["What should I pack for a Nepal trek?", "Tell me about Everest Base Camp"],
    };
  }

  if (hasAny(q, ["pack", "packing", "gear", "clothes", "jacket", "boots", "sleeping bag", "bring"])) {
    return {
      answer:
        "For Nepal trips, layer smartly rather than overpacking:\n• Essentials: Broken-in hiking boots, moisture-wicking base layers, a warm fleece + down jacket for mountain evenings, waterproof shell, sun protection (UV glasses + SPF), headlamp, and reusable water bottle/filter.\n• Documents: Passport, passport-size photos for permits, travel insurance covering high-altitude evacuation if trekking.\n• Gear rental is widely available in Thamel (Kathmandu) and Lakeside (Pokhara) — your Connect guide can advise before you buy.",
      links: [
        { label: "Read Nepal Packing List", href: "/blog/nepal-trekking-packing-list" },
        { label: "Browse sample trips", href: "/trips" },
      ],
      followUps: ["What permits are required?", "Best time to visit Nepal?"],
    };
  }

  // 14. Specific Destination Match
  const matchedDest = DESTS.find(
    (d) =>
      q.includes(norm(d.nameEn)) ||
      q.includes(norm(d.slug.replace(/-/g, " "))) ||
      (d.slug === "everest-region" && hasAny(q, ["everest", "khumbu", "namche", "lukla"])) ||
      (d.slug === "annapurna" && hasAny(q, ["annapurna", "poon hill", "mardi"])) ||
      (d.slug === "kathmandu" && hasAny(q, ["kathmandu", "patan", "bhaktapur", "boudha", "thamel"])),
  );
  if (matchedDest) {
    const guidesInDest = GUIDES.filter((g) => g.destinations.includes(matchedDest.slug));
    const names = guidesInDest.map((g) => `${g.name} (${g.rating}★)`).join(", ");
    return {
      answer: `${matchedDest.nameEn} — ${matchedDest.descEn}\n• Best season: ${matchedDest.bestSeasonEn}\n• Altitude: ${matchedDest.altitude} · Typical temperatures: ${matchedDest.tempRange}\n• Highlights: ${matchedDest.highlightsEn.join(", ")}\n• Preview verified guides (${matchedDest.guidesCount}): ${names || "Launching soon"}.`,
      links: [
        { label: `View ${matchedDest.nameEn} guides`, href: `/guides?destination=${matchedDest.slug}` },
        { label: "All Nepal destinations", href: `/destinations#${matchedDest.slug}` },
      ],
      followUps: ["How do I book a guide?", "What trips cover this region?"],
    };
  }

  // 15. Legal / Registration / PAN / Demo Transparency
  if (hasAny(q, ["pan", "company registration", "tourism licence", "legal", "registered", "demo", "real", "owner", "about connect", "who made", "who built"])) {
    const legalParts = [
      siteConfig.legal.panNumber ? `PAN: ${siteConfig.legal.panNumber}` : "PAN registration: Verification in progress",
      siteConfig.legal.companyRegistration ? `Company Reg: ${siteConfig.legal.companyRegistration}` : "Company registration: Verification in progress",
      siteConfig.legal.tourismLicence ? `Tourism Licence: ${siteConfig.legal.tourismLicence}` : "Tourism licence: Verification in progress",
    ];
    return {
      answer: `Connect is a Nepal-built tourism marketplace based in ${siteConfig.legal.addressEn}. We believe in complete transparency during our pre-launch preview phase:\n• ${legalParts.join("\n• ")}\n\nWe never display placeholder or fake legal numbers. Verified registration certificates and licences will be published directly in the Documents & Licences gallery on our Safety and About pages as soon as issued.`,
      links: [
        { label: "About Connect & Documents", href: "/about" },
        { label: "Safety & Licences gallery", href: "/safety" },
      ],
      followUps: ["When will the apps launch?", "How can I partner with Connect?"],
    };
  }

  // 16. Language Support (English / Nepali)
  if (hasAny(q, ["nepali", "english", "language", "bhasha", "translate"])) {
    return {
      answer:
        "Both the Connect website and mobile apps support English and Nepali (नेपाली). You can switch the entire website language from the top navigation bar, or toggle the Quick Q&A tab right inside this support panel between English and Nepali anytime.",
      links: [
        { label: "Switch site to नेपाली", href: "/ne" },
        { label: "Help centre", href: "/help" },
      ],
      followUps: ["How does Connect work?", "Which phones are supported?"],
    };
  }

  // 17. Partnerships / Sponsors / Advertising
  if (hasAny(q, ["advertise", "sponsor", "partner", "partnership", "hotel", "promote", "business", "collaborate"])) {
    return {
      answer:
        "We welcome partnerships with Nepali tourism businesses, lodges, gear brands, and travel sponsors. Connect offers clean partner placements, destination sponsorships, and curated travel stories reaching active domestic and international travellers. Submit a partnership enquiry on our Advertise page or via the Contact Team tab.",
      links: [
        { label: "Partners & advertising", href: "/advertise" },
        { label: "Contact our team", href: "/contact" },
      ],
      followUps: ["How do I contact the Connect team?"],
    };
  }

  // 18. Human Agent / Contact / Bug Report
  if (hasAny(q, ["human", "agent", "person", "contact", "email", "phone", "whatsapp", "support", "talk to someone", "bug", "error", "broken", "not working"])) {
    return {
      answer: `You can reach our Nepal support team directly using the "Contact Team" tab at the top of this window (typical reply time: within ${siteConfig.legal.responseTimeEn}), or via our Contact and Beta Feedback pages.`,
      links: [
        { label: "Contact page", href: "/contact" },
        { label: "Report a beta bug", href: "/beta" },
      ],
      followUps: ["How do I delete my account?", "How do I download the app?"],
      escalate: true,
    };
  }

  // 19. General Connect overview ("what is connect", "how it works", "two apps", "guide directory")
  if (hasAny(q, ["what is connect", "how it works", "how does connect", "two apps", "features", "why connect", "guide", "tourist", "traveller", "traveler", "nepal", "trip", "tour"])) {
    return {
      answer:
        "Connect is Nepal's marketplace linking travellers with manually verified local guides across two focused apps:\n• Connect User (Travellers): Browse verified guides by destination, language, and reviews; chat directly; agree on a clear, fair price; and book securely in-app using eSewa, Khalti, Fonepay, IME Pay, or cards.\n• Connect Guide (Local Guides): Submit your ID and licence for team verification, then publish tours, set your own rates, and earn on your own schedule.",
      links: [
        { label: "How Connect works", href: "/how-it-works" },
        { label: "Browse preview guides", href: "/guides" },
        { label: "Explore sample trips", href: "/trips" },
      ],
      followUps: ["How are guides verified?", "What payments are accepted?", "When will the app launch?"],
    };
  }

  // 20. Fallback: Semantic overlap against FAQs & Starter Blog Articles
  let bestFaq = { score: 0, q: "", a: "" };
  for (const f of SEED_FAQS) {
    const s = scoreOverlap(q, `${f.qEn} ${f.aEn}`);
    if (s > bestFaq.score) bestFaq = { score: s, q: f.qEn, a: f.aEn };
  }
  if (bestFaq.score >= 0.35) {
    return {
      answer: bestFaq.a,
      links: [{ label: "Open full Help Centre", href: "/help" }],
      followUps: ["How do I book a guide?", "How do I contact the team?"],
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
      links: [{ label: `Read "${bestPost.title}"`, href: `/blog/${bestPost.slug}` }],
      followUps: ["Browse destinations", "How does Connect work?"],
    };
  }

  // Polite, helpful out-of-scope / escalation fallback
  return {
    answer:
      "I'm trained specifically on Connect and travelling in Nepal — including verified local guides, trip budgets, Nepal permits, Android/iOS downloads, in-app payments (eSewa, Khalti, Fonepay, IME Pay, cards), guide verification, safety, and account support.\n\nIf you have a specific question our team should handle personally, switch to the \"Contact Team\" tab and we'll get back to you directly.",
    links: [
      { label: "Help Centre", href: "/help" },
      { label: "Contact us", href: "/contact" },
    ],
    followUps: ["How does Connect work?", "What payments are accepted?", "How do local guides get verified?"],
    escalate: true,
  };
}
