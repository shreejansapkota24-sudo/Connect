import { NextRequest, NextResponse } from "next/server";
import { cleanGeminiApiKey, getCandidateChatModels } from "@/lib/gemini-models";

export const dynamic = "force-dynamic";

type PlannerInput = {
  destination: string;
  days: number;
  budget: "budget" | "standard" | "comfort";
  difficulty: "easy" | "moderate" | "challenging";
  language: string;
  groupType: "solo" | "couple" | "family" | "group";
  locale: "en" | "ne";
};

export type PlannerDay = {
  day: number;
  title: string;
  summary: string;
  pace: string;
};

export type PlannerResult = {
  title: string;
  summary: string;
  destinationSlug: string;
  recommendedSpecialtySlug: string;
  recommendedSpecialtyName: string;
  bestSeason: string;
  permits: string[];
  safetyTips: string[];
  days: PlannerDay[];
  guideMatchNote: string;
  source: "ai" | "grounded-engine";
};

type DayTemplate = { titleEn: string; titleNe: string; sumEn: string; sumNe: string; paceEn: string; paceNe: string };

const DEST_TEMPLATES: Record<
  string,
  {
    nameEn: string;
    nameNe: string;
    slug: string;
    specialty: string;
    specEn: string;
    specNe: string;
    seasonEn: string;
    seasonNe: string;
    permitsEn: string[];
    permitsNe: string[];
    safetyEn: string[];
    safetyNe: string[];
    itinerary: DayTemplate[];
  }
