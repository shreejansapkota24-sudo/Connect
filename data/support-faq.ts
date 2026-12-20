/**
 * Unified FAQ knowledge base for the Connect Help & Support panel
 * and the AI chatbot system prompt (single source of truth).
 *
 * Categories match exact specification:
 *  Getting started | Guides | Bookings | Payments | Safety | Account | App download
 *
 * Payment methods strictly limited to: eSewa, Khalti, Mobile Banking, Visa, Mastercard.
 * (IME Pay has merged with Khalti and is not listed separately.)
 */

export type FaqCategoryId =
  | "getting-started"
  | "guides"
  | "bookings"
  | "payments"
  | "safety"
  | "account"
  | "app-download";

export interface SupportFaqCategory {
  id: FaqCategoryId;
  labelEn: string;
  labelNe: string;
}

export interface SupportFaqItem {
  id: string;
  category: FaqCategoryId;
  qEn: string;
  qNe: string;
  aEn: string;
  aNe: string;
}

export const SUPPORT_FAQ_CATEGORIES: SupportFaqCategory[] = [
  { id: "getting-started", labelEn: "Getting started", labelNe: "सुरुवात" },
  { id: "guides", labelEn: "Guides", labelNe: "गाइड" },
  { id: "bookings", labelEn: "Bookings", labelNe: "बुकिङ" },
  { id: "payments", labelEn: "Payments", labelNe: "भुक्तानी" },
  { id: "safety", labelEn: "Safety", labelNe: "सुरक्षा" },
  { id: "account", labelEn: "Account", labelNe: "खाता" },
  { id: "app-download", labelEn: "App download", labelNe: "एप डाउनलोड" },
];

