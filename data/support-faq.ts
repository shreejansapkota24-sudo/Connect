/**
 * Unified FAQ knowledge base for the Connect Help & Support panel,
 * the /help page, and the AI assistant system prompt (single source of truth).
 *
 * Categories clearly separate traveller and guide questions.
 * NOTE: Payment methods are pending confirmation before launch. Do not advertise
 * unconfirmed payment providers here.
 */

export type FaqCategoryId =
  | "getting-started"
  | "for-travellers"
  | "for-guides"
  | "bookings-pricing"
  | "safety-permits"
  | "account-privacy"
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
  { id: "getting-started", labelEn: "Getting Started", labelNe: "सुरुवात" },
  { id: "for-travellers", labelEn: "For Travellers", labelNe: "यात्रुका लागि" },
  { id: "for-guides", labelEn: "For Local Guides", labelNe: "स्थानीय गाइडका लागि" },
  { id: "bookings-pricing", labelEn: "Bookings & Pricing", labelNe: "बुकिङ र मूल्य" },
  { id: "safety-permits", labelEn: "Safety & Permits", labelNe: "सुरक्षा र अनुमति" },
  { id: "account-privacy", labelEn: "Account & Privacy", labelNe: "खाता र गोपनीयता" },
  { id: "app-download", labelEn: "Mobile Apps", labelNe: "मोबाइल एप" },
];

