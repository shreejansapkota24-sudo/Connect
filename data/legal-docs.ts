/**
 * Comprehensive, professionally structured legal documents for Connect Nepal.
 *  - Privacy Policy: 15 numbered sections aligned with Nepal's Privacy Act, 2075 (2018).
 *  - Terms & Conditions: 17 numbered sections governed by the laws of Nepal.
 *
 * Payment methods referenced strictly: eSewa, Khalti, Mobile Banking, Visa, Mastercard.
 * (IME Pay has merged with Khalti and is not listed separately.)
 */

export interface LegalSection {
  id: string;
  number: string;
  titleEn: string;
  titleNe: string;
  paragraphsEn: string[];
  bulletsEn?: string[];
  paragraphsNe?: string[];
  bulletsNe?: string[];
}

export interface LegalDocument {
  titleEn: string;
  titleNe: string;
  summaryEn: string;
  summaryNe: string;
  lastUpdatedEn: string;
  lastUpdatedNe: string;
  sections: LegalSection[];
}

export const PRIVACY_POLICY: LegalDocument = {
  titleEn: "Privacy Policy",
  titleNe: "गोपनीयता नीति",
  summaryEn:
    "How Connect Nepal collects, protects, uses, and shares personal information across our website, Connect User app, and Connect Guide app, aligned with Nepal's Privacy Act, 2075 (2018).",
  summaryNe:
    "Connect Nepal ले हाम्रो वेबसाइट, Connect User एप र Connect Guide एपमार्फत व्यक्तिगत विवरण कसरी सङ्कलन, सुरक्षा र प्रयोग गर्छ भन्ने जानकारी (नेपालको गोपनीयता ऐन, २०७५ अनुरूप)।",
  lastUpdatedEn: "December 20, 2026",
  lastUpdatedNe: "२० डिसेम्बर २०२६",
  sections: [
    {
      id: "who-we-are",
      number: "1",
      titleEn: "Who We Are",
      titleNe: "हाम्रो परिचय",
      paragraphsEn: [
        "Connect Nepal ('Connect', 'we', 'us', or 'our') operates a tourism marketplace based in Kathmandu, Nepal that links travellers with manually verified local guides across Nepal through two mobile applications: Connect User (for travellers) and Connect Guide (for local guides), supported by this informational website.",
        "We respect your privacy and handle personal data responsibly in accordance with applicable Nepali law, including the Privacy Act, 2075 (2018) of Nepal.",
      ],
      paragraphsNe: [
        "Connect Nepal काठमाडौँ, नेपालमा आधारित पर्यटन प्लेटफर्म हो जसले यात्रुलाई Connect User र स्थानीय गाइडलाई Connect Guide मोबाइल एपमार्फत प्रमाणित रूपमा जोड्छ।",
        "हामी तपाईंको गोपनीयताको सम्मान गर्छौं र नेपालको गोपनीयता ऐन, २०७५ लगायत प्रचलित कानुनअनुसार व्यक्तिगत विवरण सुरक्षित रूपमा व्यवस्थापन गर्छौं।",
      ],
    },
    {
      id: "data-we-collect",
      number: "2",
      titleEn: "Information We Collect",
      titleNe: "हामीले सङ्कलन गर्ने विवरण",
      paragraphsEn: [
        "Depending on whether you visit our website, travel using Connect User, or work as a local guide using Connect Guide, we may collect the following categories of personal data:",
      ],
      bulletsEn: [
        "Account details: your full name, email address, phone number, profile photograph, preferred language (English or Nepali), and login credentials.",
        "Location data: approximate or precise location only when you grant device permission, used to display relevant regions and assist with trip meeting points.",
        "ID verification documents (guides only): government-issued identification (citizenship certificate or passport), official trekking or city guide licence where applicable, and verification photos submitted through Connect Guide.",
        "Payment transaction data: payment status, booking amount, currency, timestamp, and payment method reference for transactions made inside the app via eSewa, Khalti, Mobile Banking, Visa, or Mastercard. We do not store raw card numbers, CVV codes, or wallet PINs on Connect servers.",
        "Device and technical data: device model, operating system version, app version, browser type, IP address, crash logs, and optional website analytics preferences.",
        "Chats and support communications: messages, trip quotes, booking agreements exchanged in the app, and messages you send to our Help & Support assistant, Talk with agent panel, or contact forms.",
      ],
    },
    {
      id: "why-we-collect",
      number: "3",
      titleEn: "Why We Collect This Information",
      titleNe: "विवरण सङ्कलन गर्नुको कारण",
      paragraphsEn: [
        "We collect only the information necessary to run a trustworthy local guide marketplace, protect travellers and guides before and during trips, process in-app booking records, provide customer support, and comply with legal obligations in Nepal.",
      ],
    },
    {
      id: "legal-basis",
      number: "4",
      titleEn: "Legal Basis for Processing",
      titleNe: "प्रशोधनको कानुनी आधार",
      paragraphsEn: [
        "In alignment with Nepal's Privacy Act, 2075 (2018) and international best practices, we process personal data only on clear lawful grounds:",
      ],
      bulletsEn: [
        "Your explicit consent (for example, optional analytics cookies, location permissions, or guide verification submissions).",
        "Performing the agreement between you, your guide, and Connect when you arrange or manage a trip through the app.",
        "Compliance with legal, tax, safety, and regulatory obligations applicable in Nepal.",
        "Legitimate interests in keeping the platform secure, preventing fraud, resolving disputes, and improving app reliability.",
      ],
    },
    {
      id: "how-we-use",
      number: "5",
      titleEn: "How We Use Your Information",
      titleNe: "विवरणको प्रयोग कसरी हुन्छ",
      paragraphsEn: [
        "We use personal information to:",
      ],
      bulletsEn: [
        "Create and maintain Connect User and Connect Guide accounts.",
        "Manually review guide identity documents and licences before allowing guides to publish tours.",
        "Enable in-app messaging, custom price agreements, booking confirmations, and reviews.",
        "Facilitate in-app payments through our approved partners: eSewa, Khalti, Mobile Banking, Visa, and Mastercard.",
        "Respond to Help & Support inquiries, Talk with agent messages, safety reports, and bug reports.",
        "Detect fraud, enforce our Terms & Conditions, and notify users about critical app updates or launch announcements you requested.",
      ],
    },
    {
      id: "sharing",
      number: "6",
      titleEn: "Sharing with Guides and Payment Partners",
      titleNe: "गाइड र भुक्तानी साझेदारसँग साझेदारी",
      paragraphsEn: [
        "We never sell or rent your personal information to third parties. We share limited, necessary information only in these situations:",
      ],
      bulletsEn: [
        "Between travellers and guides: when you message or book a trip inside Connect, your display name, profile photo, and agreed itinerary details are visible to the other party.",
        "Payment partners: transactions are processed securely inside the app through eSewa, Khalti, Mobile Banking, Visa, or Mastercard. Those providers process financial credentials under their own privacy policies and security standards.",
        "Infrastructure and support providers: trusted cloud hosting, email delivery, error monitoring, and optional analytics services bound by confidentiality obligations.",
        "Legal authorities: when disclosure is strictly required by a court order, law enforcement request, or valid legal obligation under the laws of Nepal, or to protect someone's urgent safety.",
      ],
    },
    {
      id: "cookies",
      number: "7",
      titleEn: "Cookies and Website Preferences",
      titleNe: "कुकी र वेबसाइट प्राथमिकता",
      paragraphsEn: [
        "Our website uses minimal essential storage (such as saving your light/dark theme choice, currency display preference, and session chat history) so the site works reliably.",
        "Optional analytics cookies are loaded only if you explicitly choose Accept on the cookie banner. You may decline or clear browser cookies at any time without affecting your ability to browse Connect.",
      ],
    },
    {
      id: "retention",
      number: "8",
      titleEn: "Data Retention",
      titleNe: "डाटा सुरक्षित राख्ने अवधि",
      paragraphsEn: [
        "We retain account information and booking records only while your account remains active and for as long as needed to deliver services, resolve disputes, meet accounting requirements, and satisfy safety or legal obligations under Nepali law.",
        "When an account is deleted upon request, we delete or anonymise personal profile details, verification documents, and non-essential records within 30 days, except minimal records required by law or needed to investigate fraud or active safety incidents.",
      ],
    },
    {
      id: "security",
      number: "9",
      titleEn: "Data Security",
      titleNe: "डाटा सुरक्षा",
      paragraphsEn: [
        "We apply reasonable administrative, technical, and physical safeguards including encrypted HTTPS connections, role-based admin access controls, protected private storage for guide identity documents, and session protections.",
        "While no online system can guarantee absolute security, we continuously monitor our systems and notify affected users promptly if a significant security incident ever occurs.",
      ],
    },
    {
      id: "user-rights",
      number: "10",
      titleEn: "Your Privacy Rights",
      titleNe: "तपाईंका गोपनीयता अधिकार",
      paragraphsEn: [
        "Consistent with Nepal's Privacy Act, 2075 (2018), you have the right to:",
      ],
      bulletsEn: [
        "Access: ask for a copy of the personal data we hold about you.",
        "Correction: update or correct inaccurate or outdated account details.",
        "Deletion: request permanent deletion of your account and personal data, subject to lawful retention requirements.",
        "Withdraw consent: turn off device permissions (such as location) or decline optional analytics cookies at any time.",
        "Complaint: raise a concern directly with our Kathmandu support team if you believe your data has been mishandled.",
      ],
    },
    {
      id: "children",
      number: "11",
      titleEn: "Children's Privacy",
      titleNe: "बालबालिकाको गोपनीयता",
      paragraphsEn: [
        "Connect User and Connect Guide accounts are intended for individuals aged 18 and older. We do not knowingly collect personal information from children under 18 without verifiable parental or legal guardian consent. If you believe a minor has submitted personal data, please contact us so we can remove it promptly.",
      ],
    },
    {
      id: "international-transfers",
      number: "12",
      titleEn: "International Data Transfers",
      titleNe: "अन्तर्राष्ट्रिय डाटा स्थानान्तरण",
      paragraphsEn: [
        "Connect serves both domestic and international travellers. Reliable cloud hosting, email delivery, and payment infrastructure providers may store or process limited data on servers located outside Nepal. Where this happens, we select reputable providers that follow strong confidentiality and encryption safeguards.",
      ],
    },
    {
      id: "account-deletion",
      number: "13",
      titleEn: "How to Request Account Deletion",
      titleNe: "खाता मेटाउने अनुरोध कसरी गर्ने",
      paragraphsEn: [
        "You can ask to permanently delete your Connect User or Connect Guide account at any time by using Profile, Settings, Delete account inside the app, or by contacting our support team through the Contact page or Talk with agent panel using your registered email or phone number.",
        "Active bookings should be completed or cancelled first. Once we verify your request, your profile, uploaded verification documents, and personal chat history are deleted or anonymised within 30 days.",
      ],
    },
    {
      id: "changes",
      number: "14",
      titleEn: "Changes to This Privacy Policy",
      titleNe: "गोपनीयता नीतिमा परिवर्तन",
      paragraphsEn: [
        "We may update this Privacy Policy as Connect adds new app features, launches officially on mobile stores, or adapts to updated legal guidance in Nepal. Any changes will appear on this page with an updated date at the top.",
      ],
    },
    {
      id: "contact",
      number: "15",
      titleEn: "Contact Details",
      titleNe: "सम्पर्क विवरण",
      paragraphsEn: [
        "If you have any questions about this Privacy Policy, wish to exercise your privacy rights, or need help requesting account deletion, please reach our team in Kathmandu, Nepal via the Contact page or our Talk with agent support panel.",
      ],
    },
  ],
};

