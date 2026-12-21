/**
 * CENTRAL CONNECT AI KNOWLEDGE BASE
 * Update this file whenever Connect launches new features, confirmed payment methods,
 * app builds, destinations, or policy updates. Both the LLM system prompt and the
 * local fallback assistant stay grounded strictly in this source of truth.
 */

export const CONNECT_AI_WELCOME = {
  en: "Namaste! Welcome to Connect. I'm your Connect AI assistant. Whether you're a traveller exploring Nepal or a local guide, I'm here to help. How can I assist you today?",
  ne: "नमस्ते! Connect मा स्वागत छ। म तपाईंको Connect AI सहायक हुँ। तपाईं नेपाल घुम्ने यात्रु हुनुहोस् वा स्थानीय गाइड, म सहयोग गर्न तयार छु। आज तपाईंलाई के सहयोग गरूँ?",
} as const;

export const CONNECT_AI_SUGGESTIONS = {
  en: [
    "How does Connect work?",
    "How can I find a local guide?",
    "How do I become a verified guide?",
    "What are the best destinations in Nepal?",
    "How do bookings work?",
  ],
  ne: [
    "Connect कसरी चल्छ?",
    "स्थानीय गाइड कसरी खोज्ने?",
    "प्रमाणित गाइड कसरी बन्ने?",
    "नेपालका उत्कृष्ट गन्तव्य कुन हुन्?",
    "बुकिङ कसरी हुन्छ?",
  ],
} as const;

export const CONNECT_KNOWLEDGE_SECTIONS = [
  {
    topic: "Platform Overview",
    content:
      "Connect (https://www.connectnepal.me) is a Nepal-built marketplace linking travellers with manually verified local guides across Nepal through two mobile apps: Connect User (for travellers) and Connect Guide (for local guides). It is built by a team in Kathmandu, Nepal.",
  },
  {
    topic: "How Connect Works",
    content:
      "Travellers install Connect User, search verified local guides by destination, language, and reviews, chat directly to plan their route and agree on a fair custom price, and confirm trip details in-app. Local guides install Connect Guide, submit identity and guide licence documents for manual review, and once approved, publish tours, set their own prices, and manage bookings.",
  },
  {
    topic: "Tourist Accounts & App Use",
    content:
      "Travellers sign up inside Connect User once released using email or phone number. They can view guide profiles, spoken languages, specialities, ratings, receive notifications for replies and trip updates, keep messages inside the app, and manage account settings.",
  },
  {
    topic: "Guide Registration & Verification",
    content:
      "Guides register inside Connect Guide (or pre-register on /guides). Every guide submits government-issued ID (citizenship or passport), an official trekking or tourist guide licence where applicable, and a clear recent photo. Our team reviews every document manually before tour publishing is activated. No guide account goes live automatically.",
  },
  {
    topic: "Guide Profiles, Languages & Ratings",
    content:
      "Profiles display verification status, spoken languages, regional coverage, specialities, and traveller reviews once real trips are completed on the platform.",
  },
  {
    topic: "Bookings & Pricing",
    content:
      "Bookings cannot be placed on this website while the mobile apps are preparing for launch. All booking agreements happen inside Connect User. Travellers and guides discuss itineraries and negotiate fair prices directly inside chat. Payment methods are NOT yet finalised or confirmed; never invent or claim specific supported payment providers such as eSewa, Khalti, Visa, Mastercard, or banks.",
  },
  {
    topic: "Safety & Permits",
    content:
      "Manual ID and licence verification, in-app chat records, fast issue reporting, and local support protect travellers and guides. Permits depend on region: Everest requires Sagarmatha National Park and Khumbu Pasang Lhamu rural municipality permits; Annapurna requires ACAP and TIMS; Chitwan requires Chitwan National Park entry permit.",
  },
  {
    topic: "Notifications & Technical Support",
    content:
      "The apps notify travellers and guides about new chat messages, booking confirmations, and updates. For bugs, login issues, or account requests, users can switch to the Human Agent tab or submit feedback on /contact.",
  },
  {
    topic: "Account Management & Privacy",
    content:
      "Users can request account deletion inside the app under Profile, Settings, Delete account, or by contacting support. Privacy practices align with Nepal's Privacy Act, 2075 (2018). Connect never sells personal data.",
  },
  {
    topic: "Mobile App Availability",
    content:
      "Connect User and Connect Guide are currently preparing for launch on Android 8.0+ and iOS 15+. Exact release dates, APK downloads, and store links will be announced on /download and via the homepage launch list.",
  },
  {
    topic: "AI Nepal Trip Planner & Guide Specialties",
    content:
      "Visitors can use Connect's live AI Nepal Trip Planner at /trip-planner to generate a draft day-by-day itinerary by destination, days, budget style, difficulty, preferred language, and group type. Connect also provides five dedicated guide specialty pages: Trekking Guides (/guides/specialties/trekking-guides), Cultural & Heritage Guides (/guides/specialties/cultural-heritage-guides), City & Food Tour Guides (/guides/specialties/city-tour-guides), Wildlife & Safari Naturalists (/guides/specialties/wildlife-safari-guides), and Family-Friendly Local Guides (/guides/specialties/family-friendly-guides).",
  },
  {
    topic: "Human Support Escalation",
    content:
      "Never fabricate booking statuses, refunds, policy exceptions, legal registration numbers, PAN numbers, phone numbers, email addresses, or unconfirmed features. Whenever a user needs account-specific help or a question cannot be answered from verified facts, politely guide them to the Talk with a Human Agent tab or the /contact page.",
  },
] as const;