export const SUPPORT_FAQS: SupportFaqItem[] = [
  // Getting Started (4)
  {
    id: "gs-1",
    category: "getting-started",
    qEn: "What is Connect?",
    qNe: "Connect के हो?",
    aEn: "Connect is a Nepal-built platform that links travellers with manually verified local guides across Nepal. It runs through two mobile apps: Connect User for travellers and Connect Guide for local guides.",
    aNe: "Connect नेपालमै बनेको प्लेटफर्म हो जसले यात्रुलाई प्रमाणित स्थानीय गाइडसँग जोड्छ। यसमा यात्रुका लागि Connect User र स्थानीय गाइडका लागि Connect Guide गरी दुईवटा मोबाइल एप छन्।",
  },
  {
    id: "gs-2",
    category: "getting-started",
    qEn: "Which parts of Nepal does Connect cover?",
    qNe: "कनेक्टले नेपालका कुन-कुन ठाउँ समेट्छ?",
    aEn: "Connect highlights six core regions: Kathmandu Valley, Pokhara, Chitwan, the Everest (Khumbu) Region, Annapurna, and Lumbini, with more areas planned as verified guides join.",
    aNe: "कनेक्टले काठमाडौँ उपत्यका, पोखरा, चितवन, सगरमाथा (खुम्बु), अन्नपूर्ण र लुम्बिनी क्षेत्र समेट्छ। प्रमाणित गाइड थपिँदै जाँदा अन्य क्षेत्र पनि विस्तार हुनेछन्।",
  },
  {
    id: "gs-3",
    category: "getting-started",
    qEn: "Is Connect available in Nepali and English?",
    qNe: "के कनेक्ट नेपाली र अंग्रेजी दुवै भाषामा चल्छ?",
    aEn: "Yes. Both the website and the mobile apps support English and Nepali. You can switch languages anytime from the top navbar or inside Help & Support.",
    aNe: "हो। वेबसाइट र मोबाइल एप दुवै अंग्रेजी र नेपाली भाषामा उपलब्ध छन्। माथिको मेनु वा सहायता प्यानलबाट जुनसुकै बेला भाषा बदल्न सकिन्छ।",
  },
  {
    id: "gs-4",
    category: "getting-started",
    qEn: "Who builds and runs Connect?",
    qNe: "Connect कसले चलाउँछ?",
    aEn: "Connect is built by a team based in Kathmandu, Nepal focused on making local guiding safer, fairer, and easier to arrange directly between travellers and guides.",
    aNe: "Connect काठमाडौँ, नेपालस्थित टोलीले निर्माण गरेको हो। स्थानीय गाइडिङलाई सुरक्षित, निष्पक्ष र प्रत्यक्ष बनाउनु हाम्रो मुख्य उद्देश्य हो।",
  },

  // For Travellers (4)
  {
    id: "tr-1",
    category: "for-travellers",
    qEn: "How can I find a verified local guide?",
    qNe: "प्रमाणित स्थानीय गाइड कसरी खोज्ने?",
    aEn: "Inside Connect User, browse guides by destination, spoken language, specialities, and ratings. Look for the verified badge confirming that our team manually checked the guide's identity and licence documents.",
    aNe: "Connect User एपभित्र गन्तव्य, भाषा, अनुभव र मूल्याङ्कन हेरेर गाइड खोज्न सकिन्छ। हाम्रो टोलीले कागजात जाँचेको प्रमाणित चिह्न भएको प्रोफाइल रोज्नुहोस्।",
  },
  {
    id: "tr-2",
    category: "for-travellers",
    qEn: "Can I see what languages a guide speaks before messaging?",
    qNe: "सन्देश पठाउनुअघि गाइडले बोल्ने भाषा हेर्न मिल्छ?",
    aEn: "Yes. Every guide profile lists the languages they speak, the regions they cover, and the types of tours they lead so you can pick someone suited to your trip.",
    aNe: "मिल्छ। हरेक गाइडको प्रोफाइलमा उनीहरूले बोल्ने भाषा, काम गर्ने क्षेत्र र अनुभवको विवरण स्पष्ट लेखिएको हुन्छ।",
  },
  {
    id: "tr-3",
    category: "for-travellers",
    qEn: "Should I share my personal phone number before confirming a trip?",
    qNe: "यात्रा पक्का गर्नुअघि व्यक्तिगत फोन नम्बर दिनुपर्छ?",
    aEn: "We recommend keeping all planning messages and price discussions inside Connect chat so both you and your guide stay protected by a clear booking record.",
    aNe: "यात्राको योजना र मूल्य सहमति Connect च्याटभित्रै राख्नु सुरक्षित हुन्छ, ताकि दुवै पक्षसँग स्पष्ट अभिलेख रहोस्।",
  },
  {
    id: "tr-4",
    category: "for-travellers",
    qEn: "Can travellers receive notifications about chats and trips?",
    qNe: "के यात्रुले च्याट र यात्राबारे सूचना पाउँछन्?",
    aEn: "Yes. Inside the mobile app, notifications keep travellers updated on new guide replies, booking confirmations, and itinerary updates.",
    aNe: "हो। मोबाइल एपभित्र नयाँ सन्देश, बुकिङ पुष्टि र यात्रा सम्बन्धी अद्यावधिक सूचनाहरू प्राप्त हुन्छन्।",
  },

  // For Local Guides (5)
  {
    id: "g-1",
    category: "for-guides",
    qEn: "How are local guides verified?",
    qNe: "स्थानीय गाइडलाई कसरी प्रमाणित गरिन्छ?",
    aEn: "Every guide submits a government-issued ID (citizenship or passport), an official trekking or tourist guide licence where applicable, and a clear recent photo. Our team checks every application manually before the guide can publish tours.",
    aNe: "हरेक गाइडले सरकारी परिचयपत्र (नागरिकता वा राहदानी), लागू हुने क्षेत्रमा गाइड इजाजतपत्र र स्पष्ट फोटो पठाउनुपर्छ। हाम्रो टोलीले प्रत्यक्ष जाँच गरेपछि मात्र गाइडले टुर राख्न पाउँछन्।",
  },
  {
    id: "g-2",
    category: "for-guides",
    qEn: "How do I join Connect as a local guide?",
    qNe: "स्थानीय गाइडका रूपमा कसरी जोडिने?",
    aEn: "Install Connect Guide once released, create your profile, and upload your verification documents. Right now you can leave your details on our Guides page to pre-register for onboarding.",
    aNe: "एप आएपछि Connect Guide डाउनलोड गरी प्रोफाइल बनाउनुहोस् र कागजात अपलोड गर्नुहोस्। अहिले नै हाम्रो Guides पृष्ठमा पूर्व-दर्ता गर्न सकिन्छ।",
  },
  {
    id: "g-3",
    category: "for-guides",
    qEn: "Can guides set their own prices and schedule?",
    qNe: "के गाइडले आफ्नै मूल्य र समय तोक्न पाउँछन्?",
    aEn: "Yes. Verified guides set their own daily or tour rates, discuss custom itineraries directly with travellers in chat, and choose the days they work.",
    aNe: "पाउँछन्। प्रमाणित गाइडले आफ्नै टुर मूल्य तोक्न, च्याटमै यात्रुसँग सहमति गर्न र चाहेको दिन मात्र काम गर्न सक्छन्।",
  },
  {
    id: "g-4",
    category: "for-guides",
    qEn: "Why is my Guide account not active yet?",
    qNe: "मेरो गाइड खाता किन तुरुन्त सक्रिय भएन?",
    aEn: "For traveller safety, no Guide account goes live automatically. Our team manually reviews your identification and guide licence documents first, then sends a notification once approved.",
    aNe: "यात्रुको सुरक्षाका लागि कुनै पनि गाइड खाता स्वतः खुल्दैन। हाम्रो टोलीले परिचयपत्र र इजाजतपत्र जाँचेर स्वीकृत गरेपछि मात्र खाता सक्रिय हुन्छ।",
  },
  {
    id: "g-5",
    category: "for-guides",
    qEn: "Do guides get notified about new traveller enquiries?",
    qNe: "नयाँ यात्रु सोधपुछ आउँदा गाइडले सूचना पाउँछन्?",
    aEn: "Yes. Connect Guide sends alerts when travellers message you, request bookings, or confirm dates so you can respond quickly.",
    aNe: "हो। यात्रुले सन्देश पठाउँदा, बुकिङ अनुरोध गर्दा वा मिति पक्का गर्दा Connect Guide मा सूचना आउँछ।",
  },

  // Bookings & Pricing (5)
  {
    id: "b-1",
    category: "bookings-pricing",
    qEn: "Can I book a guide on this website?",
    qNe: "के म यही वेबसाइटबाट गाइड बुक गर्न सक्छु?",
    aEn: "No. Bookings are not taken on this website while our mobile apps are preparing for launch. All guide browsing, messaging, price agreements, and bookings happen inside the Connect User mobile app.",
    aNe: "मिल्दैन। मोबाइल एप लन्चको तयारीमा भएकाले वेबसाइटबाट बुकिङ हुँदैन। गाइड खोज्ने, च्याट गर्ने, मूल्य तय गर्ने र बुकिङ पक्का गर्ने काम Connect User एपभित्रै हुन्छ।",
  },
  {
    id: "b-2",
    category: "bookings-pricing",
    qEn: "How does booking work inside the app?",
    qNe: "एपभित्र बुकिङ प्रक्रिया कसरी चल्छ?",
    aEn: "Open Connect User, select a verified guide by destination and language, chat to discuss your route and dates, agree on a fair custom price, and confirm your booking details inside the app.",
    aNe: "Connect User खोलेर ठाउँ र भाषाअनुसार प्रमाणित गाइड छान्नुहोस्, च्याटमा यात्रा र मिति मिलाउनुहोस्, उचित मूल्य तय गर्नुहोस् र एपभित्रै बुकिङ विवरण पक्का गर्नुहोस्।",
  },
  {
    id: "b-3",
    category: "bookings-pricing",
    qEn: "Can I negotiate the trip price directly with the guide?",
    qNe: "के म गाइडसँग मूल्यमा सीधा सहमति गर्न सक्छु?",
    aEn: "Yes. You can discuss itinerary details, group size, and dates directly with your guide inside Connect chat to agree on a fair price before confirming.",
    aNe: "सक्नुहुन्छ। बुकिङ पक्का गर्नुअघि एपभित्रको च्याटमै गाइडसँग यात्राको विवरण, समूह र मितिअनुसार उचित मूल्यमा सीधा सहमति गर्न सकिन्छ।",
  },
  {
    id: "b-4",
    category: "bookings-pricing",
    qEn: "Which payment methods are supported?",
    qNe: "कुन-कुन भुक्तानी माध्यम उपलब्ध छन्?",
    aEn: "Supported in-app payment methods are still being finalised before our public launch. We will announce confirmed payment options clearly inside the mobile app once ready. This website does not accept payments.",
    aNe: "मोबाइल एपभित्र स्वीकार हुने भुक्तानी माध्यमहरू लन्चअघि अन्तिम रूप दिइँदैछन्। निश्चित भएपछि एपभित्रै स्पष्ट जानकारी दिइनेछ। यो वेबसाइटमा कुनै भुक्तानी हुँदैन।",
  },
  {
    id: "b-5",
    category: "bookings-pricing",
    qEn: "What happens if I need to cancel or change a booking?",
    qNe: "बुकिङ रद्द वा परिवर्तन गर्नुपरे के हुन्छ?",
    aEn: "Any applicable cancellation and refund terms will be displayed inside Connect before you confirm a booking. If unexpected changes occur, our support team can review the in-app booking record to help.",
    aNe: "बुकिङ पक्का गर्नुअघि नै रद्द तथा फिर्ता सम्बन्धी सर्त एपभित्र देखाइन्छ। अप्रत्याशित परिवर्तन आएमा हाम्रो सहयोग टोलीले एपको अभिलेख हेरेर मद्दत गर्छ।",
  },

  // Safety & Permits (4)
  {
    id: "s-1",
    category: "safety-permits",
    qEn: "How does Connect keep travellers safe?",
    qNe: "कनेक्टले यात्रुलाई कसरी सुरक्षित राख्छ?",
    aEn: "We manually check every guide's ID and licence before approval, keep chat and trip agreements inside the app for clear records, and review every safety report promptly.",
    aNe: "हामी हरेक गाइडको परिचयपत्र र इजाजतपत्र प्रत्यक्ष जाँच गर्छौं, सबै कुराकानी र सहमति एपभित्रै सुरक्षित राख्छौं, र आएको हरेक रिपोर्ट तुरुन्त जाँच गर्छौं।",
  },
  {
    id: "s-2",
    category: "safety-permits",
    qEn: "How do I report a problem or suspicious profile?",
    qNe: "समस्या वा शंकास्पद प्रोफाइल कसरी रिपोर्ट गर्ने?",
    aEn: "Use the report option inside the app, switch to the Human Agent tab in Help & Support, or reach us through the Contact page. Accounts violating community rules may be suspended.",
    aNe: "एपको रिपोर्ट विकल्प, सहायता प्यानलको मानव एजेन्ट ट्याब वा हाम्रो Contact पृष्ठबाट रिपोर्ट पठाउन सक्नुहुन्छ। नियम तोड्ने खाता निलम्बन गर्न सकिन्छ।",
  },
  {
    id: "s-3",
    category: "safety-permits",
    qEn: "What trekking permits do I need in Nepal?",
    qNe: "नेपालमा पदयात्राका लागि कुन अनुमति चाहिन्छ?",
    aEn: "Permits vary by region. Everest (Khumbu) uses the Sagarmatha National Park and Khumbu Pasang Lhamu rural municipality permits. Annapurna uses ACAP and a TIMS card. Chitwan requires a national park entry permit. Your verified local guide helps you arrange them.",
    aNe: "क्षेत्रअनुसार अनुमति फरक हुन्छ। सगरमाथाका लागि सगरमाथा राष्ट्रिय निकुञ्ज र खुम्बु गाउँपालिका अनुमति, अन्नपूर्णका लागि ACAP र TIMS कार्ड, तथा चितवनका लागि चितवन राष्ट्रिय निकुञ्ज प्रवेश अनुमति चाहिन्छ।",
  },
  {
    id: "s-4",
    category: "safety-permits",
    qEn: "What should I know about altitude sickness in the Himalayas?",
    qNe: "हिमाली यात्रामा लेक लाग्ने समस्याबारे के जान्नुपर्छ?",
    aEn: "Above 2,500 metres, ascend gradually, take scheduled acclimatisation rest days, drink enough water, and descend promptly if symptoms worsen. Always ensure your travel insurance covers high-altitude rescue.",
    aNe: "२,५०० मिटरभन्दा माथि बिस्तारै चढ्नुहोस्, अनुकूलन आराम दिन लिनुहोस्, पर्याप्त पानी पिउनुहोस् र लक्षण बढे तुरुन्त तल झर्नुहोस्। उच्च उचाइ उद्धार समेट्ने बीमा राख्नुहोस्।",
  },

  // Account & Privacy (3)
  {
    id: "a-1",
    category: "account-privacy",
    qEn: "How do I create an account?",
    qNe: "नयाँ खाता कसरी बनाउने?",
    aEn: "Once the Connect User or Connect Guide app launches, create an account directly inside the app using your email or phone number.",
    aNe: "Connect User वा Connect Guide एप सार्वजनिक भएपछि आफ्नो इमेल वा फोन नम्बर प्रयोग गरी एपभित्रै खाता खोल्न सकिन्छ।",
  },
  {
    id: "a-2",
    category: "account-privacy",
    qEn: "How do I request account deletion?",
    qNe: "मेरो खाता मेटाउन कसरी अनुरोध गर्ने?",
    aEn: "You can request deletion inside the app under Profile, Settings, Delete account, or by contacting our support team through the Contact page. See our Privacy Policy for full details.",
    aNe: "एपको Profile, Settings, Delete account बाट वा Contact पृष्ठमार्फत हाम्रो सहयोग टोलीलाई सम्पर्क गरेर खाता मेटाउन अनुरोध गर्न सक्नुहुन्छ। पूर्ण विवरण Privacy Policy मा छ।",
  },
  {
    id: "a-3",
    category: "account-privacy",
    qEn: "How is my personal data protected?",
    qNe: "मेरो व्यक्तिगत विवरण कसरी सुरक्षित राखिन्छ?",
    aEn: "Connect follows practices aligned with Nepal's Privacy Act, 2075 (2018). We do not sell personal data, restrict access to guide verification documents, and only share booking details needed for your trip.",
    aNe: "कनेक्ट नेपालको गोपनीयता ऐन, २०७५ अनुरूप डाटा सुरक्षा अभ्यास पालना गर्छ। हामी व्यक्तिगत विवरण बेच्दैनौं र गाइडका कागजात कडा पहुँच नियन्त्रणमा राख्छौं।",
  },

  // Mobile Apps (4)
  {
    id: "d-1",
    category: "app-download",
    qEn: "When will the Android APK and iOS app be ready?",
    qNe: "Android APK र iOS एप कहिले आउँछ?",
    aEn: "Both Connect User and Connect Guide are currently preparing for launch. Leave your email on the Download page or join the launch list on the homepage to be notified as soon as downloads open.",
    aNe: "Connect User र Connect Guide दुवै एप लन्चको तयारीमा छन्। Download पृष्ठ वा गृहपृष्ठको लन्च सूचीमा इमेल छोड्नुहोस्, उपलब्ध हुनेबित्तिकै हामी सूचित गर्नेछौं।",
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
    aEn: "Once published, download the verified APK from our Download page, open the file, allow Install unknown apps for your browser when prompted, and tap Install. A SHA-256 checksum will be shown so you can verify integrity.",
    aNe: "प्रकाशन भएपछि Download पृष्ठबाट प्रमाणित APK डाउनलोड गर्नुहोस्, खोल्नुहोस्, सोधिएमा ब्राउजरलाई Install unknown apps अनुमति दिनुहोस् र Install थिच्नुहोस्। फाइल जाँचका लागि SHA-256 चेकसम दिइनेछ।",
  },
  {
    id: "d-4",
    category: "app-download",
    qEn: "Do travellers and guides use the same app?",
    qNe: "के यात्रु र गाइडले एउटै एप चलाउँछन्?",
    aEn: "No. Travellers use Connect User to find and book guides. Local guides use Connect Guide to submit documents, create tours, set rates, and manage trips.",
    aNe: "होइन। यात्रुले गाइड खोज्न र बुक गर्न Connect User चलाउँछन् भने स्थानीय गाइडले कागजात पेश गर्न, टुर राख्न र बुकिङ व्यवस्थापन गर्न Connect Guide चलाउँछन्।",
  },
];

/** Compact plain-text FAQ summary injected directly into the LLM system prompt for consistent answers. */
export function buildFaqContextText(): string {
  return SUPPORT_FAQS.map((f) => `[${f.category}] Q: ${f.qEn} A: ${f.aEn}`).join("\n");
}