> = {
  kathmandu: {
    nameEn: "Kathmandu Valley",
    nameNe: "काठमाडौँ उपत्यका",
    slug: "kathmandu",
    specialty: "cultural-heritage-guides",
    specEn: "Cultural & Heritage Guides",
    specNe: "सांस्कृतिक तथा सम्पदा गाइड",
    seasonEn: "October to April (dry, clear skies)",
    seasonNe: "असोज देखि वैशाख (सफा र सुक्खा मौसम)",
    permitsEn: ["Municipal heritage entry tickets (paid at Durbar Square / stupa gates)"],
    permitsNe: ["सम्पदा प्रवेश टिकट (दरबार स्क्वायर / स्तूप द्वारमा उपलब्ध)"],
    safetyEn: [
      "Carry modest attire covering shoulders and knees for temple visits.",
      "Keep valuables secured in crowded markets like Asan and Thamel.",
    ],
    safetyNe: [
      "मन्दिर र स्तूप भ्रमणमा शालीन पोशाक लगाउनुहोस्।",
      "असन र ठमेल जस्ता भीडभाड बजारमा व्यक्तिगत सामान सुरक्षित राख्नुहोस्।",
    ],
    itinerary: [
      {
        titleEn: "Old Kathmandu & Swayambhunath",
        titleNe: "पुरानो काठमाडौँ र स्वयम्भूनाथ",
        sumEn: "Walk through Asan spice market, Kathmandu Durbar Square courtyards, and climb to Swayambhunath for late afternoon valley views.",
        sumNe: "असन बजार, काठमाडौँ दरबार स्क्वायर हुँदै बेलुका स्वयम्भूनाथबाट उपत्यकाको दृश्य अवलोकन।",
        paceEn: "Easy walking",
        paceNe: "सहज पैदलयात्रा",
      },
      {
        titleEn: "Patan Artisan Heritage & Newari Food",
        titleNe: "पाटन हस्तकला र नेवारी परिकार",
        sumEn: "Explore Patan Durbar Square, bronze and woodcarving studios, and taste traditional Newari dishes with your local guide.",
        sumNe: "पाटन दरबार स्क्वायर, हस्तकला कार्यशाला र मौलिक नेवारी खानाको अनुभव।",
        paceEn: "Relaxed",
        paceNe: "आरामदायी",
      },
      {
        titleEn: "Bhaktapur & Boudhanath Stupa",
        titleNe: "भक्तपुर र बौद्धनाथ स्तूप",
        sumEn: "Spend the morning among Bhaktapur's brick alleys and pottery square, then unwind with evening kora around Boudhanath.",
        sumNe: "बिहान भक्तपुर दरबार र पोटरी स्क्वायर भ्रमण, साँझ बौद्धनाथ स्तूप परिक्रमा।",
        paceEn: "Easy to moderate",
        paceNe: "सहज",
      },
      {
        titleEn: "Nagarkot Ridge & Changu Narayan",
        titleNe: "नगरकोट र चाँगुनारायण",
        sumEn: "Catch early Himalayan views from Nagarkot and hike gently down toward ancient Changu Narayan Temple.",
        sumNe: "नगरकोटबाट बिहानी हिमाली दृश्य हेर्दै चाँगुनारायण मन्दिरतर्फ सहज पैदलयात्रा।",
        paceEn: "Moderate day hike",
        paceNe: "मध्यम हाइक",
      },
    ],
  },
  pokhara: {
    nameEn: "Pokhara",
    nameNe: "पोखरा",
    slug: "pokhara",
    specialty: "city-tour-guides",
    specEn: "City & Food Tour Guides",
    specNe: "शहर तथा खाद्य भ्रमण गाइड",
    seasonEn: "September to May (clear Annapurna views)",
    seasonNe: "भदौ देखि जेठ (सफा अन्नपूर्ण दृश्य)",
    permitsEn: ["No trekking permit required for Pokhara Valley day hikes"],
    permitsNe: ["पोखरा उपत्यका भित्रका एकदिने पदयात्रामा अनुमति चाहिँदैन"],
    safetyEn: [
      "Start sunrise walks early with a headlamp and light warm layer.",
      "Wear lifejackets when boating across Phewa Lake.",
    ],
    safetyNe: [
      "सूर्योदय पदयात्रामा टर्च र हल्का न्यानो ज्याकेट साथमा राख्नुहोस्।",
      "फेवातालमा डुङ्गा चढ्दा लाइफ ज्याकेट अनिवार्य लगाउनुहोस्।",
    ],
    itinerary: [
      {
        titleEn: "Phewa Lake & World Peace Pagoda",
        titleNe: "फेवाताल र विश्व शान्ति स्तूप",
        sumEn: "Cross Phewa Lake by wooden boat and hike through quiet forest paths to the Peace Pagoda overlooking the city.",
        sumNe: "फेवाताल पार गरी शान्त वनको बाटो हुँदै विश्व शान्ति स्तूपसम्म पदयात्रा।",
        paceEn: "Easy ridge walk",
        paceNe: "सहज हाइक",
      },
      {
        titleEn: "Sarangkot Sunrise & Old Bazaar",
        titleNe: "सराङकोट सूर्योदय र पुरानो बजार",
        sumEn: "Watch first light hit Machhapuchhre from Sarangkot, then explore Pokhara's historic Newari bazaar and lakeside cafés.",
        sumNe: "सराङकोटबाट माछापुच्छ्रे सूर्योदय, त्यसपछि पुरानो बजार र लेकसाइड भ्रमण।",
        paceEn: "Relaxed",
        paceNe: "आरामदायी",
      },
      {
        titleEn: "Australian Camp Panoramic Day Trek",
        titleNe: "अष्ट्रेलियन क्याम्प एकदिने पदयात्रा",
        sumEn: "Drive to Kande and walk up through terraced farms to Australian Camp for sweeping Annapurna panoramas.",
        sumNe: "काँडेबाट सुरु गरी हरिया पहाड हुँदै अष्ट्रेलियन क्याम्पबाट हिमाली दृश्य अवलोकन।",
        paceEn: "Moderate",
        paceNe: "मध्यम",
      },
    ],
  },
  chitwan: {
    nameEn: "Chitwan",
    nameNe: "चितवन",
    slug: "chitwan",
    specialty: "wildlife-safari-guides",
    specEn: "Wildlife & Safari Naturalists",
    specNe: "वन्यजन्तु तथा सफारी गाइड",
    seasonEn: "October to March (cool, dry, best rhino sightings)",
    seasonNe: "असोज देखि चैत (शीतल र सुक्खा मौसम)",
    permitsEn: ["Chitwan National Park Entry Permit (arranged with your naturalist)"],
    permitsNe: ["चितवन राष्ट्रिय निकुञ्ज प्रवेश अनुमति"],
    safetyEn: [
      "Always follow your licensed naturalist's instructions and keep distance from wildlife.",
      "Wear neutral earthy clothing and avoid strong perfumes on safari.",
    ],
    safetyNe: [
      "इजाजतप्राप्त प्रकृति गाइडको निर्देशन सधैं पालना गर्नुहोस् र वन्यजन्तुबाट सुरक्षित दूरी राख्नुहोस्।",
      "खैरो वा हरियो रङका लुगा लगाउनुहोस्।",
    ],
    itinerary: [
      {
        titleEn: "Arrival, River Sunset & Tharu Evening",
        titleNe: "आगमन, नदी सूर्यास्त र थारु साँझ",
        sumEn: "Settle near Sauraha, enjoy a calm walk along the Rapti Riverbank, and learn about Tharu community traditions.",
        sumNe: "सौराहामा बसाइ, राप्ती किनारमा सूर्यास्त अवलोकन र थारु सांस्कृतिक कार्यक्रम।",
        paceEn: "Easy",
        paceNe: "सहज",
      },
      {
        titleEn: "Sunrise Canoe & Guided Jungle Safari",
        titleNe: "बिहानी डुङ्गा सयर र जंगल सफारी",
        sumEn: "Glide quietly down the Rapti River at dawn spotting gharials and birds, followed by a guided jeep or buffer-zone walking safari.",
        sumNe: "बिहान राप्तीमा डुङ्गा सयर गरी घडियाल र चरा हेर्दै दिउँसो जंगल सफारी।",
        paceEn: "Moderate",
        paceNe: "मध्यम",
      },
      {
        titleEn: "Community Forest Birding & Departure",
        titleNe: "सामुदायिक वन चरा अवलोकन र प्रस्थान",
        sumEn: "Take an early morning birdwatching walk along the community forest trail before heading back.",
        sumNe: "बिहान सामुदायिक वनमा चरा अवलोकन गरी यात्रा समापन।",
        paceEn: "Easy",
        paceNe: "सहज",
      },
    ],
  },
  "everest-region": {
    nameEn: "Everest Region (Khumbu)",
    nameNe: "सगरमाथा क्षेत्र (खुम्बु)",
    slug: "everest-region",
    specialty: "trekking-guides",
    specEn: "Himalayan Trekking Guides",
    specNe: "हिमाली ट्रेकिङ गाइड",
    seasonEn: "March to May and October to November",
    seasonNe: "चैत देखि जेठ र असोज देखि मंसिर",
    permitsEn: ["Sagarmatha National Park Entry Permit", "Khumbu Pasang Lhamu Rural Municipality Permit"],
    permitsNe: ["सगरमाथा राष्ट्रिय निकुञ्ज प्रवेश अनुमति", "खुम्बु पासाङ ल्हामु गाउँपालिका प्रवेश शुल्क"],
    safetyEn: [
      "Schedule proper acclimatisation rest days above 3,000 m and never rush altitude gains.",
      "Carry personal travel insurance covering high-altitude evacuation.",
    ],
    safetyNe: [
      "३,००० मिटरमाथि अनिवार्य अनुकूलन आराम दिन राख्नुहोस् र छिटो उचाइ नचढ्नुहोस्।",
      "उच्च उचाइ उद्धार समेट्ने व्यक्तिगत यात्रा बीमा सुनिश्चित गर्नुहोस्।",
    ],
    itinerary: [
      { titleEn: "Lukla Arrival & Phakding", titleNe: "लुक्ला आगमन र फाकदिङ", sumEn: "Fly into Lukla and trek gently alongside the Dudh Koshi river to Phakding.", sumNe: "लुक्ला उडानपछि दूधकोशी किनार हुँदै फाकदिङसम्म सहज हिँडाइ।", paceEn: "Moderate", paceNe: "मध्यम" },
      { titleEn: "Ascend to Namche Bazaar", titleNe: "नाम्चे बजार उकालो", sumEn: "Cross iconic suspension bridges and climb through pine woods into the Sherpa hub of Namche.", sumNe: "झोलुङ्गे पुल पार गरी नाम्चे बजार पुग्ने।", paceEn: "Challenging", paceNe: "कठिन" },
      { titleEn: "Namche Acclimatisation Hike", titleNe: "नाम्चे अनुकूलन दिन", sumEn: "Walk up toward Everest View Hotel and Khumjung village to acclimatise gently.", sumNe: "एभरेस्ट भ्यू होटल र खुम्जुङ गाउँसम्म अनुकूलन पैदलयात्रा।", paceEn: "Moderate", paceNe: "मध्यम" },
      { titleEn: "Tengboche Monastery", titleNe: "तेङ्बोचे गुम्बा", sumEn: "Follow panoramic high trails beneath Ama Dablam to Tengboche Monastery.", sumNe: "आमा दब्लमको दृश्य हेर्दै तेङ्बोचे गुम्बा पुग्ने।", paceEn: "Moderate to challenging", paceNe: "मध्यम" },
      { titleEn: "Dingboche Valley Acclimatisation", titleNe: "दिङ्बोचे अनुकूलन बसाइ", sumEn: "Continue higher into the Imja Valley with a scheduled rest day to help your body adapt.", sumNe: "इम्जा उपत्यका हुँदै दिङ्बोचेमा उचाइ अनुकूलन।", paceEn: "Steady", paceNe: "सन्तुलित" },
      { titleEn: "Lobuche & Everest Base Camp Push", titleNe: "लोबुचे र सगरमाथा आधार शिविर", sumEn: "Trek along glacial moraines via Gorakshep to Everest Base Camp and Kala Patthar viewpoint.", sumNe: "गोरक्शेप हुँदै सगरमाथा आधार शिविर र कालापत्थर सूर्योदय।", paceEn: "Challenging", paceNe: "कठिन" },
    ],
  },
  annapurna: {
    nameEn: "Annapurna Region",
    nameNe: "अन्नपूर्ण क्षेत्र",
    slug: "annapurna",
    specialty: "trekking-guides",
    specEn: "Himalayan Trekking Guides",
    specNe: "हिमाली ट्रेकिङ गाइड",
    seasonEn: "March to May and September to November",
    seasonNe: "चैत देखि जेठ र भदौ देखि मंसिर",
    permitsEn: ["ACAP (Annapurna Conservation Area Permit)", "TIMS Card"],
    permitsNe: ["अन्नपूर्ण संरक्षण क्षेत्र अनुमति (ACAP)", "टिम्स (TIMS) कार्ड"],
    safetyEn: [
      "Check seasonal snow and landslide advisories with your local guide before departing Pokhara.",
      "Pack layered clothing for warm valley afternoons and freezing alpine nights.",
    ],
    safetyNe: [
      "पोखराबाट हिँड्नुअघि मौसमी र बाटोको अवस्था गाइडसँग जाँच गर्नुहोस्।",
      "तह-तहका न्यानो र वाटरप्रुफ लुगा अनिवार्य राख्नुहोस्।",
    ],
    itinerary: [
      { titleEn: "Pokhara to Ghandruk or Ulleri", titleNe: "पोखराबाट घान्द्रुक वा उल्लेरी", sumEn: "Drive toward the trailhead and hike through stone-paved Gurung villages.", sumNe: "गुरुङ गाउँ र ढुङ्गाको बाटो हुँदै पदयात्रा सुरु।", paceEn: "Moderate", paceNe: "मध्यम" },
      { titleEn: "Rhododendron Forest to Ghorepani", titleNe: "गुराँस वन हुँदै घोरेपानी", sumEn: "Ascend gradually beneath oak and rhododendron canopies to Ghorepani ridge.", sumNe: "गुराँसको वन हुँदै घोरेपानी डाँडामा बास।", paceEn: "Moderate", paceNe: "मध्यम" },
      { titleEn: "Poon Hill Sunrise & Chhomrong", titleNe: "पुन हिल सूर्योदय र छोम्रोङ", sumEn: "Catch golden sunrise over Dhaulagiri and Annapurna, then wind toward Chhomrong village.", sumNe: "पुन हिलबाट सूर्योदय हेर्दै छोम्रोङतर्फ यात्रा।", paceEn: "Moderate to challenging", paceNe: "मध्यम" },
      { titleEn: "Modi Khola Valley to Sanctuary", titleNe: "मोदी खोला हुँदै आधार शिविर", sumEn: "Follow bamboo forests up to Machhapuchhre Base Camp and Annapurna Base Camp.", sumNe: "माछापुच्छ्रे आधार शिविर हुँदै अन्नपूर्ण आधार शिविर।", paceEn: "Challenging", paceNe: "कठिन" },
    ],
  },
  lumbini: {
    nameEn: "Lumbini",
    nameNe: "लुम्बिनी",
    slug: "lumbini",
    specialty: "cultural-heritage-guides",
    specEn: "Cultural & Heritage Guides",
    specNe: "सांस्कृतिक तथा सम्पदा गाइड",
    seasonEn: "October to March (cooler Terai climate)",
    seasonNe: "असोज देखि चैत (शीतल मौसम)",
    permitsEn: ["Sacred Garden entry ticket (no trekking permit required)"],
    permitsNe: ["मायादेवी पवित्र उद्यान प्रवेश टिकट"],
    safetyEn: [
      "Carry water, sunhat, and light breathable clothing in the plains.",
      "Observe quiet meditation etiquette inside monastic grounds.",
    ],
    safetyNe: [
      "पानी, टोपी र हल्का सुती कपडा साथमा राख्नुहोस्।",
      "विहार क्षेत्रभित्र शान्त र मर्यादित व्यवहार गर्नुहोस्।",
    ],
    itinerary: [
      { titleEn: "Maya Devi Temple & Sacred Garden", titleNe: "मायादेवी मन्दिर र पवित्र उद्यान", sumEn: "Visit the birthplace marker, Ashoka Pillar, and Puskarini Sacred Pond with historical context.", sumNe: "मायादेवी मन्दिर, अशोक स्तम्भ र पुष्करिणी पोखरीको ऐतिहासिक भ्रमण।", paceEn: "Easy", paceNe: "सहज" },
      { titleEn: "International Monastic Zone", titleNe: "अन्तर्राष्ट्रिय विहार क्षेत्र", sumEn: "Cycle or ride gently past monasteries representing global Buddhist architecture and peace parks.", sumNe: "विश्वभरका बौद्ध विहार र शान्ति उद्यानको भ्रमण।", paceEn: "Easy", paceNe: "सहज" },
      { titleEn: "Kapilvastu Heritage Excursion", titleNe: "कपिलवस्तु सम्पदा यात्रा", sumEn: "Take a calm regional day trip to Tilaurakot archaeological ruins and nearby historic villages.", sumNe: "तिलौराकोट पुरातत्व क्षेत्र र वरपरका ऐतिहासिक स्थानको भ्रमण।", paceEn: "Relaxed", paceNe: "आरामदायी" },
    ],
  },
};

