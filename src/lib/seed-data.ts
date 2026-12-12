/**
 * Starter content used by `npm run db:seed` and as a safety-net fallback if the database is unreachable.
 * Everything here is editable later in the admin panel.
 */

export const SEED_DESTINATIONS = [
  { slug: "kathmandu", nameEn: "Kathmandu", nameNe: "काठमाडौँ", descEn: "Ancient temples, living heritage and the vibrant heart of Nepal.", descNe: "प्राचीन मन्दिर, जीवित सम्पदा र नेपालको जीवन्त केन्द्र।", imageUrl: "/images/kathmandu.jpg", guidesCount: 42, sortOrder: 1 },
  { slug: "pokhara", nameEn: "Pokhara", nameNe: "पोखरा", descEn: "Lakeside calm beneath the Annapurna range – the gateway to treks and adventure.", descNe: "अन्नपूर्ण पर्वतमाला मुनिको तालको शान्ति – ट्रेक र साहसिक यात्राको प्रवेशद्वार।", imageUrl: "/images/pokhara.jpg", guidesCount: 34, sortOrder: 2 },
  { slug: "chitwan", nameEn: "Chitwan", nameNe: "चितवन", descEn: "Jungle safaris, one-horned rhinos and Tharu culture in the Terai.", descNe: "तराईमा जंगल सफारी, एकसिंगे गैंडा र थारु संस्कृति।", imageUrl: "/images/chitwan.jpg", guidesCount: 18, sortOrder: 3 },
  { slug: "everest-region", nameEn: "Everest Region", nameNe: "सगरमाथा क्षेत्र", descEn: "Sherpa villages and the world's highest peaks on the classic Khumbu trails.", descNe: "खुम्बुका परम्परागत बाटोमा शेर्पा गाउँ र विश्वका अग्ला हिमशिखर।", imageUrl: "/images/everest.jpg", guidesCount: 28, sortOrder: 4 },
  { slug: "annapurna", nameEn: "Annapurna", nameNe: "अन्नपूर्ण", descEn: "Diverse landscapes from subtropical forest to high alpine passes.", descNe: "उपोष्णकटिबन्धीय जंगलदेखि उच्च हिमाली भञ्ज्याङसम्मका विविध दृश्य।", imageUrl: "", guidesCount: 22, sortOrder: 5 },
  { slug: "lumbini", nameEn: "Lumbini", nameNe: "लुम्बिनी", descEn: "The birthplace of Buddha – a peaceful pilgrimage and heritage site.", descNe: "बुद्धको जन्मस्थल – शान्त तीर्थस्थल र सम्पदा क्षेत्र।", imageUrl: "", guidesCount: 14, sortOrder: 6 },
];

export const SEED_FAQ_CATEGORIES = [
  { slug: "general", nameEn: "General", nameNe: "सामान्य", sortOrder: 1 },
  { slug: "tourists", nameEn: "For tourists", nameNe: "पर्यटकका लागि", sortOrder: 2 },
  { slug: "guides", nameEn: "For guides", nameNe: "गाइडका लागि", sortOrder: 3 },
  { slug: "beta", nameEn: "Beta testing", nameNe: "बेटा परीक्षण", sortOrder: 4 },
];