export const TERMS_AND_CONDITIONS: LegalDocument = {
  titleEn: "Terms & Conditions",
  titleNe: "नियम तथा सर्तहरू",
  summaryEn:
    "Clear rules governing access to the Connect website, Connect User app, and Connect Guide app, including guide verification, in-app bookings, payments, conduct, and dispute resolution under the laws of Nepal.",
  summaryNe:
    "Connect वेबसाइट, Connect User एप र Connect Guide एप प्रयोगका नियम तथा सर्तहरू, गाइड प्रमाणीकरण, बुकिङ, भुक्तानी र नेपालको प्रचलित कानुनअन्तर्गत विवाद समाधान प्रक्रिया।",
  lastUpdatedEn: "December 20, 2026",
  lastUpdatedNe: "२० डिसेम्बर २०२६",
  sections: [
    {
      id: "acceptance",
      number: "1",
      titleEn: "Acceptance of These Terms",
      titleNe: "नियम तथा सर्तको स्वीकृति",
      paragraphsEn: [
        "By accessing this website or creating an account on Connect User or Connect Guide, you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree with any part of these terms, please stop using Connect.",
      ],
    },
    {
      id: "eligibility",
      number: "2",
      titleEn: "Eligibility",
      titleNe: "योग्यता",
      paragraphsEn: [
        "You must be at least 18 years old and legally capable of entering into a binding agreement to create a Connect account, book a tour, or register as a local guide. Travellers under 18 may only join a tour accompanied by a parent or legal guardian who manages the booking.",
      ],
    },
    {
      id: "account-responsibilities",
      number: "3",
      titleEn: "Account Responsibilities",
      titleNe: "खाताको जिम्मेवारी",
      paragraphsEn: [
        "You are responsible for providing truthful, accurate, and current details when registering and for keeping your login credentials private. You must notify Connect support immediately if you suspect unauthorised access to your account.",
      ],
    },
    {
      id: "roles",
      number: "4",
      titleEn: "Roles of Users and Guides",
      titleNe: "यात्रु र गाइडको भूमिका",
      paragraphsEn: [
        "Connect operates a marketplace connecting independent travellers (using Connect User) with independent local guides (using Connect Guide).",
        "Connect itself does not act as a guiding employer, trekking agency, or transport operator. The actual tour agreement is formed directly between the traveller and the verified guide once confirmed inside the Connect app.",
      ],
    },
    {
      id: "guide-verification",
      number: "5",
      titleEn: "Guide Verification",
      titleNe: "गाइड प्रमाणीकरण",
      paragraphsEn: [
        "Every local guide must submit a valid government-issued ID (citizenship certificate or passport), an official trekking or tourist guide licence where required by Nepali law, and a clear recent photograph.",
        "Our team manually reviews each submission before approving a guide account to publish tours. While verification strengthens platform trust, travellers should also check reviews, experience, and safety training relevant to their specific itinerary.",
      ],
    },
    {
      id: "bookings",
      number: "6",
      titleEn: "Bookings and Trip Arrangements",
      titleNe: "बुकिङ र यात्रा व्यवस्थापन",
      paragraphsEn: [
        "All guide selection, messaging, price agreements, and trip bookings occur exclusively inside the Connect mobile app. This website does not accept bookings or process payments.",
        "A booking becomes confirmed only when both the traveller and the verified guide agree to the itinerary, dates, inclusions, and final price inside the app and required payment confirmation is completed.",
      ],
    },
    {
      id: "cancellations-refunds",
      number: "7",
      titleEn: "Cancellations and Refunds",
      titleNe: "रद्द र फिर्ता नीति",
      paragraphsEn: [
        "Applicable cancellation deadlines and refund terms are displayed clearly inside Connect before you confirm a booking.",
        "If a guide cancels a confirmed trip, or if extreme weather or verified safety conditions prevent a tour from running safely, the platform booking record will be reviewed to assist with rescheduling or an appropriate refund according to the displayed booking terms.",
      ],
    },
    {
      id: "payments-fees",
      number: "8",
      titleEn: "Payments and Fees",
      titleNe: "भुक्तानी र शुल्क",
      paragraphsEn: [
        "Travellers and guides negotiate fair trip prices directly in the app. Any applicable Connect platform service fee is disclosed transparently inside the app before a tour is published or a booking is confirmed.",
        "Supported in-app payment methods are strictly eSewa, Khalti, Mobile Banking, Visa, and Mastercard. Off-platform payments made outside Connect to bypass app protections are prohibited and are not covered by Connect booking records or support resolution.",
      ],
    },
    {
      id: "user-conduct",
      number: "9",
      titleEn: "User Conduct",
      titleNe: "प्रयोगकर्ताको आचरण",
      paragraphsEn: [
        "Both travellers and guides must treat one another with respect, honesty, and professionalism. Guides must accurately describe their qualifications, route pacing, inclusions, and required permits. Travellers must arrive on time, respect local Nepali customs and mountain environments, and follow legitimate safety instructions.",
      ],
    },
    {
      id: "prohibited",
      number: "10",
      titleEn: "Prohibited Activities",
      titleNe: "निषेधित गतिविधिहरू",
      paragraphsEn: [
        "Users may not engage in any of the following activities on Connect:",
      ],
      bulletsEn: [
        "Submitting forged, borrowed, or misleading identification or guide licence documents.",
        "Harassment, discrimination, threats, intimidation, or unsafe conduct.",
        "Moving confirmed Connect enquiries off the app specifically to avoid platform rules or fees.",
        "Posting fake reviews, spam, malicious links, or misrepresenting another person or business.",
        "Attempting to scrape, reverse engineer, disrupt, or gain unauthorised access to Connect systems.",
      ],
    },
    {
      id: "safety-liability",
      number: "11",
      titleEn: "Safety, Travel Risk, and Liability",
      titleNe: "सुरक्षा, यात्रा जोखिम र दायित्व",
      paragraphsEn: [
        "Mountain trekking, high-altitude travel, wildlife safaris, and outdoor activities in Nepal carry inherent physical and environmental risks including sudden weather shifts, altitude sickness, and transport delays. Travellers are strongly advised to carry personal travel and medical insurance covering high-altitude evacuation where applicable.",
        "To the maximum extent permitted by Nepali law, Connect is not liable for indirect losses, personal injury, property loss, or third-party disruptions occurring during tours independently delivered by guides.",
      ],
    },
    {
      id: "intellectual-property",
      number: "12",
      titleEn: "Intellectual Property",
      titleNe: "बौद्धिक सम्पत्ति",
      paragraphsEn: [
        "All Connect logos, app designs, interface elements, written copy, and software code belong to Connect Nepal or its licensors. You may not copy, redistribute, or reuse Connect brand assets for commercial purposes without prior written permission. Payment brand trademarks (eSewa, Khalti, Visa, Mastercard) remain the property of their respective owners.",
      ],
    },
    {
      id: "reviews-content",
      number: "13",
      titleEn: "Reviews and User Content",
      titleNe: "समीक्षा र सामग्री",
      paragraphsEn: [
        "Travellers may post honest reviews based only on genuine trips completed through Connect. By submitting reviews, photos, or tour listings, you grant Connect a non-exclusive licence to display that content within the apps and website for marketplace operation. We reserve the right to remove content that is abusive, defamatory, false, or unlawful.",
      ],
    },
    {
      id: "suspension-termination",
      number: "14",
      titleEn: "Suspension and Termination",
      titleNe: "खाता निलम्बन र समाप्ति",
      paragraphsEn: [
        "We may temporarily suspend or permanently terminate any account that violates these Terms, supplies false verification documents, repeatedly receives substantiated safety complaints, or threatens platform integrity. Users may also close their own account at any time by contacting support or using in-app account settings.",
      ],
    },
    {
      id: "dispute-resolution",
      number: "15",
      titleEn: "Dispute Resolution",
      titleNe: "विवाद समाधान",
      paragraphsEn: [
        "If a disagreement arises between a traveller and a guide, both parties should first try to resolve it directly through Connect chat. If unresolved, either party may submit a report to Connect support, and our team will review available in-app booking and chat records in good faith.",
        "Formal legal disputes that cannot be resolved amicably shall be brought before the competent courts of Kathmandu, Nepal.",
      ],
    },
    {
      id: "governing-law",
      number: "16",
      titleEn: "Governing Law (Nepal)",
      titleNe: "लागू कानुन (नेपाल)",
      paragraphsEn: [
        "These Terms & Conditions, and any dispute arising out of or relating to your use of Connect, are governed by and construed in accordance with the laws of Nepal.",
      ],
    },
    {
      id: "changes-contact",
      number: "17",
      titleEn: "Changes to Terms and Contact Details",
      titleNe: "सर्त परिवर्तन र सम्पर्क विवरण",
      paragraphsEn: [
        "We may revise these Terms & Conditions as our mobile applications launch and evolve. Updated versions will be posted on this page with a revised Last updated date. Continued use of Connect after an update indicates acceptance of the revised terms.",
        "Questions about these Terms & Conditions can be sent to Connect Nepal, Kathmandu, Nepal through our Contact page or via Talk with agent in the navigation bar.",
      ],
    },
  ],
};