function buildGroundedPlan(input: PlannerInput): PlannerResult {
  const isNe = input.locale === "ne";
  const key = input.destination === "kathmandu-pokhara" ? "kathmandu" : input.destination in DEST_TEMPLATES ? input.destination : "kathmandu";
  const base = DEST_TEMPLATES[key];
  const secondary = input.destination === "kathmandu-pokhara" ? DEST_TEMPLATES.pokhara : null;
  const totalDays = Math.max(1, Math.min(14, Math.round(input.days || 3)));

  // Adjust specialty cleanly for families when not high-altitude trekking
  const useFamily =
    input.groupType === "family" && !["everest-region", "annapurna"].includes(base.slug);

  const recommendedSpecialtySlug = useFamily ? "family-friendly-guides" : base.specialty;
  const recommendedSpecialtyName = useFamily
    ? isNe
      ? "पारिवारिक यात्रा गाइड"
      : "Family-Friendly Local Guides"
    : isNe
      ? base.specNe
      : base.specEn;

  const pool: DayTemplate[] = secondary
    ? [...base.itinerary.slice(0, 2), ...secondary.itinerary]
    : [...base.itinerary];

  const days: PlannerDay[] = [];
  for (let d = 1; d <= totalDays; d++) {
    if (d <= pool.length) {
      const t = pool[d - 1];
      days.push({
        day: d,
        title: isNe ? t.titleNe : t.titleEn,
        summary: isNe ? t.sumNe : t.sumEn,
        pace: isNe ? t.paceNe : t.paceEn,
      });
    } else if (d === totalDays) {
      days.push({
        day: d,
        title: isNe ? "स्थानीय बजार र प्रस्थान" : "Local farewell & departure",
        summary: isNe
          ? "बिहान आरामले स्थानीय चिया र सम्झनाका सामान किन्दै यात्रा समापन।"
          : "Enjoy a relaxed morning coffee, pick up local crafts, and prepare for onward travel.",
        pace: isNe ? "सजिलो" : "Easy",
      });
    } else {
      days.push({
        day: d,
        title: isNe ? `थप अन्वेषण दिन ${d}` : `Flexible local exploration day`,
        summary: isNe
          ? `गाइडसँग मिलेर ${base.nameNe} वरपरका शान्त मार्ग, गाउँ वा सांस्कृतिक अनुभव थप्नुहोस्।`
          : `Use this buffer day with your local guide for quieter trails, acclimatisation rest, or cultural visits around ${base.nameEn}.`,
        pace: input.difficulty === "easy" ? (isNe ? "सजिलो" : "Easy") : isNe ? "लचिलो" : "Flexible",
      });
    }
  }

  const destLabel = secondary
    ? isNe
      ? "काठमाडौँ र पोखरा"
      : "Kathmandu & Pokhara"
    : isNe
      ? base.nameNe
      : base.nameEn;

  return {
    title: isNe ? `${totalDays} दिनको ${destLabel} यात्रा मस्यौदा` : `${totalDays}-Day ${destLabel} Draft Itinerary`,
    summary: isNe
      ? `${input.language} बोल्ने प्रमाणित गाइडसँग ${input.groupType} यात्राका लागि तयार गरिएको मस्यौदा (${input.budget} शैली, ${input.difficulty} स्तर)।`
      : `A draft ${input.difficulty} itinerary tailored for a ${input.groupType} trip (${input.budget} style) with a ${input.language}-speaking verified local guide.`,
    destinationSlug: base.slug,
    recommendedSpecialtySlug,
    recommendedSpecialtyName,
    bestSeason: isNe ? base.seasonNe : base.seasonEn,
    permits: isNe ? base.permitsNe : base.permitsEn,
    safetyTips: isNe ? base.safetyNe : base.safetyEn,
    days,
    guideMatchNote: isNe
      ? `Connect User एप लन्च भएपछि ${input.language} बोल्ने प्रमाणित ${recommendedSpecialtyName} सँग च्याट गरी यो मस्यौदा अनुसार उचित मूल्य तय गर्न सक्नुहुन्छ।`
      : `Once Connect User launches, share this draft itinerary with a verified ${input.language}-speaking specialist under ${recommendedSpecialtyName} to refine pacing and agree a direct fair price.`,
    source: "grounded-engine",
  };
}