export const SUPPORT_FAQS: SupportFaqItem[] = [
  // Getting started
  {
    id: "gs-1",
    category: "getting-started",
    qEn: "What is Connect?",
    qNe: "Connect के हो?",
    aEn: "Connect is a Nepal-built platform that links travellers with manually verified local guides across Nepal. It runs through two focused mobile apps: Connect User for travellers and Connect Guide for local guides.",
    aNe: "Connect नेपालमै बनेको प्लेटफर्म हो जसले यात्रुलाई प्रमाणित स्थानीय गाइडसँग जोड्छ। यसमा यात्रुका लागि Connect User र स्थानीय गाइडका लागि Connect Guide गरी दुईवटा एप छन्।",
  },
  {
    id: "gs-2",
    category: "getting-started",
    qEn: "Which parts of Nepal does Connect cover?",
    qNe: "कनेक्टले नेपालका कुन-कुन ठाउँ समेट्छ?",
    aEn: "Connect covers Kathmandu Valley, Pokhara, Chitwan, the Everest (Khumbu) Region, Annapurna, and Lumbini, with more regions planned as verified guides join.",
    aNe: "कनेक्टले काठमाडौँ उपत्यका, पोखरा, चितवन, सगरमाथा (खुम्बु), अन्नपूर्ण र लुम्बिनी क्षेत्र समेट्छ। प्रमाणित गाइड थपिँदै जाँदा अन्य क्षेत्र पनि विस्तार हुनेछन्।",
  },
  {
    id: "gs-3",
    category: "getting-started",
    qEn: "Is Connect available in Nepali and English?",
    qNe: "के कनेक्ट नेपाली र अंग्रेजी दुवै भाषामा चल्छ?",
    aEn: "Yes. Both the website and the mobile apps support English and Nepali. You can switch languages anytime from the top navbar.",
    aNe: "हो। वेबसाइट र मोबाइल एप दुवै अंग्रेजी र नेपाली भाषामा उपलब्ध छन्। तपाईं माथिको नेभिगेसन बारबाट जुनसुकै बेला भाषा बदल्न सक्नुहुन्छ।",
  },
  {
    id: "gs-4",
    category: "getting-started",
    qEn: "Who builds and runs Connect?",
    qNe: "Connect कसले चलाउँछ?",
    aEn: "Connect is built by a Nepal-based startup team in Kathmandu focused on making local guiding safer, fairer, and easier to arrange without agency middlemen.",
    aNe: "Connect काठमाडौँस्थित नेपाली टोलीले निर्माण गरेको हो। स्थानीय गाइडिङलाई सुरक्षित, निष्पक्ष र बिचौलिया बिना सहज बनाउनु हाम्रो मुख्य उद्देश्य हो।",
  },

  // Guides
  {
    id: "g-1",
    category: "guides",
    qEn: "How are local guides verified?",
    qNe: "स्थानीय गाइडलाई कसरी प्रमाणित गरिन्छ?",
    aEn: "Every guide submits a government-issued ID (citizenship or passport), an official trekking or tourist guide licence where applicable, and a clear recent photo. Our team checks every application manually before the guide can publish tours.",
    aNe: "हरेक गाइडले सरकारी परिचयपत्र (नागरिकता वा राहदानी), लागू हुने क्षेत्रमा गाइड इजाजतपत्र र स्पष्ट फोटो पठाउनुपर्छ। हाम्रो टोलीले प्रत्यक्ष जाँच गरेपछि मात्र गाइडले टुर राख्न पाउँछन्।",
  },
  {
    id: "g-2",
    category: "guides",
    qEn: "How do I join Connect as a local guide?",
    qNe: "स्थानीय गाइडका रूपमा कसरी जोडिने?",
    aEn: "Install Connect Guide once released, create your profile, and upload your verification documents. You can also leave your details on our Guides page right now to pre-register for onboarding.",
    aNe: "एप आएपछि Connect Guide डाउनलोड गरी प्रोफाइल बनाउनुहोस् र कागजात अपलोड गर्नुहोस्। अहिले नै हाम्रो Guides पृष्ठमा पूर्व-दर्ता गरेर जानकारी छोड्न सकिन्छ।",
  },
  {
    id: "g-3",
    category: "guides",
    qEn: "Can guides set their own prices and schedule?",
    qNe: "के गाइडले आफ्नै मूल्य र समय तोक्न पाउँछन्?",
    aEn: "Yes. Verified guides set their own daily or tour rates, negotiate directly with travellers in chat, and choose the days they want to work.",
    aNe: "पाउँछन्। प्रमाणित गाइडले आफ्नै टुर मूल्य तोक्न, च्याटमै यात्रुसँग सहमति गर्न र चाहेको दिन मात्र काम गर्न सक्छन्।",
  },
  {
    id: "g-4",
    category: "guides",
    qEn: "Why is my Guide account not active yet?",
    qNe: "मेरो गाइड खाता किन तुरुन्त सक्रिय भएन?",
    aEn: "For traveller safety, no Guide account goes live automatically. Our team manually reviews your citizenship/passport and licence documents first, and sends a confirmation once approved.",
    aNe: "यात्रुको सुरक्षाका लागि कुनै पनि गाइड खाता स्वतः खुल्दैन। हाम्रो टोलीले तपाईंको परिचयपत्र र इजाजतपत्र जाँचेर स्वीकृत गरेपछि मात्र खाता सक्रिय हुन्छ।",
  },

  // Bookings
  {
    id: "b-1",
    category: "bookings",
    qEn: "Can I book a guide on this website?",
    qNe: "के म यही वेबसाइटबाट गाइड बुक गर्न सक्छु?",
    aEn: "No. Bookings are not handled on the website while our mobile apps are being finalised. All guide discovery, chatting, price agreements, and bookings happen strictly inside the Connect User mobile app.",
    aNe: "मिल्दैन। मोबाइल एप तयार हुँदैछ, त्यसैले वेबसाइटबाट बुकिङ हुँदैन। गाइड छान्ने, च्याट गर्ने, मूल्य तय गर्ने र बुकिङ पक्का गर्ने सबै काम Connect User एपभित्रै हुन्छ।",
  },
  {
    id: "b-2",
    category: "bookings",
    qEn: "How does booking work inside the app?",
    qNe: "एपभित्र बुकिङ प्रक्रिया कसरी चल्छ?",
    aEn: "Open Connect User, pick a verified guide by region and language, message them to discuss your route and dates, agree on a fair custom price, and confirm your booking right inside the app.",
    aNe: "Connect User खोलेर ठाउँ र भाषाअनुसार प्रमाणित गाइड छान्नुहोस्, च्याटमा यात्रा र मिति मिलाउनुहोस्, उचित मूल्य तय गर्नुहोस् र एपभित्रै बुकिङ पक्का गर्नुहोस्।",
  },
  {
    id: "b-3",
    category: "bookings",
    qEn: "Can I negotiate the trip price directly?",
    qNe: "के म गाइडसँग मूल्यमा सीधा सहमति गर्न सक्छु?",
    aEn: "Yes. You can discuss itinerary details and agree on a fair price directly with your guide inside in-app chat before confirming payment.",
    aNe: "सक्नुहुन्छ। भुक्तानी पक्का गर्नुअघि एपभित्रको च्याटमै गाइडसँग यात्राको विवरण र उचित मूल्यमा सीधा सहमति गर्न सकिन्छ।",
  },
  {
    id: "b-4",
    category: "bookings",
    qEn: "What happens if I need to cancel a booking?",
    qNe: "बुकिङ रद्द गर्नुपरे के हुन्छ?",
    aEn: "Every booking displays its cancellation and refund terms clearly in the app before you confirm. If a guide cancels or plans change unexpectedly, our support team reviews the in-app booking record to help resolve it.",
    aNe: "बुकिङ पक्का गर्नुअघि नै रद्द तथा फिर्ता नियम एपमा स्पष्ट देखाइन्छ। गाइडले रद्द गरेमा वा अप्रत्याशित परिवर्तन आएमा हाम्रो सहयोग टोलीले एपको अभिलेख हेरेर मद्दत गर्छ।",
  },

  // Payments
  {
    id: "p-1",
    category: "payments",
    qEn: "Which payment methods are accepted?",
    qNe: "कुन-कुन भुक्तानी माध्यम स्वीकार गरिन्छ?",
    aEn: "Connect supports eSewa, Khalti, Mobile Banking, Visa, and Mastercard inside the Connect mobile app.",
    aNe: "Connect मोबाइल एपभित्र eSewa, Khalti, Mobile Banking, Visa र Mastercard बाट सुरक्षित भुक्तानी गर्न सकिन्छ।",
  },
  {
    id: "p-2",
    category: "payments",
    qEn: "Are there any extra platform fees?",
    qNe: "के कुनै अतिरिक्त सेवा शुल्क लाग्छ?",
    aEn: "Any applicable platform fee is always shown clearly inside the Connect app before you confirm a booking or publish a tour. There are no hidden charges.",
    aNe: "कुनै सेवा शुल्क लागू हुने भए बुकिङ पक्का गर्नुअघि वा टुर प्रकाशित गर्नुअघि नै Connect एपभित्र स्पष्ट देखाइन्छ। कुनै लुकेको शुल्क हुँदैन।",
  },
  {
    id: "p-3",
    category: "payments",
    qEn: "Are payments taken on the website?",
    qNe: "के वेबसाइटमा भुक्तानी गर्नुपर्छ?",
    aEn: "Never. This website does not process payments or collect card or wallet credentials. Every payment happens securely inside the Connect mobile app.",
    aNe: "कहिल्यै होइन। यो वेबसाइटले कुनै भुक्तानी लिँदैन र कार्ड वा वालेट विवरण माग्दैन। सबै भुक्तानी Connect मोबाइल एपभित्रै हुन्छ।",
  },
  {
    id: "p-4",
    category: "payments",
    qEn: "Can I see trip estimates in USD or EUR?",
    qNe: "के म यात्रा खर्च USD वा EUR मा हेर्न सक्छु?",
    aEn: "Yes. Informational cost estimates on our Sample Trips page can be viewed in NPR, USD, or EUR. Final agreed amounts are confirmed inside the app.",
    aNe: "सक्नुहुन्छ। हाम्रो Sample Trips पृष्ठमा अनुमानित खर्च NPR, USD वा EUR मा हेर्न सकिन्छ। अन्तिम सहमति रकम एपभित्रै पक्का हुन्छ।",
  },

  // Safety
  {
    id: "s-1",
    category: "safety",
    qEn: "How does Connect keep travellers safe?",
    qNe: "कनेक्टले यात्रुलाई कसरी सुरक्षित राख्छ?",
    aEn: "We manually verify every guide's ID and licence before approval, keep messages and trip terms inside the app for clear records, and investigate every reported issue quickly.",
    aNe: "हामी हरेक गाइडको परिचयपत्र र इजाजतपत्र प्रत्यक्ष जाँच गर्छौं, सबै कुराकानी र सहमति एपभित्रै सुरक्षित राख्छौं, र आएको हरेक रिपोर्ट तुरुन्त जाँच गर्छौं।",
  },
  {
    id: "s-2",
    category: "safety",
    qEn: "Should I share my personal phone number before booking?",
    qNe: "के मैले बुकिङअघि व्यक्तिगत फोन नम्बर दिनुपर्छ?",
    aEn: "We recommend keeping all planning messages and price agreements inside Connect chat so both you and your guide stay protected by a clear booking record.",
    aNe: "यात्राको योजना र मूल्य सहमति Connect च्याटभित्रै राख्नु सुरक्षित हुन्छ, ताकि दुवै पक्षसँग स्पष्ट अभिलेख रहोस्।",
  },
  {
    id: "s-3",
    category: "safety",
    qEn: "How do I report a problem or suspicious profile?",
    qNe: "समस्या वा शंकास्पद प्रोफाइल कसरी रिपोर्ट गर्ने?",
    aEn: "Use the report option inside the app, message us through Talk with agent in the navbar, or submit details on our Safety page. Accounts breaking community rules can be suspended.",
    aNe: "एपको रिपोर्ट बटन, नेभिगेसन बारको Talk with agent वा हाम्रो Safety पृष्ठबाट रिपोर्ट पठाउन सक्नुहुन्छ। नियम तोड्ने खाता निलम्बन गर्न सकिन्छ।",
  },
  {
    id: "s-4",
    category: "safety",
    qEn: "What trekking permits do I need in Nepal?",
    qNe: "नेपालमा पदयात्राका लागि कुन अनुमति चाहिन्छ?",
    aEn: "Permits vary by region. Everest (Khumbu) requires the Sagarmatha National Park and Khumbu Pasang Lhamu rural municipality permits. Annapurna requires ACAP and a TIMS card. Chitwan requires a Chitwan National Park entry permit. Your verified local guide helps you arrange them.",
    aNe: "क्षेत्रअनुसार अनुमति फरक हुन्छ। सगरमाथाका लागि सगरमाथा राष्ट्रिय निकुञ्ज र खुम्बु गाउँपालिका अनुमति, अन्नपूर्णका लागि ACAP र TIMS कार्ड, तथा चितवनका लागि चितवन राष्ट्रिय निकुञ्ज प्रवेश अनुमति चाहिन्छ।",
  },

  // Account
  {
    id: "a-1",
    category: "account",
    qEn: "How do I create an account?",
    qNe: "नयाँ खाता कसरी बनाउने?",
    aEn: "Once the Connect User or Connect Guide app is released, sign up inside the app in under a minute using your email or phone number.",
    aNe: "Connect User वा Connect Guide एप सार्वजनिक भएपछि आफ्नो इमेल वा फोन नम्बर प्रयोग गरी एक मिनेटमै खाता खोल्न सकिन्छ।",
  },
  {
    id: "a-2",
    category: "account",
    qEn: "How do I request account deletion?",
    qNe: "मेरो खाता मेटाउन कसरी अनुरोध गर्ने?",
    aEn: "You can request deletion inside the app under Profile, Settings, Delete account, or by contacting our support team. See our Privacy Policy for full retention details.",
    aNe: "एपको Profile, Settings, Delete account बाट वा हाम्रो सहयोग टोलीलाई सम्पर्क गरेर खाता मेटाउन अनुरोध गर्न सक्नुहुन्छ। पूर्ण विवरण हाम्रो Privacy Policy मा छ।",
  },
  {
    id: "a-3",
    category: "account",
    qEn: "How is my personal data protected?",
    qNe: "मेरो व्यक्तिगत विवरण कसरी सुरक्षित राखिन्छ?",
    aEn: "Connect follows practices aligned with Nepal's Privacy Act, 2075 (2018). We do not sell personal data, restrict access to guide verification documents, and only share booking details needed for your trip.",
    aNe: "कनेक्ट नेपालको गोपनीयता ऐन, २०७५ अनुरूप डाटा सुरक्षा अभ्यास पालना गर्छ। हामी व्यक्तिगत विवरण बेच्दैनौं र गाइडका कागजात कडा पहुँच नियन्त्रणमा राख्छौं।",
  },

  // App download
  {
    id: "d-1",
    category: "app-download",
    qEn: "When will the Android APK and iOS app be ready?",
    qNe: "Android APK र iOS एप कहिले आउँछ?",
    aEn: "Both Connect User and Connect Guide are currently preparing for launch. Leave your email on the Download page and we will notify you first as soon as the Android APK or iOS TestFlight invite opens.",
    aNe: "Connect User र Connect Guide दुवै एप लन्चको तयारीमा छन्। Download पृष्ठमा इमेल छोड्नुहोस्, Android APK वा iOS TestFlight तयार हुनेबित्तिकै हामी तपाईंलाई सूचित गर्नेछौं।",
  },
  {
    id: "d-2",
    category: "app-download",
    qEn: "Which phones are supported?",
    qNe: "कुन-कुन फोनमा Connect चल्छ?",
    aEn: "Connect is built for Android 8.0 and newer, and iOS 15 and newer.",
    aNe: "Connect Android 8.0 वा सोभन्दा माथिको र iOS 15 वा सोभन्दा माथिको फोनका लागि बनाइएको छ।",
  },
  {
    id: "d-3",
    category: "app-download",
    qEn: "How do I install the Android APK when it launches?",
    qNe: "Android APK कसरी इन्स्टल गर्ने?",
    aEn: "Download the verified APK from our Download page, open it, allow Install unknown apps for your browser when prompted, and tap Install. We also publish a SHA-256 checksum so you can verify file integrity.",
    aNe: "हाम्रो Download पृष्ठबाट प्रमाणित APK डाउनलोड गर्नुहोस्, खोल्नुहोस्, सोधिएमा ब्राउजरलाई Install unknown apps अनुमति दिनुहोस् र Install थिच्नुहोस्। फाइल जाँचका लागि SHA-256 चेकसम पनि दिइनेछ।",
  },
  {
    id: "d-4",
    category: "app-download",
    qEn: "Do travellers and guides use the same app?",
    qNe: "के यात्रु र गाइडले एउटै एप चलाउँछन्?",
    aEn: "No. Travellers use Connect User to find and book guides. Local guides use Connect Guide to submit documents, create tours, set rates, and manage trips.",
    aNe: "होइन। यात्रुले गाइड खोज्न र बुक गर्न Connect User चलाउँछन् भने स्थानीय गाइडले कागजात पेश गर्न, टुर राख्न र आम्दानी व्यवस्थापन गर्न Connect Guide चलाउँछन्।",
  },
];

/** Compact plain-text FAQ summary injected directly into the LLM system prompt for consistent answers. */
export function buildFaqContextText(): string {
  return SUPPORT_FAQS.map((f) => `[${f.category}] Q: ${f.qEn} A: ${f.aEn}`).join("\n");
}