export const SEED_FAQS = [
  { cat: "general", featured: true, qEn: "What is Connect?", qNe: "Connect के हो?", aEn: "Connect is a Nepal-built app linking travellers with verified local guides. Browse profiles, chat directly, agree on a fair price, and confirm your booking — all inside the app.", aNe: "कनेक्ट नेपालमै बनेको प्लेटफर्म हो जसले यात्रु र प्रमाणित स्थानीय गाइडलाई जोड्छ। एपभित्रै गाइड हेर्न, सिधै कुराकानी गर्न, उचित मूल्य तय गर्न र सुरक्षित बुकिङ पक्का गर्न सकिन्छ।" },
  { cat: "general", featured: true, qEn: "Which phones does Connect support?", qNe: "Connect कुन फोनमा चल्छ?", aEn: "Connect is built for both Android and iPhone. Minimum OS requirements are listed on our Download page.", aNe: "कनेक्ट एन्ड्रोइड र आइफोन दुवैमा चल्छ। न्यूनतम OS विवरण डाउनलोड पृष्ठमा राखिएको छ।" },
  { cat: "general", featured: false, qEn: "Which languages are supported?", qNe: "कुन भाषामा उपलब्ध छ?", aEn: "Both the Connect apps and website support English and Nepali.", aNe: "कनेक्ट एप र यो वेबसाइट अंग्रेजी र नेपाली दुवै भाषामा उपलब्ध छन्।" },
  { cat: "tourists", featured: true, qEn: "How do I book a guide?", qNe: "गाइड कसरी बुक गर्ने?", aEn: "Pick a verified guide inside Connect User, chat to agree on your route and price, and confirm your booking securely in the app. All bookings happen inside the app, not on the website.", aNe: "Connect User एपमा प्रमाणित गाइड छान्नुहोस्, च्याटमै यात्रा योजना र मूल्य तय गर्नुहोस्, र एपभित्रै सुरक्षित रूपमा बुकिङ पक्का गर्नुहोस्।" },
  { cat: "tourists", featured: true, qEn: "Are the guides verified?", qNe: "गाइडहरू साँच्चै प्रमाणित हुन्छन्?", aEn: "Yes. Every guide submits a government ID and guide licence (where applicable), and our team reviews each profile manually before approval.", aNe: "हो। हरेक गाइडले सरकारी परिचयपत्र र लागू हुने इजाजतपत्र पठाउनुपर्छ, र हाम्रो टोलीले प्रत्यक्ष जाँच गरेपछि मात्र खाता सक्रिय हुन्छ।" },
  { cat: "tourists", featured: true, qEn: "Can I agree on a custom price?", qNe: "के गाइडसँग मूल्यमा कुरा मिलाउन मिल्छ?", aEn: "Yes. Chat directly with your guide inside the app to shape your itinerary and agree on a fair price before confirming.", aNe: "मिल्छ। बुकिङ पक्का गर्नुअघि एपभित्रै गाइडसँग कुरा गरेर यात्राअनुसार दुवैलाई मिल्ने उचित मूल्य तय गर्न सक्नुहुन्छ।" },
  { cat: "tourists", featured: false, qEn: "What if something goes wrong on my trip?", qNe: "यात्रामा केही समस्या परे के गर्ने?", aEn: "Tap the report option in the app or message our local support team. We review every report promptly and suspend accounts that break our rules.", aNe: "एपको रिपोर्ट बटन थिच्नुहोस् वा हाम्रो स्थानीय सहयोग टोलीलाई तुरुन्त सन्देश पठाउनुहोस्। हामी हरेक उजुरी तुरुन्त जाँचेर आवश्यक कारबाही गर्छौं।" },
  { cat: "guides", featured: true, qEn: "How do I join as a local guide?", qNe: "स्थानीय गाइडका रूपमा कसरी जोडिने?", aEn: "Download Connect Guide, set up your profile, upload your ID and licence, and wait for our team's approval. Once verified, you can publish tours right away.", aNe: "Connect Guide डाउनलोड गर्नुहोस्, प्रोफाइल बनाई परिचयपत्र र इजाजतपत्र अपलोड गर्नुहोस्। हाम्रो टोलीबाट स्वीकृति पाउनेबित्तिकै टुर राख्न मिल्छ।" },
  { cat: "guides", featured: false, qEn: "Which documents do I need?", qNe: "प्रमाणीकरणका लागि कुन कागजात चाहिन्छ?", aEn: "A government-issued ID (citizenship or passport), your guide licence where applicable, and a clear recent photo.", aNe: "सरकारी परिचयपत्र (नागरिकता वा राहदानी), लागू हुने क्षेत्रमा गाइड इजाजतपत्र, र स्पष्ट हालसालैको फोटो।" },
  { cat: "guides", featured: false, qEn: "Can I set my own daily rates?", qNe: "के म आफ्नै मूल्य तोक्न सक्छु?", aEn: "Yes. You decide your tour rates and can adjust custom quotes with travellers right in chat.", aNe: "सक्नुहुन्छ। तपाईं आफ्नै टुर मूल्य तोक्नुहुन्छ र च्याटमै यात्रुसँग सहमति गर्न सक्नुहुन्छ।" },
  { cat: "guides", featured: false, qEn: "Why isn't my Guide account active yet?", qNe: "मेरो गाइड खाता अझै किन सक्रिय भएको छैन?", aEn: "To keep travellers safe, every Guide account is manually reviewed by our team before it unlocks tour publishing. Clear, complete documents speed up approval.", aNe: "यात्रुको सुरक्षाका लागि हरेक गाइड खाता हाम्रो टोलीले प्रत्यक्ष जाँच गरेपछि मात्र खुल्छ। स्पष्ट र पूर्ण कागजात पठाउँदा छिटो स्वीकृति मिल्छ।" },
  { cat: "beta", featured: false, qEn: "How do I install the Android beta?", qNe: "एन्ड्रोइड बेटा कसरी इन्स्टल गर्ने?", aEn: "Open our Beta page on your Android phone, tap Download APK (Beta), open the file, and allow “Install unknown apps” when prompted.", aNe: "एन्ड्रोइड फोनमा बेटा पृष्ठ खोल्नुहोस्, APK डाउनलोड ट्याप गर्नुहोस्, र सोधिएमा “Install unknown apps” अनुमति दिनुहोस्।" },
  { cat: "beta", featured: false, qEn: "How do I join the iOS beta?", qNe: "iOS बेटामा कसरी जोडिने?", aEn: "Install Apple TestFlight from the App Store, then tap our invite link or leave your Apple ID email on the Beta page.", aNe: "App Store बाट Apple TestFlight राख्नुहोस्, अनि हाम्रो निमन्त्रणा लिङ्क खोल्नुहोस् वा बेटा पृष्ठमा आफ्नो Apple ID इमेल छोड्नुहोस्।" },
];