export async function POST(req: NextRequest) {
  try {
    const raw = (await req.json()) as Partial<PlannerInput>;
    const input: PlannerInput = {
      destination: typeof raw.destination === "string" ? raw.destination : "kathmandu",
      days: Number(raw.days) || 3,
      budget: raw.budget === "budget" || raw.budget === "comfort" ? raw.budget : "standard",
      difficulty: raw.difficulty === "moderate" || raw.difficulty === "challenging" ? raw.difficulty : "easy",
      language: typeof raw.language === "string" && raw.language.trim() ? raw.language.trim().slice(0, 40) : "English",
      groupType:
        raw.groupType === "solo" || raw.groupType === "couple" || raw.groupType === "family" || raw.groupType === "group"
          ? raw.groupType
          : "couple",
      locale: raw.locale === "ne" ? "ne" : "en",
    };

    const plan = buildGroundedPlan(input);
    const geminiKey = cleanGeminiApiKey(process.env.GEMINI_API_KEY);
    const claudeKey = cleanGeminiApiKey(process.env.ANTHROPIC_API_KEY);

    if (geminiKey || claudeKey) {
      const prompt = `Create a practical, realistic ${input.days}-day Nepal draft itinerary as strict JSON only (no markdown fences) for: destination=${input.destination}, difficulty=${input.difficulty}, budget=${input.budget}, preferredGuideLanguage=${input.language}, groupType=${input.groupType}, responseLanguage=${input.locale === "ne" ? "Nepali (Devanagari)" : "English"}.
Never invent payment methods, fake prices, or fake booking statuses.
Use this exact JSON schema:
{"title":string,"summary":string,"days":[{"day":number,"title":string,"summary":string,"pace":string}]}`;

      try {
        let rawText = "";
        if (claudeKey) {
          const r = await fetch("https://api.anthropic.com/v1/messages", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": claudeKey,
              "anthropic-version": "2023-06-01",
            },
            body: JSON.stringify({
              model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest",
              max_tokens: 900,
              temperature: 0.4,
              messages: [{ role: "user", content: prompt }],
            }),
            signal: AbortSignal.timeout(15000),
          });
          if (r.ok) {
            const j = (await r.json()) as { content?: { text?: string }[] };
            rawText = j.content?.[0]?.text || "";
          }
        } else if (geminiKey) {
          const primaryModel = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
          const initialModels = Array.from(
            new Set([primaryModel, "gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash", "gemini-flash-latest"]),
          );
          const tried = new Set<string>();
          let authFailed = false;

          const tryPlannerModels = async (models: string[]) => {
            for (const model of models) {
              if (!model || tried.has(model) || tried.size >= 6) continue;
              tried.add(model);
              const r = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": geminiKey,
                  },
                  body: JSON.stringify({
                    contents: [{ role: "user", parts: [{ text: prompt }] }],
                    generationConfig: { temperature: 0.4, maxOutputTokens: 900, responseMimeType: "application/json" },
                  }),
                  signal: AbortSignal.timeout(15000),
                },
              );
              if (r.ok) {
                const j = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
                rawText = j.candidates?.[0]?.content?.parts?.[0]?.text || "";
                return;
              }
              if (r.status === 401 || r.status === 403) {
                authFailed = true;
                return;
              }
              if (r.status !== 404 && r.status !== 429) {
                return;
              }
            }
          };

          await tryPlannerModels(initialModels);
          if (!rawText && !authFailed && tried.size < 6) {
            const discovered = await getCandidateChatModels(geminiKey, primaryModel);
            await tryPlannerModels(discovered);
          }
        }

        const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
        if (cleaned) {
          const parsed = JSON.parse(cleaned) as { title?: string; summary?: string; days?: PlannerDay[] };
          if (parsed.title && Array.isArray(parsed.days) && parsed.days.length > 0) {
            return NextResponse.json({
              ...plan,
              title: parsed.title,
              summary: parsed.summary || plan.summary,
              days: parsed.days.slice(0, 14),
              source: "ai",
            });
          }
        }
      } catch {
        // Fall back smoothly to deterministic Nepal itinerary engine
      }
    }

    return NextResponse.json(plan);
  } catch {
    return NextResponse.json({ error: "Unable to generate itinerary right now." }, { status: 400 });
  }
}
