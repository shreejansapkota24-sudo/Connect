/**
 * SAMPLE NEPAL ITINERARIES (/trips & Trip Quiz)
 * All prices are stored in NPR and dynamically converted using config/site.ts currency rates.
 */

export interface TripItinerary {
  slug: string;
  destinationSlug: string;
  titleEn: string;
  titleNe: string;
  summaryEn: string;
  summaryNe: string;
  days: number;
  difficulty: "Easy" | "Moderate" | "Challenging";
  difficultyNe: string;
  bestSeasonEn: string;
  bestSeasonNe: string;
  priceMinNpr: number;
  priceMaxNpr: number;
  maxAltitude: string;
  imageUrl: string;
  permitsEn: string[];
  permitsNe: string[];
  highlightsEn: string[];
  highlightsNe: string[];
  tripStyle: "trekking" | "heritage" | "safari" | "adventure";
}

export const TRIPS: TripItinerary[] = [
  {
    slug: "everest-base-camp",
    destinationSlug: "everest-region",
    titleEn: "Everest Base Camp Classic",
    titleNe: "सगरमाथा आधार शिविर ट्रेक",
    summaryEn: "Walk from Lukla through Namche Bazaar and Tengboche Monastery to the foot of the world's highest peak with a verified Sherpa guide.",
    summaryNe: "लुक्लाबाट नाम्चे बजार र तेङ्बोचे गुम्बा हुँदै प्रमाणित शेर्पा गाइडसँग विश्वको सर्वोच्च शिखरको आधार शिविरसम्मको यात्रा।",
    days: 12,
    difficulty: "Challenging",
    difficultyNe: "कठिन",
    bestSeasonEn: "Mar–May & Oct–Nov",
    bestSeasonNe: "चैत–जेठ र असोज–मंसिर",
    priceMinNpr: 135000,
    priceMaxNpr: 185000,
    maxAltitude: "5,545 m (Kala Patthar)",
    imageUrl: "/images/everest.jpg",
    permitsEn: ["Sagarmatha National Park Entry Permit", "Khumbu Pasang Lhamu Rural Municipality Permit"],
    permitsNe: ["सगरमाथा राष्ट्रिय निकुञ्ज प्रवेश अनुमति", "खुम्बु पासाङ ल्हामु गाउँपालिका प्रवेश शुल्क"],
    highlightsEn: ["Namche Bazaar acclimatisation", "Tengboche Monastery", "Everest Base Camp & Kala Patthar sunrise"],
    highlightsNe: ["नाम्चे बजार उचाइ अनुकूलन", "तेङ्बोचे गुम्बा", "आधार शिविर र कालापत्थर सूर्योदय"],
    tripStyle: "trekking",
  },
  {
    slug: "annapurna-base-camp",
    destinationSlug: "annapurna",
    titleEn: "Annapurna Base Camp Sanctuary",
    titleNe: "अन्नपूर्ण आधार शिविर ट्रेक",
    summaryEn: "Journey through rhododendron forests, Gurung villages and terraced hills into the amphitheatre of Annapurna I and Machhapuchhre.",
    summaryNe: "गुराँसको जंगल, गुरुङ गाउँ र हरिया पहाड हुँदै अन्नपूर्ण र माछापुच्छ्रे हिमालको काखमा पुग्ने पदयात्रा।",
    days: 8,
    difficulty: "Moderate",
    difficultyNe: "मध्यम",
    bestSeasonEn: "Mar–May & Sep–Nov",
    bestSeasonNe: "चैत–जेठ र भदौ–मंसिर",
    priceMinNpr: 75000,
    priceMaxNpr: 110000,
    maxAltitude: "4,130 m (ABC)",
    imageUrl: "/images/about.jpg",
    permitsEn: ["ACAP (Annapurna Conservation Area Permit)", "TIMS Card"],
    permitsNe: ["अन्नपूर्ण संरक्षण क्षेत्र अनुमति (ACAP)", "टिम्स (TIMS) कार्ड"],
    highlightsEn: ["Chhomrong & Modi Khola valley", "Jhinu Danda hot springs", "360° Himalayan sanctuary views"],
    highlightsNe: ["छोम्रोङ र मोदी खोला उपत्यका", "झिनु डाँडा तातोपानी", "३६०° हिमाली दृश्य"],
    tripStyle: "trekking",
  },
  {
    slug: "kathmandu-heritage-day",
    destinationSlug: "kathmandu",
    titleEn: "Kathmandu Valley Living Heritage Day",
    titleNe: "काठमाडौँ उपत्यका जीवित सम्पदा यात्रा",
    summaryEn: "Explore Patan Durbar Square, Boudhanath Stupa, hidden courtyards and traditional Newari kitchens with a licensed local historian.",
    summaryNe: "इजाजतप्राप्त स्थानीय गाइडसँग पाटन दरबार स्क्वायर, बौद्धनाथ स्तूप, प्राचीन चोक र नेवारी परिकारको अनुभव।",
    days: 1,
    difficulty: "Easy",
    difficultyNe: "सजिलो",
    bestSeasonEn: "Year-round (best Oct–Apr)",
    bestSeasonNe: "वर्षैभरि (उत्तम असोज–वैशाख)",
    priceMinNpr: 5500,
    priceMaxNpr: 9500,
    maxAltitude: "1,400 m",
    imageUrl: "/images/kathmandu.jpg",
    permitsEn: ["Municipal Heritage Site Entry Tickets (paid at gates)"],
    permitsNe: ["सम्पदा क्षेत्र प्रवेश टिकट (द्वारमै उपलब्ध)"],
    highlightsEn: ["Patan artisan workshops", "Boudhanath kora & prayer wheels", "Authentic Newari lunch tasting"],
    highlightsNe: ["पाटन हस्तकला कार्यशाला", "बौद्धनाथ परिक्रमा", "मौलिक नेवारी खाना"],
    tripStyle: "heritage",
  },
  {
    slug: "chitwan-safari",
    destinationSlug: "chitwan",
    titleEn: "Chitwan Wildlife & Tharu Culture Safari",
    titleNe: "चितवन वन्यजन्तु र थारु संस्कृति सफारी",
    summaryEn: "Track one-horned rhinos, glide down the Rapti River by dugout canoe, and experience Tharu village hospitality with a licensed naturalist.",
    summaryNe: "इजाजतप्राप्त प्रकृति गाइडसँग एकसिंगे गैंडा अवलोकन, राप्ती नदीमा डुङ्गा सयर र थारु गाउँको आतिथ्य।",
    days: 3,
    difficulty: "Easy",
    difficultyNe: "सजिलो",
    bestSeasonEn: "Oct–Mar",
    bestSeasonNe: "असोज–चैत",
    priceMinNpr: 22000,
    priceMaxNpr: 34000,
    maxAltitude: "150 m",
    imageUrl: "/images/chitwan.jpg",
    permitsEn: ["Chitwan National Park Entry Permit"],
    permitsNe: ["चितवन राष्ट्रिय निकुञ्ज प्रवेश अनुमति"],
    highlightsEn: ["Sunrise jeep or walking safari", "Rapti River canoe & birding", "Tharu cultural evening"],
    highlightsNe: ["बिहानी जंगल सफारी", "राप्ती नदी डुङ्गा सयर र चरा अवलोकन", "थारु सांस्कृतिक साँझ"],
    tripStyle: "safari",
  },
  {
    slug: "pokhara-adventure",
    destinationSlug: "pokhara",
    titleEn: "Pokhara Lakes, Sunrise & Ridge Hikes",
    titleNe: "पोखरा ताल, सूर्योदय र पहाडी पदयात्रा",
    summaryEn: "Combine Sarangkot sunrise over the Annapurnas, Phewa Lake boating, World Peace Pagoda ridge walk and local lakeside dining.",
    summaryNe: "सराङकोटबाट अन्नपूर्ण सूर्योदय, फेवाताल डुङ्गा सयर, विश्व शान्ति स्तूप पदयात्रा र स्थानीय खाना।",
    days: 3,
    difficulty: "Easy",
    difficultyNe: "सजिलो",
    bestSeasonEn: "Sep–May",
    bestSeasonNe: "भदौ–जेठ",
    priceMinNpr: 18000,
    priceMaxNpr: 29000,
    maxAltitude: "1,600 m (Sarangkot)",
    imageUrl: "/images/pokhara.jpg",
    permitsEn: ["No trekking permit required for Pokhara Valley day hikes"],
    permitsNe: ["पोखरा उपत्यका एकदिने पदयात्राका लागि ट्रेकिङ अनुमति चाहिँदैन"],
    highlightsEn: ["Sarangkot Annapurna sunrise", "Phewa Lake & Peace Pagoda hike", "Old Bazaar & lakeside cafés"],
    highlightsNe: ["सराङकोट सूर्योदय", "फेवाताल र शान्ति स्तूप हाइक", "पुरानो बजार र लेकसाइड"],
    tripStyle: "adventure",
  },
];