export const SEED_TESTIMONIALS = [
  { name: "Sample traveller", roleEn: "Tourist", roleNe: "पर्यटक", quoteEn: "Replace this with a real review from a Connect traveller.", quoteNe: "यसलाई Connect का यात्रुको वास्तविक समीक्षाले बदल्नुहोस्।", kind: "TOURIST" },
  { name: "Sample guide", roleEn: "Local guide", roleNe: "स्थानीय गाइड", quoteEn: "Replace this with a real quote from a Connect guide.", quoteNe: "यसलाई Connect का गाइडको वास्तविक भनाइले बदल्नुहोस्।", kind: "GUIDE" },
];

const DRAFT_EN = "> **Draft for owner review.** This text is a starting template only and must be reviewed and approved by the Connect owner / legal counsel before the apps are submitted to the stores.\n\n";
const DRAFT_NE = "> **मालिकको समीक्षाका लागि मस्यौदा।** यो पाठ सुरुवाती नमुना मात्र हो। एपहरू स्टोरमा पेश गर्नु अघि Connect का मालिक / कानुनी सल्लाहकारले समीक्षा गरी स्वीकृत गर्नुपर्छ।\n\n";

export const SEED_LEGAL = [
  {
    slug: "terms",
    titleEn: "Terms & Conditions",
    titleNe: "नियम तथा सर्तहरू",
    bodyEn:
      DRAFT_EN +
      `## 1. About Connect
Connect is a marketplace that lets tourists ("Tourists") find and book independent local guides ("Guides") in Nepal. Connect is not itself the provider of guiding services; the contract for a tour is between the Tourist and the Guide.

## 2. Accounts
You must provide accurate information and keep your login secure. Guides must submit identity and licence documents and may only create tours after an admin approves their account.

## 3. Bookings and price negotiation
Tourists and Guides may negotiate a price in the app. A booking is confirmed when both sides agree in the app. Prices, inclusions and meeting details shown in the confirmed booking apply.

## 4. Cancellations and refunds
Cancellation terms are shown before a booking is confirmed. Where a Guide or Tourist cancels, the terms displayed in the app for that booking apply.

## 5. Conduct
Users must be respectful, lawful and honest. Harassment, fraud, discrimination, moving payments outside the app to avoid fees, and posting false reviews are not allowed.

## 6. Suspension and removal
We may suspend or remove accounts that break these terms, provide false documents, or put others at risk. Users can ask us to delete their account at any time (see the Delete account page).

## 7. Liability
Travel in the mountains and remote areas involves risk. To the extent allowed by law, Connect is not liable for loss or injury arising from tours arranged through the platform.

## 8. Changes and contact
We may update these terms; the "last updated" date above shows the latest version. Questions: see the Contact page.`,
    bodyNe:
      DRAFT_NE +
      `## १. Connect को बारेमा
Connect एउटा बजार हो जहाँ पर्यटक ("पर्यटक") ले नेपालका स्वतन्त्र स्थानीय गाइड ("गाइड") खोज्न र बुक गर्न सक्छन्। Connect आफैँ गाइडिङ सेवा प्रदायक होइन; टुरको सम्झौता पर्यटक र गाइडबीच हुन्छ।

## २. खाता
तपाईंले सही जानकारी दिनुपर्छ र आफ्नो लगइन सुरक्षित राख्नुपर्छ। गाइडले परिचय र इजाजतपत्र कागजात पेश गर्नुपर्छ र एडमिनले खाता स्वीकृत गरेपछि मात्र टुर बनाउन सक्छन्।

## ३. बुकिङ र मूल्य मोलमोलाइ
पर्यटक र गाइडले एपमा मूल्य मोलमोलाइ गर्न सक्छन्। दुवै पक्षले एपमा सहमति जनाएपछि बुकिङ पक्का हुन्छ। पक्का बुकिङमा देखिएको मूल्य, समावेश कुरा र भेटघाटको विवरण लागू हुन्छ।

## ४. रद्द र फिर्ता
बुकिङ पक्का हुनु अघि रद्द सम्बन्धी सर्तहरू देखाइन्छ। गाइड वा पर्यटकले रद्द गरेमा त्यस बुकिङका लागि एपमा देखाइएका सर्त लागू हुन्छन्।

## ५. आचरण
प्रयोगकर्ता सम्मानजनक, कानुनसम्मत र इमानदार हुनुपर्छ। उत्पीडन, ठगी, भेदभाव, शुल्क बेवास्ता गर्न एपबाहिर भुक्तानी लैजानु र झुटा समीक्षा लेख्नु निषेध छ।

## ६. निलम्बन र हटाइ
यी सर्त उल्लङ्घन गर्ने, झुटा कागजात दिने वा अरूलाई जोखिममा पार्ने खाता हामी निलम्बन वा हटाउन सक्छौं। प्रयोगकर्ताले जुनसुकै बेला खाता मेटाउन अनुरोध गर्न सक्छन् (खाता मेटाउने पृष्ठ हेर्नुहोस्)।

## ७. दायित्व
पहाडी र दुर्गम क्षेत्रको यात्रामा जोखिम हुन्छ। कानुनले अनुमति दिएसम्म, यस प्लेटफर्मबाट मिलाइएका टुरबाट हुने क्षति वा चोटको जिम्मेवारी Connect ले लिँदैन।

## ८. परिवर्तन र सम्पर्क
हामी यी सर्त अद्यावधिक गर्न सक्छौं; माथि देखिएको "पछिल्लो अपडेट" मितिले पछिल्लो संस्करण जनाउँछ। प्रश्नका लागि सम्पर्क पृष्ठ हेर्नुहोस्।`,
  },
  {
    slug: "privacy",
    titleEn: "Privacy Policy",
    titleNe: "गोपनीयता नीति",
    bodyEn:
      DRAFT_EN +
      `## What we collect
- **Account details** – name, email, phone number, profile photo and language.
- **Location** – approximate or precise location when you allow it, to show nearby guides and tours.
- **Documents** – for guides: identity and licence documents used for verification.
- **Chat and bookings** – messages and booking details exchanged in the app.
- **Payments** – booking and payment status. Card or wallet details are handled by our payment providers.
- **Technical data** – device model, OS version, app version and crash/analytics data.

## Why we use it
To run the marketplace, verify guides, keep users safe, provide support, prevent fraud, improve the apps and meet legal obligations.

## How long we keep it
We keep data while your account is active and for as long as needed for legal, safety and accounting purposes. When you delete your account we delete or anonymise your personal data within 30 days, except where the law requires us to keep it.

## Sharing
We share data only with the other party in your booking, service providers who help us run Connect (hosting, email, payments, analytics), and authorities when required by law. We do not sell personal data.

## Your rights
You can access, correct, export or delete your data and withdraw consent. Use the in-app settings, the [Delete account](/delete-account) page, or contact us.

## Website cookies
This website uses analytics cookies only if you accept the cookie banner.

## Contact
See the Contact page for our email and address.`,
    bodyNe:
      DRAFT_NE +
      `## हामी के सङ्कलन गर्छौं
- **खाता विवरण** – नाम, इमेल, फोन नम्बर, प्रोफाइल फोटो र भाषा।
- **स्थान** – तपाईंले अनुमति दिँदा नजिकका गाइड र टुर देखाउन अनुमानित वा सही स्थान।
- **कागजात** – गाइडका लागि: प्रमाणीकरणमा प्रयोग हुने परिचय र इजाजतपत्र कागजात।
- **च्याट र बुकिङ** – एपमा आदानप्रदान हुने सन्देश र बुकिङ विवरण।
- **भुक्तानी** – बुकिङ र भुक्तानीको अवस्था। कार्ड वा वालेट विवरण हाम्रा भुक्तानी प्रदायकले सम्हाल्छन्।
- **प्राविधिक डाटा** – उपकरण मोडेल, OS संस्करण, एप संस्करण र क्र्यास/विश्लेषण डाटा।

## किन प्रयोग गर्छौं
बजार सञ्चालन, गाइड प्रमाणीकरण, प्रयोगकर्ता सुरक्षा, सहयोग, ठगी रोकथाम, एप सुधार र कानुनी दायित्व पूरा गर्न।

## कति समय राख्छौं
खाता सक्रिय रहँदासम्म र कानुनी, सुरक्षा तथा लेखा प्रयोजनका लागि आवश्यक अवधिसम्म। खाता मेटाएपछि कानुनले राख्न लगाएको बाहेक ३० दिनभित्र व्यक्तिगत डाटा मेटाउँछौं वा अज्ञात बनाउँछौं।

## साझेदारी
हामी तपाईंको बुकिङको अर्को पक्ष, Connect चलाउन मद्दत गर्ने सेवा प्रदायक (होस्टिङ, इमेल, भुक्तानी, विश्लेषण) र कानुनले माग गरेमा निकायसँग मात्र डाटा साझा गर्छौं। व्यक्तिगत डाटा बेच्दैनौं।

## तपाईंका अधिकार
तपाईं आफ्नो डाटा हेर्न, सच्याउन, निर्यात गर्न वा मेटाउन र सहमति फिर्ता लिन सक्नुहुन्छ। एपको सेटिङ, [खाता मेटाउने](/delete-account) पृष्ठ वा हामीलाई सम्पर्क गर्नुहोस्।

## वेबसाइट कुकी
कुकी ब्यानर स्वीकार गरेमा मात्र यो वेबसाइटले विश्लेषण कुकी प्रयोग गर्छ।

## सम्पर्क
इमेल र ठेगानाका लागि सम्पर्क पृष्ठ हेर्नुहोस्।`,
  },
  {
    slug: "delete-account",
    titleEn: "Delete my account",
    titleNe: "मेरो खाता मेटाउनुहोस्",
    bodyEn:
      DRAFT_EN +
      `You can delete your Connect account (Connect User or Connect Guide) at any time.

## Option 1 – inside the app
Open the app → **Profile → Settings → Delete account** and confirm.

## Option 2 – request it here
Fill in the form below using the email address or phone number registered in the app. We will verify the request and confirm by email.

## What happens next
- Your profile, documents, chat history and saved preferences are deleted or anonymised within **30 days**.
- Active bookings must be completed or cancelled first.
- We may keep limited records (for example booking and payment records, reports about safety incidents) where the law requires or to prevent fraud. These are kept only as long as necessary.
- Deleted accounts cannot be restored. You can create a new account at any time.`,
    bodyNe:
      DRAFT_NE +
      `तपाईं आफ्नो Connect खाता (Connect User वा Connect Guide) जुनसुकै बेला मेटाउन सक्नुहुन्छ।

## विकल्प १ – एप भित्रबाट
एप खोल्नुहोस् → **Profile → Settings → Delete account** मा गई पुष्टि गर्नुहोस्।

## विकल्प २ – यहाँबाट अनुरोध
एपमा दर्ता गरेको इमेल वा फोन नम्बर प्रयोग गरी तलको फारम भर्नुहोस्। हामी अनुरोध प्रमाणित गरी इमेलमा पुष्टि गर्नेछौं।

## त्यसपछि के हुन्छ
- तपाईंको प्रोफाइल, कागजात, च्याट इतिहास र सुरक्षित सेटिङ **३० दिन**भित्र मेटिन्छ वा अज्ञात बनाइन्छ।
- सक्रिय बुकिङ पहिले पूरा वा रद्द गर्नुपर्छ।
- कानुनले चाहेमा वा ठगी रोक्न सीमित अभिलेख (जस्तै बुकिङ र भुक्तानी अभिलेख, सुरक्षा घटनाका रिपोर्ट) राख्न सक्छौं। यी आवश्यक अवधिसम्म मात्र राखिन्छन्।
- मेटिएको खाता फिर्ता ल्याउन सकिँदैन। तपाईं जुनसुकै बेला नयाँ खाता बनाउन सक्नुहुन्छ।`,
  },
];

export const SEED_APPS = [
  {
    slug: "user",
    nameEn: "Connect User",
    nameNe: "Connect User",
    descEn: "For travellers: find verified local guides, join tours, chat, negotiate and book securely.",
    descNe: "यात्रुका लागि: प्रमाणित स्थानीय गाइड खोज्नुहोस्, टुरमा जोडिनुहोस्, च्याट, मोलमोलाइ र सुरक्षित बुकिङ गर्नुहोस्।",
    sortOrder: 1,
  },
  {
    slug: "guide",
    nameEn: "Connect Guide",
    nameNe: "Connect Guide",
    descEn: "For local guides: create tours, set your price, chat with travellers and manage bookings.",
    descNe: "स्थानीय गाइडका लागि: टुर बनाउनुहोस्, मूल्य तोक्नुहोस्, यात्रुसँग च्याट र बुकिङ व्यवस्थापन गर्नुहोस्।",
    sortOrder: 2,
  },
];
