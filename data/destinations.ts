import { guideCountForDestination } from "./guides";

/**
 * UNIFIED DESTINATION DATA
 * Single source of truth for /destinations, /destinations/[slug], Homepage cards, Trip Finder, and the SVG Nepal Map.
 */

export interface DestinationFaq {
  qEn: string;
  qNe: string;
  aEn: string;
  aNe: string;
}

export interface DestinationDetail {
  slug: string;
  nameEn: string;
  nameNe: string;
  descEn: string;
  descNe: string;
  overviewEn: string;
  overviewNe: string;
  imageUrl: string;
  bestSeasonEn: string;
  bestSeasonNe: string;
  tempRange: string;
  altitude: string;
  highlightsEn: string[];
  highlightsNe: string[];
  tripStylesEn: string[];
  tripStylesNe: string[];
  languagesEn: string[];
  languagesNe: string[];
  guideFocusEn: string;
  guideFocusNe: string;
  permitsNoteEn: string;
  permitsNoteNe: string;
  faqs: DestinationFaq[];
  /** Approximate pin position on our 600×280 inline Nepal SVG map */
  mapX: number;
  mapY: number;
  featured: boolean;
}

export const DESTINATIONS: DestinationDetail[] = [
  {
    slug: "kathmandu",
    nameEn: "Kathmandu",
    nameNe: "काठमाडौँ",
    descEn: "Ancient temples, living Newari heritage, artisan courtyards and the vibrant gateway to Nepal.",
    descNe: "प्राचीन मन्दिर, जीवित नेवारी सम्पदा, हस्तकला चोक र नेपालको जीवन्त प्रवेशद्वार।",
    overviewEn:
      "Kathmandu Valley blends three historic royal cities, Kathmandu, Patan, and Bhaktapur, alongside centuries-old stupas, woodcarving studios, and lively neighbourhood kitchens. Walking with a licensed local historian reveals stories hidden inside quiet courtyards, morning rituals, and family-run workshops that guidebooks often miss.",
    overviewNe:
      "काठमाडौँ उपत्यकामा काठमाडौँ, पाटन र भक्तपुर गरी तीन ऐतिहासिक शहर, प्राचीन स्तूप, काष्ठकला कार्यशाला र मौलिक नेवारी भान्साहरू छन्। स्थानीय इजाजतप्राप्त गाइडसँग घुम्दा गल्ली, बिहानी पूजा र पारिवारिक कलाकौशलका जीवित कथाहरू बुझ्न सजिलो हुन्छ।",
    imageUrl: "/images/kathmandu.jpg",
    bestSeasonEn: "Oct to Apr (dry and crisp)",
    bestSeasonNe: "असोज देखि वैशाख (सफा र सुक्खा)",
    tempRange: "10°C to 26°C",
    altitude: "1,400 m",
    highlightsEn: ["Boudhanath & Swayambhunath", "Patan & Bhaktapur Durbar Squares", "Local food & heritage alleys"],
    highlightsNe: ["बौद्धनाथ र स्वयम्भूनाथ", "पाटन र भक्तपुर दरबार स्क्वायर", "स्थानीय परिकार र सम्पदा गल्ली"],
    tripStylesEn: ["Half-day heritage walks", "Full-day cultural city tours", "Newari food tasting routes", "Photography & craft workshops"],
    tripStylesNe: ["आधा दिन सम्पदा पैदलयात्रा", "पूरा दिन सांस्कृतिक शहर भ्रमण", "नेवारी खाना अनुभव", "फोटोग्राफी र हस्तकला भ्रमण"],
    languagesEn: ["English", "Nepali", "Newari", "Hindi"],
    languagesNe: ["English", "नेपाली", "नेवारी", "हिन्दी"],
    guideFocusEn: "Licensed cultural historians, urban storytellers, and food-focused local guides based across Kathmandu, Patan, and Bhaktapur.",
    guideFocusNe: "काठमाडौँ, पाटन र भक्तपुरका इजाजतप्राप्त सांस्कृतिक इतिहासकार, स्थानीय कथावाचक र खाद्य भ्रमण गाइडहरू।",
    permitsNoteEn: "No trekking permit is needed inside Kathmandu Valley. Heritage site entry tickets are purchased directly at municipal gates (Durbar Squares, Swayambhunath, Boudhanath, and Pashupatinath).",
    permitsNoteNe: "काठमाडौँ उपत्यकामा ट्रेकिङ अनुमति चाहिँदैन। दरबार स्क्वायर, स्वयम्भूनाथ, बौद्धनाथ र पशुपतिनाथ लगायतका सम्पदा प्रवेश टिकट द्वारमै उपलब्ध हुन्छन्।",
    faqs: [
      {
        qEn: "How many days do I need to explore Kathmandu Valley?",
        qNe: "काठमाडौँ उपत्यका घुम्न कति दिन उपयुक्त हुन्छ?",
        aEn: "Two to three days gives enough time to experience Kathmandu Durbar Square, Patan, Bhaktapur, and the major stupas at a relaxed pace.",
        aNe: "दुई देखि तीन दिनमा काठमाडौँ दरबार स्क्वायर, पाटन, भक्तपुर र मुख्य स्तूपहरू आरामले घुम्न सकिन्छ।",
      },
      {
        qEn: "Do I need a trekking permit for day walks around Kathmandu?",
        qNe: "काठमाडौँ वरिपरि एकदिने हाइकका लागि अनुमति चाहिन्छ?",
        aEn: "Most valley walks require no trekking permit, though routes inside Shivapuri Nagarjun National Park charge a small national park entry fee at the gate.",
        aNe: "धेरैजसो उपत्यका पैदलयात्रामा ट्रेकिङ अनुमति चाहिँदैन। शिवपुरी नागार्जुन राष्ट्रिय निकुञ्ज भित्रका मार्गमा मात्र प्रवेश शुल्क लाग्छ।",
      },
      {
        qEn: "When is the clearest weather for visiting Kathmandu?",
        qNe: "काठमाडौँ घुम्न सबैभन्दा सफा मौसम कहिले हुन्छ?",
        aEn: "October through April offers pleasant daytime temperatures, crisp skies, and the best visibility of surrounding Himalayan ridges.",
        aNe: "असोज देखि वैशाखसम्म दिनको तापक्रम सहज हुन्छ र वरपरका हिमाली दृश्यहरू सफा देखिन्छन्।",
      },
    ],
    mapX: 356,
    mapY: 162,
    featured: true,
  },
  {
    slug: "pokhara",
    nameEn: "Pokhara",
    nameNe: "पोखरा",
    descEn: "Lakeside calm beneath the Annapurna range. Nepal's capital for day hikes, sunrise views and adventure.",
    descNe: "अन्नपूर्ण पर्वतमाला मुनिको तालको शान्ति, पदयात्रा, सूर्योदय र साहसिक यात्राको केन्द्र।",
    overviewEn:
      "Set beside Phewa Lake with direct views of Machhapuchhre and the Annapurna massif, Pokhara is both a restful lakeside getaway and the launch point for western Nepal treks. Local guides help travellers time Sarangkot sunrises, discover quieter ridge trails, and connect smoothly with multi-day mountain routes.",
    overviewNe:
      "फेवातालको किनारा र माछापुच्छ्रे तथा अन्नपूर्ण हिमालको ठीक मुनि रहेको पोखरा आरामदायी ताल यात्रा र पश्चिम नेपालका पदयात्राको प्रमुख प्रवेशद्वार हो। स्थानीय गाइडको सहयोगमा सराङकोट सूर्योदय, शान्त पहाडी बाटो र लामो पदमार्गको तयारी सहज हुन्छ।",
    imageUrl: "/images/pokhara.jpg",
    bestSeasonEn: "Sep to May (clear peaks)",
    bestSeasonNe: "भदौ देखि जेठ (सफा हिमाल)",
    tempRange: "12°C to 28°C",
    altitude: "822 m",
    highlightsEn: ["Phewa Lake & Tal Barahi", "Sarangkot sunrise ridge", "World Peace Pagoda trail"],
    highlightsNe: ["फेवाताल र ताल बाराही", "सराङकोट सूर्योदय", "विश्व शान्ति स्तूप पदमार्ग"],
    tripStylesEn: ["Sunrise ridge hikes", "Lakeside boating & village walks", "Old Bazaar cultural tours", "Short acclimatisation treks"],
    tripStylesNe: ["सूर्योदय पहाडी पदयात्रा", "फेवाताल र गाउँ भ्रमण", "पुरानो बजार सांस्कृतिक यात्रा", "छोटा अनुकूलन ट्रेक"],
    languagesEn: ["English", "Nepali", "Gurung", "Hindi"],
    languagesNe: ["English", "नेपाली", "गुरुङ", "हिन्दी"],
    guideFocusEn: "Experienced day-hike leaders, lakeside nature guides, and certified mountain guides who also lead Annapurna departures.",
    guideFocusNe: "अनुभवी एकदिने हाइक लिडर, प्रकृति गाइड र अन्नपूर्ण पदयात्रा सञ्चालन गर्ने प्रमाणित हिमाली गाइडहरू।",
    permitsNoteEn: "No trekking permit is required for Pokhara Valley walks such as Sarangkot or World Peace Pagoda. If continuing into the Annapurna region, your guide will help arrange ACAP and TIMS.",
    permitsNoteNe: "सराङकोट वा विश्व शान्ति स्तूप जस्ता पोखरा उपत्यका भित्रका पैदलयात्रामा ट्रेकिङ अनुमति चाहिँदैन। अन्नपूर्ण क्षेत्रतर्फ जाँदा ACAP र TIMS आवश्यक पर्छ।",
    faqs: [
      {
        qEn: "Can beginners enjoy hiking around Pokhara?",
        qNe: "नयाँ यात्रुका लागि पोखराका हाइक सहज छन्?",
        aEn: "Yes. Routes like the World Peace Pagoda, Pumdikot, and Australian Camp are well-suited for beginners and families.",
        aNe: "हो। विश्व शान्ति स्तूप, पुम्दीकोट र अष्ट्रेलियन क्याम्प जस्ता मार्गहरू नयाँ यात्रु र परिवारका लागि निकै उपयुक्त छन्।",
      },
      {
        qEn: "What is the best time of day for mountain views?",
        qNe: "हिमालको दृश्य हेर्न उत्तम समय कुन हो?",
        aEn: "Early morning right after sunrise consistently brings the clearest views of Machhapuchhre and the Annapurna range.",
        aNe: "बिहानी सूर्योदय लगत्तै माछापुच्छ्रे र अन्नपूर्ण हिमालको दृश्य सबैभन्दा सफा देखिन्छ।",
      },
      {
        qEn: "How do I get to Pokhara from Kathmandu?",
        qNe: "काठमाडौँबाट पोखरा कसरी पुग्ने?",
        aEn: "Travellers choose between a short 25-minute domestic flight or a scenic overland drive taking roughly 6 to 8 hours depending on road conditions.",
        aNe: "करिब २५ मिनेटको हवाई यात्रा वा सडक अवस्था अनुसार ६ देखि ८ घण्टाको बस वा निजी सवारी यात्रा गर्न सकिन्छ।",
      },
    ],
    mapX: 266,
    mapY: 136,
    featured: true,
  },
  {
    slug: "chitwan",
    nameEn: "Chitwan",
    nameNe: "चितवन",
    descEn: "Subtropical Terai jungle safaris, greater one-horned rhinos, river canoes and Tharu culture.",
    descNe: "तराईमा जंगल सफारी, एकसिंगे गैंडा, नदी डुङ्गा सयर र थारु संस्कृति।",
    overviewEn:
      "Chitwan National Park protects lush riverine forests, tall elephant grass, and wetlands teeming with greater one-horned rhinos, gharials, and over 500 bird species. Pairing your stay with a trained local naturalist ensures safe wildlife viewing and authentic visits to neighbouring Tharu villages.",
    overviewNe:
      "चितवन राष्ट्रिय निकुञ्ज एकसिंगे गैंडा, घडियाल गोही र ५०० भन्दा बढी प्रजातिका चराहरूको वासस्थान हो। तालिमप्राप्त स्थानीय प्रकृति गाइडसँग यात्रा गर्दा सुरक्षित वन्यजन्तु अवलोकन र मौलिक थारु संस्कृतिको नजिकबाट अनुभव लिन पाइन्छ।",
    imageUrl: "/images/chitwan.jpg",
    bestSeasonEn: "Oct to Mar (cool and dry)",
    bestSeasonNe: "असोज देखि चैत (शीतल र सुक्खा)",
    tempRange: "14°C to 30°C",
    altitude: "150 m",
    highlightsEn: ["One-horned rhino spotting", "Rapti River sunrise canoe", "Tharu village & nature walks"],
    highlightsNe: ["एकसिंगे गैंडा अवलोकन", "राप्ती नदी बिहानी डुङ्गा सयर", "थारु गाउँ र प्रकृति यात्रा"],
    tripStylesEn: ["Guided jungle walks", "Jeep wildlife safaris", "River canoe & birdwatching", "Tharu heritage & village stays"],
    tripStylesNe: ["गाइडेड जंगल पदयात्रा", "जिप वन्यजन्तु सफारी", "नदी डुङ्गा सयर र चरा अवलोकन", "थारु सांस्कृतिक भ्रमण"],
    languagesEn: ["English", "Nepali", "Tharu", "Hindi"],
    languagesNe: ["English", "नेपाली", "थारु", "हिन्दी"],
    guideFocusEn: "Licensed Chitwan naturalists, birding specialists, and Tharu community guides trained in wildlife safety.",
    guideFocusNe: "वन्यजन्तु सुरक्षामा तालिमप्राप्त चितवनका प्रकृति गाइड, चरा विशेषज्ञ र थारु सामुदायिक गाइडहरू।",
    permitsNoteEn: "Entering Chitwan National Park requires an official park entry permit arranged at the park office or through your licensed naturalist.",
    permitsNoteNe: "चितवन राष्ट्रिय निकुञ्ज प्रवेशका लागि आधिकारिक निकुञ्ज प्रवेश अनुमति आवश्यक हुन्छ, जुन गाइडको सहयोगमा लिन सकिन्छ।",
    faqs: [
      {
        qEn: "Is a guide mandatory for walking inside Chitwan National Park?",
        qNe: "चितवन निकुञ्जभित्र पैदल यात्राका लागि गाइड अनिवार्य छ?",
        aEn: "Yes. Walking safaris inside Chitwan National Park must be accompanied by licensed naturalist guides for visitor safety.",
        aNe: "हो। पर्यटकको सुरक्षाका लागि चितवन राष्ट्रिय निकुञ्जभित्र पैदल सफारी गर्दा इजाजतप्राप्त प्रकृति गाइड अनिवार्य हुन्छ।",
      },
      {
        qEn: "When is wildlife spotting easiest?",
        qNe: "वन्यजन्तु देख्न सबैभन्दा राम्रो समय कुन हो?",
        aEn: "Between January and March, tall grasses are trimmed back, giving noticeably clearer sightlines for rhinos and deer.",
        aNe: "पुष देखि चैतसम्म घाँस काटिने हुँदा गैंडा लगायतका वन्यजन्तु अझ स्पष्ट देख्न सकिन्छ।",
      },
      {
        qEn: "What colours should I wear on a jungle safari?",
        qNe: "जंगल सफारीमा कस्तो लुगा लगाउनु उपयुक्त हुन्छ?",
        aEn: "Neutral earthy colours such as olive, beige, khaki, and muted brown blend into the environment and help avoid disturbing wildlife.",
        aNe: "हरियो, खैरो र हल्का रङका लुगा लगाउँदा वन्यजन्तुलाई असर नपर्ने र वातावरणसँग मिल्ने हुन्छ।",
      },
    ],
    mapX: 300,
    mapY: 196,
    featured: true,
  },
  {
    slug: "everest-region",
    nameEn: "Everest Region",
    nameNe: "सगरमाथा क्षेत्र",
    descEn: "Suspension bridges, Sherpa villages, ancient monasteries and the world's highest peaks in Khumbu.",
    descNe: "झोलुङ्गे पुल, शेर्पा गाउँ, प्राचीन गुम्बा र खुम्बुका विश्वप्रसिद्ध हिमशिखर।",
    overviewEn:
      "The Khumbu Valley leads trekkers along historic Sherpa trade trails, crossing high suspension bridges above glacier rivers toward Namche Bazaar, Tengboche Monastery, and Everest Base Camp. A verified trekking guide brings vital altitude pacing, trail knowledge, and deep cultural insight throughout the journey.",
    overviewNe:
      "खुम्बु उपत्यकामा उच्च झोलुङ्गे पुल, शेर्पा बस्ती, नाम्चे बजार र तेङ्बोचे गुम्बा हुँदै सगरमाथा आधार शिविर पुगिन्छ। प्रमाणित ट्रेकिङ गाइडसँग यात्रा गर्दा उचाइ अनुकूलन, सुरक्षित बाटो र स्थानीय शेर्पा संस्कृति बुझ्न मद्दत पुग्छ।",
    imageUrl: "/images/everest.jpg",
    bestSeasonEn: "Mar to May and Oct to Nov",
    bestSeasonNe: "चैत देखि जेठ र असोज देखि मंसिर",
    tempRange: "-10°C to 14°C",
    altitude: "2,860 to 5,545 m",
    highlightsEn: ["Namche Bazaar & Tengboche", "Everest Base Camp & Kala Patthar", "Gokyo turquoise lakes"],
    highlightsNe: ["नाम्चे बजार र तेङ्बोचे", "आधार शिविर र कालापत्थर", "गोक्यो ताल"],
    tripStylesEn: ["Everest Base Camp classic", "Gokyo Lakes alpine trek", "Namche & Tengboche short trek", "High-altitude acclimatised routes"],
    tripStylesNe: ["सगरमाथा आधार शिविर ट्रेक", "गोक्यो ताल हिमाली पदयात्रा", "नाम्चे र तेङ्बोचे छोटो ट्रेक", "उच्च हिमाली अनुकूलित मार्ग"],
    languagesEn: ["English", "Nepali", "Sherpa"],
    languagesNe: ["English", "नेपाली", "शेर्पा"],
    guideFocusEn: "Licensed high-altitude trekking guides experienced with Khumbu acclimatisation schedules, weather shifts, and lodge logistics.",
    guideFocusNe: "खुम्बु क्षेत्रको उचाइ अनुकूलन, मौसम परिवर्तन र बास व्यवस्थापनमा अनुभवी इजाजतप्राप्त हिमाली गाइडहरू।",
    permitsNoteEn: "Everest region treks require the Sagarmatha National Park Entry Permit and the Khumbu Pasang Lhamu Rural Municipality Permit. Your guide helps arrange both along the route.",
    permitsNoteNe: "सगरमाथा क्षेत्र पदयात्राका लागि सगरमाथा राष्ट्रिय निकुञ्ज प्रवेश अनुमति र खुम्बु पासाङ ल्हामु गाउँपालिका प्रवेश शुल्क आवश्यक हुन्छ।",
    faqs: [
      {
        qEn: "How should I prepare for high altitude in Khumbu?",
        qNe: "खुम्बुको उच्च उचाइका लागि कसरी तयारी गर्ने?",
        aEn: "Climb slowly, include scheduled acclimatisation days in Namche Bazaar and Dingboche, stay well hydrated, and arrange travel insurance covering high-altitude evacuation.",
        aNe: "बिस्तारै उचाइ चढ्नुहोस्, नाम्चे र दिङ्बोचेमा अनुकूलन आराम दिन राख्नुहोस्, पर्याप्त पानी पिउनुहोस् र उच्च उचाइ बीमा सुनिश्चित गर्नुहोस्।",
      },
      {
        qEn: "Do I need flights to Lukla to reach Everest Base Camp?",
        qNe: "सगरमाथा आधार शिविर जान लुक्ला उडान आवश्यक पर्छ?",
        aEn: "Most trekkers fly into Lukla (often via Ramechhap in peak seasons), though overland routes through Salleri or Jiri add extra trekking days.",
        aNe: "धेरै यात्रु लुक्ला उडानमार्फत जान्छन्। वैकल्पिक रूपमा सल्लेरी वा जिरी हुँदै सडक र पदमार्गबाट पनि जान सकिन्छ।",
      },
      {
        qEn: "Which months offer the most stable trekking weather?",
        qNe: "सबैभन्दा स्थिर मौसम कुन महिनामा हुन्छ?",
        aEn: "October to November (autumn) and March to May (spring) provide the clearest mountain panoramas and safest trail conditions.",
        aNe: "असोज देखि मंसिर र चैत देखि जेठ महिना सबैभन्दा सफा दृश्य र सुरक्षित पदमार्गका लागि उपयुक्त मानिन्छन्।",
      },
    ],
    mapX: 438,
    mapY: 146,
    featured: true,
  },
  {
    slug: "annapurna",
    nameEn: "Annapurna",
    nameNe: "अन्नपूर्ण",
    descEn: "Diverse landscapes from subtropical valleys and rhododendron woods to dramatic alpine passes.",
    descNe: "उपोष्णकटिबन्धीय उपत्यका र गुराँसको वनदेखि उच्च हिमाली भञ्ज्याङसम्मका विविध दृश्य।",
    overviewEn:
      "Few regions on earth pack as much scenery into a single week as Annapurna. From warm Gurung and Magar hillside villages to high glacial amphitheatres like Annapurna Base Camp and Mardi Himal, local guides tailor daily walking distances to match your fitness and comfort.",
    overviewNe:
      "अन्नपूर्ण क्षेत्रले हरियाली वन, गुरुङ र मगर गाउँदेखि उच्च हिमाली भञ्ज्याङ र अन्नपूर्ण आधार शिविरसम्मका विविध अनुभव दिन्छ। स्थानीय गाइडले यात्रुको क्षमताअनुसार दैनिक हिँडाइ र बसाइ मिलाउन सहयोग गर्छन्।",
    imageUrl: "/images/about.jpg",
    bestSeasonEn: "Mar to May and Sep to Nov",
    bestSeasonNe: "चैत देखि जेठ र भदौ देखि मंसिर",
    tempRange: "-4°C to 20°C",
    altitude: "1,100 to 4,130 m",
    highlightsEn: ["Annapurna Base Camp", "Poon Hill & Mardi Himal", "Gurung & Magar homestays"],
    highlightsNe: ["अन्नपूर्ण आधार शिविर", "पुन हिल र मर्दी हिमाल", "गुरुङ र मगर होमस्टे"],
    tripStylesEn: ["Annapurna Base Camp Sanctuary", "Ghorepani Poon Hill short trek", "Mardi Himal ridge trek", "Community homestay trails"],
    tripStylesNe: ["अन्नपूर्ण आधार शिविर", "घोरेपानी पुन हिल छोटो ट्रेक", "मर्दी हिमाल पदयात्रा", "सामुदायिक होमस्टे मार्ग"],
    languagesEn: ["English", "Nepali", "Gurung", "Magar"],
    languagesNe: ["English", "नेपाली", "गुरुङ", "मगर"],
    guideFocusEn: "Licensed Annapurna Conservation Area guides familiar with tea-house pacing, seasonal snow lines, and village trails.",
    guideFocusNe: "अन्नपूर्ण क्षेत्रका टी-हाउस तालिका, मौसमी अवस्था र ग्रामीण पदमार्गबारे जानकार इजाजतप्राप्त गाइडहरू।",
    permitsNoteEn: "Treks in the Annapurna Conservation Area require ACAP (Annapurna Conservation Area Permit) and a TIMS card arranged prior to starting the trail.",
    permitsNoteNe: "अन्नपूर्ण संरक्षण क्षेत्रमा पदयात्रा सुरु गर्नुअघि ACAP अनुमति र TIMS कार्ड अनिवार्य हुन्छ।",
    faqs: [
      {
        qEn: "Which Annapurna route is best for a short trip?",
        qNe: "छोटो यात्राका लागि कुन अन्नपूर्ण मार्ग राम्रो हुन्छ?",
        aEn: "Ghorepani Poon Hill takes 4 to 5 days and offers sweeping sunrise views over Dhaulagiri and Annapurna without extreme altitude.",
        aNe: "घोरेपानी पुन हिल ४ देखि ५ दिनको सहज पदमार्ग हो जहाँबाट धौलागिरी र अन्नपूर्णको सुन्दर सूर्योदय देखिन्छ।",
      },
      {
        qEn: "Are teahouses available along Annapurna Base Camp?",
        qNe: "अन्नपूर्ण आधार शिविर मार्गमा बासको व्यवस्था कस्तो छ?",
        aEn: "Yes. Comfortable family-run teahouses operate along the full route, though peak season rooms fill quickly.",
        aNe: "हो। पूरा बाटोमा स्थानीय परिवारले चलाएका टी-हाउस उपलब्ध छन्, तर मुख्य सिजनमा अग्रिम व्यवस्थापन राम्रो हुन्छ।",
      },
      {
        qEn: "When do the rhododendron forests bloom?",
        qNe: "गुराँसको फूल फुल्ने उत्तम समय कुन हो?",
        aEn: "Late March through April transforms the lower and mid-elevation Annapurna hillsides with vibrant red and pink rhododendrons.",
        aNe: "चैत मध्य देखि वैशाखसम्म अन्नपूर्णका वनहरू राता र गुलाबी गुराँसले भरिन्छन्।",
      },
    ],
    mapX: 256,
    mapY: 112,
    featured: false,
  },
  {
    slug: "lumbini",
    nameEn: "Lumbini",
    nameNe: "लुम्बिनी",
    descEn: "The UNESCO birthplace of Siddhartha Gautama, with serene monastic gardens and ancient archaeology.",
    descNe: "युनेस्को विश्व सम्पदा बुद्धको जन्मस्थल, शान्त विहार उद्यान र प्राचीन पुरातत्व।",
    overviewEn:
      "Recognised as a UNESCO World Heritage Site, Lumbini welcomes pilgrims, historians, and peaceful travellers to the sacred garden of Maya Devi Temple, the Ashoka Pillar, and international monasteries representing Buddhist traditions from across the world.",
    overviewNe:
      "युनेस्को विश्व सम्पदा सूचीमा सूचीकृत लुम्बिनीमा मायादेवी मन्दिर, अशोक स्तम्भ र विश्वभरका बौद्ध परम्परा झल्काउने शान्त विहारहरू रहेका छन्। स्थानीय गाइडसँग घुम्दा प्राचीन इतिहास र पुरातत्वका तथ्य राम्ररी बुझ्न सकिन्छ।",
    imageUrl: "",
    bestSeasonEn: "Oct to Mar",
    bestSeasonNe: "असोज देखि चैत",
    tempRange: "13°C to 29°C",
    altitude: "150 m",
    highlightsEn: ["Maya Devi Temple & Ashoka Pillar", "International Monastic Zone", "Peaceful cycling paths"],
    highlightsNe: ["मायादेवी मन्दिर र अशोक स्तम्भ", "अन्तर्राष्ट्रिय विहार क्षेत्र", "शान्त साइकल मार्ग"],
    tripStylesEn: ["Sacred garden heritage walks", "Archaeological day tours", "Monastic zone cycling", "Kapilvastu regional excursions"],
    tripStylesNe: ["पवित्र उद्यान भ्रमण", "पुरातत्व एकदिने यात्रा", "विहार क्षेत्र साइकल यात्रा", "कपिलवस्तु क्षेत्रीय भ्रमण"],
    languagesEn: ["English", "Nepali", "Hindi", "Maithili"],
    languagesNe: ["English", "नेपाली", "हिन्दी", "मैथिली"],
    guideFocusEn: "Local heritage and pilgrimage guides versed in Buddhist history, archaeology, and peaceful regional itineraries.",
    guideFocusNe: "बौद्ध इतिहास, पुरातत्व र शान्त तीर्थयात्रा मार्गका जानकार स्थानीय सम्पदा गाइडहरू।",
    permitsNoteEn: "No trekking permit is required. Entry to the Maya Devi Sacred Garden carries a standard heritage admission fee payable at the entrance.",
    permitsNoteNe: "लुम्बिनीमा ट्रेकिङ अनुमति चाहिँदैन। मायादेवी पवित्र उद्यान प्रवेशका लागि सामान्य टिकट शुल्क लाग्छ।",
    faqs: [
      {
        qEn: "How much time should I spend in Lumbini?",
        qNe: "लुम्बिनी घुम्न कति समय छुट्याउनु पर्छ?",
        aEn: "One full day covers the Sacred Garden and major monasteries comfortably; two days lets you explore Kapilvastu and nearby sites without rushing.",
        aNe: "एक पूरा दिनमा पवित्र उद्यान र मुख्य विहारहरू घुम्न सकिन्छ। कपिलवस्तु समेत हेर्न दुई दिन राख्नु उपयुक्त हुन्छ।",
      },
      {
        qEn: "Can I cycle between monasteries in Lumbini?",
        qNe: "लुम्बिनीका विहार क्षेत्र घुम्न साइकल प्रयोग गर्न मिल्छ?",
        aEn: "Yes. The flat monastic zone is ideal for quiet cycling or hiring local electric rickshaws.",
        aNe: "मिल्छ। समतल विहार क्षेत्रमा साइकल वा स्थानीय ई-रिक्सामा शान्तिपूर्वक घुम्न सकिन्छ।",
      },
      {
        qEn: "When should I avoid extreme heat in Lumbini?",
        qNe: "लुम्बिनीमा धेरै गर्मी कहिले हुन्छ?",
        aEn: "April through June can be very hot in the Terai plains. October to March offers much cooler, comfortable days.",
        aNe: "वैशाख देखि असारसम्म तराईमा चर्को गर्मी हुन्छ। असोज देखि चैतसम्म मौसम शीतल र सहज रहन्छ।",
      },
    ],
    mapX: 224,
    mapY: 206,
    featured: false,
  },
];

export function getDestinationsWithCounts() {
  return DESTINATIONS.map((d) => ({ ...d, guidesCount: guideCountForDestination(d.slug) }));
}

export function getDestinationBySlug(slug: string): DestinationDetail | undefined {
  return DESTINATIONS.find((d) => d.slug === slug);
}
