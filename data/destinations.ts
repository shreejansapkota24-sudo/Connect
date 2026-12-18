import { guideCountForDestination } from "./guides";

/**
 * UNIFIED DESTINATION DATA
 * Single source of truth for /destinations, Homepage cards, Trip Finder, and the SVG Nepal Map.
 * Guide counts are computed directly from data/guides.ts so numbers never contradict each other.
 */

export interface DestinationDetail {
  slug: string;
  nameEn: string;
  nameNe: string;
  descEn: string;
  descNe: string;
  imageUrl: string;
  bestSeasonEn: string;
  bestSeasonNe: string;
  tempRange: string;
  altitude: string;
  highlightsEn: string[];
  highlightsNe: string[];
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
    imageUrl: "/images/kathmandu.jpg",
    bestSeasonEn: "Oct–Apr (dry & crisp)",
    bestSeasonNe: "असोज–वैशाख (सफा र सुक्खा)",
    tempRange: "10°C – 26°C",
    altitude: "1,400 m",
    highlightsEn: ["Boudhanath & Swayambhunath", "Patan & Bhaktapur Durbar Squares", "Local food & heritage alleys"],
    highlightsNe: ["बौद्धनाथ र स्वयम्भूनाथ", "पाटन र भक्तपुर दरबार स्क्वायर", "स्थानीय परिकार र सम्पदा गल्ली"],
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
    imageUrl: "/images/pokhara.jpg",
    bestSeasonEn: "Sep–May (clear peaks)",
    bestSeasonNe: "भदौ–जेठ (सफा हिमाल)",
    tempRange: "12°C – 28°C",
    altitude: "822 m",
    highlightsEn: ["Phewa Lake & Tal Barahi", "Sarangkot sunrise ridge", "World Peace Pagoda trail"],
    highlightsNe: ["फेवाताल र ताल बाराही", "सराङकोट सूर्योदय", "विश्व शान्ति स्तूप पदमार्ग"],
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
    imageUrl: "/images/chitwan.jpg",
    bestSeasonEn: "Oct–Mar (cool & dry)",
    bestSeasonNe: "असोज–चैत (शीतल र सुक्खा)",
    tempRange: "14°C – 30°C",
    altitude: "150 m",
    highlightsEn: ["One-horned rhino spotting", "Rapti River sunrise canoe", "Tharu village & nature walks"],
    highlightsNe: ["एकसिंगे गैंडा अवलोकन", "राप्ती नदी बिहानी डुङ्गा सयर", "थारु गाउँ र प्रकृति यात्रा"],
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
    imageUrl: "/images/everest.jpg",
    bestSeasonEn: "Mar–May & Oct–Nov",
    bestSeasonNe: "चैत–जेठ र असोज–मंसिर",
    tempRange: "-10°C – 14°C",
    altitude: "2,860 – 5,545 m",
    highlightsEn: ["Namche Bazaar & Tengboche", "Everest Base Camp & Kala Patthar", "Gokyo turquoise lakes"],
    highlightsNe: ["नाम्चे बजार र तेङ्बोचे", "आधार शिविर र कालापत्थर", "गोक्यो ताल"],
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
    imageUrl: "/images/about.jpg",
    bestSeasonEn: "Mar–May & Sep–Nov",
    bestSeasonNe: "चैत–जेठ र भदौ–मंसिर",
    tempRange: "-4°C – 20°C",
    altitude: "1,100 – 4,130 m",
    highlightsEn: ["Annapurna Base Camp", "Poon Hill & Mardi Himal", "Gurung & Magar homestays"],
    highlightsNe: ["अन्नपूर्ण आधार शिविर", "पुन हिल र मर्दी हिमाल", "गुरुङ र मगर होमस्टे"],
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
    imageUrl: "",
    bestSeasonEn: "Oct–Mar",
    bestSeasonNe: "असोज–चैत",
    tempRange: "13°C – 29°C",
    altitude: "150 m",
    highlightsEn: ["Maya Devi Temple & Ashoka Pillar", "International Monastic Zone", "Peaceful cycling paths"],
    highlightsNe: ["मायादेवी मन्दिर र अशोक स्तम्भ", "अन्तर्राष्ट्रिय विहार क्षेत्र", "शान्त साइकल मार्ग"],
    mapX: 224,
    mapY: 206,
    featured: false,
  },
];

export function getDestinationsWithCounts() {
  return DESTINATIONS.map((d) => ({ ...d, guidesCount: guideCountForDestination(d.slug) }));
}
