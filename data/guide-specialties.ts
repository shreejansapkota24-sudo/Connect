/**
 * INDEXABLE GUIDE SPECIALTY CLUSTERS
 * Single source of truth for /guides/specialties/[slug], /guides discovery links,
 * the AI Trip Planner recommendations, and sitemap.xml.
 */

export interface SpecialtyFaq {
  qEn: string;
  qNe: string;
  aEn: string;
  aNe: string;
}

export interface GuideSpecialty {
  slug: string;
  titleEn: string;
  titleNe: string;
  shortEn: string;
  shortNe: string;
  taglineEn: string;
  taglineNe: string;
  overviewEn: string;
  overviewNe: string;
  icon: string;
  idealForEn: string[];
  idealForNe: string[];
  verificationEn: string[];
  verificationNe: string[];
  topDestinations: string[];
  typicalDaysEn: string;
  typicalDaysNe: string;
  languagesEn: string[];
  languagesNe: string[];
  faqs: SpecialtyFaq[];
}

export const GUIDE_SPECIALTIES: GuideSpecialty[] = [
  {
    slug: "trekking-guides",
    titleEn: "Himalayan Trekking Guides",
    titleNe: "हिमाली ट्रेकिङ गाइड",
    shortEn: "Trekking Guides",
    shortNe: "ट्रेकिङ गाइड",
    taglineEn: "Licensed high-altitude leaders for Everest, Annapurna, and scenic ridge trails.",
    taglineNe: "सगरमाथा, अन्नपूर्ण र हिमाली पदमार्गका लागि इजाजतप्राप्त अनुभवी गाइड।",
    overviewEn:
      "Multi-day mountain routes in Nepal demand smart acclimatisation pacing, trail awareness, and steady local judgement when weather shifts. Trekking guides listed on Connect undergo manual ID and trekking guide licence checks before accepting enquiries, helping you plan teahouse stops, permit checkpoints, and comfortable daily walking distances.",
    overviewNe:
      "नेपालका बहुदिने हिमाली पदयात्रामा सही उचाइ अनुकूलन, बाटोको जानकारी र मौसमअनुसार सुरक्षित निर्णय अत्यावश्यक हुन्छ। Connect मा सूचीकृत ट्रेकिङ गाइडको परिचयपत्र र ट्रेकिङ इजाजतपत्र हाम्रो टोलीले प्रत्यक्ष जाँच गरेपछि मात्र खाता सक्रिय हुन्छ।",
    icon: "compass",
    idealForEn: [
      "Everest Base Camp and Gokyo Lakes treks",
      "Annapurna Base Camp and Ghorepani Poon Hill routes",
      "Custom pacing for first-time high-altitude hikers",
      "Permit coordination and teahouse lodge planning",
    ],
    idealForNe: [
      "सगरमाथा आधार शिविर र गोक्यो ताल पदयात्रा",
      "अन्नपूर्ण आधार शिविर र घोरेपानी पुन हिल मार्ग",
      "पहिलो पटक उच्च उचाइ हिँड्ने यात्रुका लागि सहज गति",
      "अनुमति र टी-हाउस बसाइ व्यवस्थापन",
    ],
    verificationEn: [
      "Government-issued citizenship certificate or passport",
      "Applicable trekking guide licence reviewed manually",
      "Clear recent profile photograph and active region details",
    ],
    verificationNe: [
      "सरकारी नागरिकता प्रमाणपत्र वा राहदानी जाँच",
      "लागू हुने ट्रेकिङ गाइड इजाजतपत्रको प्रत्यक्ष समीक्षा",
      "स्पष्ट हालसालैको फोटो र कार्यक्षेत्र विवरण",
    ],
    topDestinations: ["everest-region", "annapurna", "pokhara"],
    typicalDaysEn: "4 to 14 days",
    typicalDaysNe: "४ देखि १४ दिन",
    languagesEn: ["English", "Nepali", "Sherpa", "Gurung"],
    languagesNe: ["English", "नेपाली", "शेर्पा", "गुरुङ"],
    faqs: [
      {
        qEn: "Do trekking guides help arrange ACAP, TIMS, or Khumbu permits?",
        qNe: "के ट्रेकिङ गाइडले ACAP, TIMS वा खुम्बु अनुमति मिलाउन सहयोग गर्छन्?",
        aEn: "Yes. Your guide explains which regional permits apply to your route and helps coordinate paperwork before you enter the trailhead.",
        aNe: "हो। तपाईंको मार्गमा चाहिने अनुमतिबारे गाइडले स्पष्ट जानकारी दिँदै प्रक्रिया पूरा गर्न सहयोग गर्छन्।",
      },
      {
        qEn: "Can I discuss fitness level and rest days before confirming?",
        qNe: "बुकिङअघि आफ्नो हिँड्ने क्षमता र आराम दिनबारे कुरा गर्न मिल्छ?",
        aEn: "Yes. Chat directly inside Connect User to adjust daily hours, acclimatisation days, and side trips before agreeing on your custom rate.",
        aNe: "मिल्छ। Connect User को च्याटमै दैनिक हिँडाइ र आराम दिन मिलाएर उचित मूल्य तय गर्न सकिन्छ।",
      },
      {
        qEn: "Is high-altitude travel insurance still recommended with a guide?",
        qNe: "गाइड भए पनि उच्च उचाइ यात्रा बीमा आवश्यक छ?",
        aEn: "Yes. Every trekker heading into high mountains should carry personal travel and medical insurance covering altitude evacuation.",
        aNe: "हो। उच्च हिमाली क्षेत्रमा जाने हरेक यात्रुले उद्धार समेट्ने व्यक्तिगत यात्रा बीमा राख्नु सुरक्षित हुन्छ।",
      },
    ],
  },
  {
    slug: "cultural-heritage-guides",
    titleEn: "Cultural & Heritage Guides",
    titleNe: "सांस्कृतिक तथा सम्पदा गाइड",
    shortEn: "Cultural Guides",
    shortNe: "सांस्कृतिक गाइड",
    taglineEn: "Explore UNESCO temples, Newari courtyards, stupas, and living traditions with context.",
    taglineNe: "युनेस्को सम्पदा, नेवारी चोक, स्तूप र जीवित परम्पराको गहिरो बुझाइसहितको यात्रा।",
    overviewEn:
      "Nepal's royal squares, Buddhist monasteries, and historic towns reward travellers who understand the symbolism and stories behind the carvings. Cultural guides bring deep knowledge of Kathmandu Valley, Patan, Bhaktapur, and Lumbini, connecting architecture with everyday local festivals and crafts.",
    overviewNe:
      "नेपालका ऐतिहासिक दरबार स्क्वायर, बौद्ध विहार र प्राचीन शहरका कलाकौशल र परम्परा स्थानीय गाइडसँग बुझ्दा अझ जीवन्त हुन्छन्। काठमाडौँ उपत्यका, पाटन, भक्तपुर र लुम्बिनीमा सांस्कृतिक गाइडले इतिहास र दैनिक संस्कृतिलाई सरल रूपमा चिनाउँछन्।",
    icon: "star",
    idealForEn: [
      "Kathmandu, Patan, and Bhaktapur Durbar Squares",
      "Boudhanath, Swayambhunath, and Pashupatinath walks",
      "Lumbini Sacred Garden and international monastic zone",
      "Traditional woodcarving, pottery, and festival tours",
    ],
    idealForNe: [
      "काठमाडौँ, पाटन र भक्तपुर दरबार स्क्वायर",
      "बौद्धनाथ, स्वयम्भूनाथ र पशुपतिनाथ भ्रमण",
      "लुम्बिनी पवित्र उद्यान र अन्तर्राष्ट्रिय विहार क्षेत्र",
      "काष्ठकला, माटोका भाँडा र स्थानीय जात्रा भ्रमण",
    ],
    verificationEn: [
      "Government ID checked manually by our Kathmandu team",
      "Tourist or heritage guide licence reviewed where applicable",
      "Verified regional focus and spoken language profile",
    ],
    verificationNe: [
      "हाम्रो टोलीद्वारा सरकारी परिचयपत्रको प्रत्यक्ष जाँच",
      "लागू हुने पर्यटक वा सम्पदा गाइड इजाजतपत्र समीक्षा",
      "प्रमाणित कार्यक्षेत्र र भाषा विवरण",
    ],
    topDestinations: ["kathmandu", "lumbini", "pokhara"],
    typicalDaysEn: "Half-day to 3 days",
    typicalDaysNe: "आधा दिन देखि ३ दिन",
    languagesEn: ["English", "Nepali", "Newari", "Hindi"],
    languagesNe: ["English", "नेपाली", "नेवारी", "हिन्दी"],
    faqs: [
      {
        qEn: "Can I combine Patan and Bhaktapur in one guided day?",
        qNe: "एकै दिनमा पाटन र भक्तपुर घुम्न सकिन्छ?",
        aEn: "Yes, though starting early helps you enjoy both squares comfortably without rushing through artisan courtyards.",
        aNe: "सकिन्छ। बिहान छिट्टै सुरु गर्दा दुवै ऐतिहासिक शहर आरामले हेर्न पाइन्छ।",
      },
      {
        qEn: "Are heritage entry tickets included in a guide's rate?",
        qNe: "के गाइड शुल्कमा सम्पदा प्रवेश टिकट समावेश हुन्छ?",
        aEn: "Entry tickets are usually paid directly at municipal gates unless agreed otherwise inside chat before confirming.",
        aNe: "अन्यथा च्याटमा सहमति नभएसम्म प्रवेश टिकट द्वारमै अलग तिर्ने चलन हुन्छ।",
      },
      {
        qEn: "What etiquette tips should I follow at temples and stupas?",
        qNe: "मन्दिर र स्तूपमा कस्तो मर्यादा पालन गर्नुपर्छ?",
        aEn: "Dress modestly covering shoulders and knees, remove shoes where requested, ask before photographing worshippers, and walk clockwise around stupas.",
        aNe: "शालीन पोशाक लगाउनुहोस्, आवश्यक ठाउँमा जुत्ता खोल्नुहोस्, फोटो खिच्नुअघि अनुमति लिनुहोस् र स्तूपको दाहिनेपट्टिबाट परिक्रमा गर्नुहोस्।",
      },
    ],
  },
  {
    slug: "city-tour-guides",
    titleEn: "City & Food Tour Guides",
    titleNe: "शहर तथा खाद्य भ्रमण गाइड",
    shortEn: "City Tour Guides",
    shortNe: "शहर भ्रमण गाइड",
    taglineEn: "Discover local markets, hidden cafés, street food, and daily life beyond tourist strips.",
    taglineNe: "स्थानीय बजार, मौलिक परिकार र पर्यटकीय गल्लीबाहिरको वास्तविक जीवन अनुभव गर्नुहोस्।",
    overviewEn:
      "Short on time or arriving in Nepal for the first time? City tour guides turn a single day in Kathmandu or Pokhara into a smooth introduction to local transport, authentic momo and Newari snacks, neighbourhood markets, and scenic viewpoints without wasting hours navigating.",
    overviewNe:
      "कम समय भएको वा पहिलो पटक नेपाल आएको यात्रुका लागि शहर भ्रमण गाइड निकै उपयोगी हुन्छन्। काठमाडौँ वा पोखरामा एकै दिनभित्र स्थानीय बजार, मौलिक नेवारी खाजा, चिया पसल र दृश्यबिन्दु सहजै घुम्न मिल्छ।",
    icon: "map",
    idealForEn: [
      "First-day orientation walks in Kathmandu or Pokhara",
      "Curated street food and Newari kitchen tastings",
      "Old Bazaar shopping and local coffee stops",
      "Flexible half-day itineraries between flights",
    ],
    idealForNe: [
      "काठमाडौँ वा पोखरामा पहिलो दिनको परिचय भ्रमण",
      "स्थानीय स्ट्रिट फुड र नेवारी खाजा अनुभव",
      "पुरानो बजार र स्थानीय कफी पसल भ्रमण",
      "उडानबीचको छोटो आधा दिने यात्रा",
    ],
    verificationEn: [
      "Manual review of government citizenship or passport",
      "Local guide licence verification where required",
      "Reviewed profile details and communication standards",
    ],
    verificationNe: [
      "नागरिकता वा राहदानीको प्रत्यक्ष जाँच",
      "आवश्यक क्षेत्रमा स्थानीय गाइड इजाजतपत्र समीक्षा",
      "प्रमाणित प्रोफाइल र भाषा विवरण",
    ],
    topDestinations: ["kathmandu", "pokhara", "lumbini"],
    typicalDaysEn: "3 hours to 2 days",
    typicalDaysNe: "३ घण्टा देखि २ दिन",
    languagesEn: ["English", "Nepali", "Newari", "Hindi"],
    languagesNe: ["English", "नेपाली", "नेवारी", "हिन्दी"],
    faqs: [
      {
        qEn: "Can food tours accommodate vegetarian or allergy preferences?",
        qNe: "शाकाहारी वा विशेष खानपान प्राथमिकता अनुसार खाना भ्रमण मिल्छ?",
        aEn: "Yes. Share any dietary preferences in chat beforehand so your guide picks clean, suitable kitchens and dishes.",
        aNe: "मिल्छ। च्याटमै पहिले जानकारी दिँदा गाइडले सोहीअनुसार उपयुक्त परिकार छनोट गर्छन्।",
      },
      {
        qEn: "Are city tours private or shared?",
        qNe: "शहर भ्रमण निजी हुन्छ कि समूहमा?",
        aEn: "You can arrange private tours tailored to your pace or join small-group walks once available inside Connect User.",
        aNe: "आफ्नै तालिका अनुसार निजी वा सानो समूह भ्रमण दुवै एपमार्फत मिलाउन सकिन्छ।",
      },
      {
        qEn: "Is it safe to eat street food on a guided walk?",
        qNe: "गाइडसँग स्ट्रिट फुड खान सुरक्षित हुन्छ?",
        aEn: "Local guides know busy, fresh neighbourhood stalls with strong turnover and clean preparation habits.",
        aNe: "स्थानीय गाइडले ताजा र सफा परिकार बनाउने लोकप्रिय पसलहरू राम्ररी चिनेका हुन्छन्।",
      },
    ],
  },
  {
    slug: "wildlife-safari-guides",
    titleEn: "Wildlife & Safari Naturalists",
    titleNe: "वन्यजन्तु तथा सफारी गाइड",
    shortEn: "Wildlife Guides",
    shortNe: "वन्यजन्तु गाइड",
    taglineEn: "Explore Chitwan National Park safely with trained local nature and birding guides.",
    taglineNe: "तालिमप्राप्त स्थानीय प्रकृति तथा चरा गाइडसँग सुरक्षित चितवन सफारी अनुभव।",
    overviewEn:
      "Spotting greater one-horned rhinos, gharials, and elusive jungle birds requires patience, quiet movement, and strict wildlife safety training. Connect connects travellers with naturalists who know Chitwan's buffer zones, Rapti River channels, and Tharu community heritage intimately.",
    overviewNe:
      "एकसिंगे गैंडा, घडियाल गोही र दुर्लभ चरा अवलोकनका लागि धैर्य र वन्यजन्तु सुरक्षाको तालिम आवश्यक हुन्छ। Connect ले चितवनका बफर जोन, राप्ती नदी र थारु संस्कृतिबारे जानकार प्रकृति गाइडसँग जोड्छ।",
    icon: "shield",
    idealForEn: [
      "Guided walking safaris inside Chitwan buffer and park zones",
      "Rapti River sunrise canoe and wetland birdwatching",
      "Jeep safari interpretation and photography positioning",
      "Tharu village cultural walks and conservation visits",
    ],
    idealForNe: [
      "चितवन निकुञ्ज र बफर जोनमा गाइडेड जंगल पैदलयात्रा",
      "राप्ती नदी बिहानी डुङ्गा सयर र चरा अवलोकन",
      "जिप सफारी र वन्यजन्तु फोटोग्राफी मार्गनिर्देशन",
      "थारु गाउँ भ्रमण र संरक्षण शिक्षा",
    ],
    verificationEn: [
      "Government ID verified manually before approval",
      "Nature or park guide credentials checked where applicable",
      "Wildlife safety and community conduct guidelines",
    ],
    verificationNe: [
      "स्वीकृतिअघि सरकारी परिचयपत्रको प्रत्यक्ष जाँच",
      "लागू हुने प्रकृति वा निकुञ्ज गाइड प्रमाणपत्र समीक्षा",
      "वन्यजन्तु सुरक्षा तथा आचारसंहिता पालना",
    ],
    topDestinations: ["chitwan"],
    typicalDaysEn: "2 to 4 days",
    typicalDaysNe: "२ देखि ४ दिन",
    languagesEn: ["English", "Nepali", "Tharu", "Hindi"],
    languagesNe: ["English", "नेपाली", "थारु", "हिन्दी"],
    faqs: [
      {
        qEn: "Why must a licensed naturalist accompany walking safaris?",
        qNe: "जंगल पैदल सफारीमा इजाजतप्राप्त प्रकृति गाइड किन अनिवार्य छ?",
        aEn: "Trained naturalists read animal tracks, maintain safe distances from rhinos and elephants, and carry safety briefings for park zones.",
        aNe: "तालिमप्राप्त गाइडले जनावरका पाइला चिन्न, सुरक्षित दूरी कायम राख्न र पार्क सुरक्षा नियम पालना गराउन मद्दत गर्छन्।",
      },
      {
        qEn: "Which season offers the best birding and rhino visibility?",
        qNe: "चरा र गैंडा हेर्न कुन मौसम राम्रो हुन्छ?",
        aEn: "October through March brings cooler weather, migratory birds, and trimmed grasslands between January and March for clearer views.",
        aNe: "असोज देखि चैतसम्म शीतल मौसम र आप्रवासी चरा देखिन्छन्; पुष देखि चैतमा घाँस काटिने हुँदा दृश्य अझ सफा हुन्छ।",
      },
      {
        qEn: "Can families with children join Chitwan safaris?",
        qNe: "बालबालिकासहित परिवार चितवन सफारीमा जान सक्छन्?",
        aEn: "Yes. Jeep safaris, gentle river canoes, and Tharu village visits are comfortable for families; talk with your guide about child-friendly pacing.",
        aNe: "सक्छन्। जिप सफारी, शान्त डुङ्गा सयर र थारु गाउँ भ्रमण परिवारका लागि निकै सहज हुन्छन्।",
      },
    ],
  },
  {
    slug: "family-friendly-guides",
    titleEn: "Family-Friendly Local Guides",
    titleNe: "पारिवारिक यात्रा गाइड",
    shortEn: "Family Guides",
    shortNe: "पारिवारिक गाइड",
    taglineEn: "Patient, flexible local guides for multi-generational trips, kids, and relaxed travel.",
    taglineNe: "बालबालिका, ज्येष्ठ सदस्य र आरामदायी यात्राका लागि धैर्यवान स्थानीय गाइड।",
    overviewEn:
      "Travelling with children or older relatives calls for shorter walking blocks, comfortable rest stops, flexible meal timings, and calm problem solving. Family-friendly local guides help design smooth itineraries across Kathmandu, Pokhara, Chitwan, and Lumbini at everyone's natural pace.",
    overviewNe:
      "बालबालिका वा ज्येष्ठ सदस्यहरूसँग घुम्दा छोटा हिँडाइ, आराम गर्ने ठाउँ र लचिलो समय तालिका चाहिन्छ। पारिवारिक गाइडले काठमाडौँ, पोखरा, चितवन र लुम्बिनीमा सबै उमेर समूहलाई मिल्ने सहज यात्रा योजना बनाउँछन्।",
    icon: "heart",
    idealForEn: [
      "Easy sunrise views and boating in Pokhara",
      "Relaxed UNESCO heritage days with frequent breaks",
      "Family jeep safaris and Tharu cultural evenings in Chitwan",
      "Multi-generational Lumbini pilgrimage trips",
    ],
    idealForNe: [
      "पोखरामा सहज सूर्योदय र डुङ्गा सयर",
      "आरामसहितको युनेस्को सम्पदा भ्रमण",
      "चितवनमा पारिवारिक जिप सफारी र थारु साँझ",
      "लुम्बिनीमा सहज पारिवारिक तीर्थयात्रा",
    ],
    verificationEn: [
      "Manual government ID and background verification",
      "Verified spoken languages and regional experience",
      "Clear in-app communication before trip start",
    ],
    verificationNe: [
      "सरकारी परिचयपत्रको प्रत्यक्ष प्रमाणीकरण",
      "प्रमाणित भाषा र क्षेत्रीय अनुभव विवरण",
      "यात्रा सुरु हुनुअघि एपभित्र स्पष्ट सहमति",
    ],
    topDestinations: ["pokhara", "kathmandu", "chitwan", "lumbini"],
    typicalDaysEn: "1 to 7 days",
    typicalDaysNe: "१ देखि ७ दिन",
    languagesEn: ["English", "Nepali", "Hindi"],
    languagesNe: ["English", "नेपाली", "हिन्दी"],
    faqs: [
      {
        qEn: "Can we adjust start times and breaks during a family day tour?",
        qNe: "पारिवारिक भ्रमणमा सुरु समय र विश्राम परिवर्तन गर्न मिल्छ?",
        aEn: "Yes. Discuss nap times, meal stops, and walking comfort directly with your guide inside chat before confirming your itinerary.",
        aNe: "मिल्छ। विश्राम, खाना र हिँडाइको सुविधाबारे च्याटमै गाइडसँग पूर्व सहमति गर्न सकिन्छ।",
      },
      {
        qEn: "Which Nepal destinations are easiest for young kids or seniors?",
        qNe: "साना बालबालिका वा ज्येष्ठ नागरिकका लागि कुन ठाउँ सहज हुन्छ?",
        aEn: "Pokhara lakeside, Chitwan jeep safaris, Lumbini's flat gardens, and selected Kathmandu heritage spots require minimal steep climbing.",
        aNe: "पोखरा लेकसाइड, चितवन जिप सफारी, लुम्बिनीका समतल उद्यान र काठमाडौँका प्रमुख सम्पदा क्षेत्र निकै सहज हुन्छन्।",
      },
      {
        qEn: "Do guides help arrange private vehicles for family trips?",
        qNe: "के गाइडले पारिवारिक सवारी साधन मिलाउन सहयोग गर्छन्?",
        aEn: "You can ask your guide in chat about local transport recommendations and agree clearly on what is included before confirming.",
        aNe: "सवारी साधन सुझाव र समावेश विवरणबारे बुकिङअघि च्याटमै गाइडसँग स्पष्ट सहमति गर्न सकिन्छ।",
      },
    ],
  },
];

export function getSpecialtyBySlug(slug: string): GuideSpecialty | undefined {
  return GUIDE_SPECIALTIES.find((s) => s.slug === slug);
}
