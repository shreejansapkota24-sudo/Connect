/**
 * CENTRAL CONNECT AI GREETING & CONVERSATION STARTERS
 * Synced strictly with CONNECT-KB-008 (Connect AI Behaviour, Language & Response Rules).
 * Full versioned knowledge documents live in data/connect-kb-docs.ts and /admin/knowledge.
 */

export const CONNECT_AI_WELCOME = {
  en: "Namaste! Welcome to Connect. I'm your Connect AI assistant. Whether you're a traveller exploring Nepal or a local guide, I'm here to help. How can I assist you today?",
  ne: "नमस्ते! Connect मा स्वागत छ। म तपाईंको Connect AI सहायक हुँ। तपाईं नेपाल घुम्ने यात्रु हुनुहोस् वा स्थानीय गाइड, म सहयोग गर्न तयार छु। आज तपाईंलाई के सहयोग गरूँ?",
} as const;

export const CONNECT_AI_SUGGESTIONS = {
  en: [
    "How does Connect work?",
    "How can I find a local guide?",
    "How do I register as a guide?",
    "How does guide verification work?",
    "How do booking requests work?",
    "What are the best places to visit in Nepal?",
    "How can I contact human support?",
  ],
  ne: [
    "Connect कसरी चल्छ?",
    "स्थानीय गाइड कसरी खोज्ने?",
    "गाइडको रूपमा कसरी दर्ता गर्ने?",
    "गाइड प्रमाणीकरण कसरी हुन्छ?",
    "बुकिङ अनुरोध कसरी काम गर्छ?",
    "नेपालमा घुम्नका लागि उत्कृष्ट ठाउँहरू कुन हुन्?",
    "मानव सहयोग टोलीसँग कसरी सम्पर्क गर्ने?",
  ],
} as const;

export const CONNECT_KNOWLEDGE_SECTIONS = [
  {
    topic: "Confirmed Platform Facts (CONNECT-KB-001)",
    content:
      "Connect is a Nepal-based travel platform linking tourists with local guides. Confirmed features are: tourist and local guide registration, guide verification via document verification and administrator review, tourist-to-guide booking requests, guide accept or reject actions, in-app chat, and travel knowledge covering all seven provinces of Nepal.",
  },
  {
    topic: "Strictly NOT CONFIRMED (CONNECT-KB-001 / KB-005 / KB-007)",
    content:
      "Do NOT claim or advertise: online payments (eSewa, Khalti, mobile banking, Visa, Mastercard, cash collection), price negotiation, commissions, registration/service fees, cancellation/modification/refund/insurance policies, mobile app store availability, exact verification documents or processing times, voice/video calls, or live guide availability without authorised live data.",
  },
  {
    topic: "Knowledge Retrieval (RAG)",
    content:
      "Connect AI retrieves approved passages from the eight versioned knowledge documents (CONNECT-KB-001 through CONNECT-KB-008), managed by administrators in /admin/knowledge.",
  },
] as const;
