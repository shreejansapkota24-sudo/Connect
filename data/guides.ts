/**
 * PREVIEW GUIDE DIRECTORY DATA
 * ───────────────────────────────────────────────────────────────────────────
 * Mock preview guides for the Connect demo. Every directory card and profile
 * shows a clear "Preview data" badge until live verified guides are connected.
 * See docs/UPDATING.md for replacing this with real guide profiles.
 */

export interface GuideReview {
  id: string;
  author: string;
  country: string;
  rating: number;
  date: string;
  textEn: string;
  textNe: string;
}

export interface GuideProfile {
  slug: string;
  name: string;
  initials: string;
  avatarBg: string;
  photoUrl: string;
  destinations: string[]; // destination slugs
  regionLabelEn: string;
  regionLabelNe: string;
  languages: string[];
  specialities: string[];
  specialitiesNe: string[];
  rating: number;
  reviewCount: number;
  experienceYears: number;
  priceMinNpr: number;
  priceMaxNpr: number;
  verified: boolean;
  badgesEn: string[];
  badgesNe: string[];
  bioEn: string;
  bioNe: string;
  sampleTrips: string[]; // trip slugs
  reviews: GuideReview[];
}

export const GUIDES: GuideProfile[] = [
  {
    slug: "dawa-sherpa",
    name: "Dawa Sherpa",
    initials: "DS",
    avatarBg: "#0F223D",
    photoUrl: "/images/everest.jpg",
    destinations: ["everest-region"],
    regionLabelEn: "Everest Region (Khumbu)",
    regionLabelNe: "सगरमाथा क्षेत्र (खुम्बु)",
    languages: ["English", "Nepali", "Sherpa", "Hindi"],
    specialities: ["High-Altitude Trekking", "Everest Base Camp", "Altitude Safety"],
    specialitiesNe: ["उच्च हिमाली ट्रेकिङ", "सगरमाथा आधार शिविर", "उचाइ सुरक्षा"],
    rating: 4.9,
    reviewCount: 28,
    experienceYears: 9,
    priceMinNpr: 4500,
    priceMaxNpr: 6500,
    verified: true,
    badgesEn: ["Government ID Checked", "Trekking Licence", "First-Aid Trained"],
    badgesNe: ["सरकारी परिचयपत्र प्रमाणित", "ट्रेकिङ इजाजतपत्र", "प्राथमिक उपचार तालिम"],
    bioEn: "Born in Namche Bazaar, Dawa has guided trekkers across the Khumbu valley for nine seasons with a focus on safe acclimatisation, Sherpa hospitality and unhurried pacing.",
    bioNe: "नाम्चे बजारमा जन्मिएका दावाले ९ सिजनदेखि सुरक्षित उचाइ अनुकूलन र शेर्पा आतिथ्यमा ध्यान दिँदै खुम्बु उपत्यकामा यात्रुलाई गाइड गर्दै आएका छन्।",
    sampleTrips: ["everest-base-camp"],
    reviews: [
      {
        id: "r1",
        author: "Lukas M.",
        country: "Austria",
        rating: 5,
        date: "2026-10",
        textEn: "Sample preview review: Calm, knowledgeable about altitude safety, and helped us adjust our itinerary smoothly.",
        textNe: "नमुना समीक्षा: शान्त स्वभाव, उचाइ सुरक्षामा दक्ष र यात्रा तालिका मिलाउन धेरै सहयोगी।",
      },
    ],
  },
  {
    slug: "anita-shrestha",
    name: "Anita Shrestha",
    initials: "AS",
    avatarBg: "#8B3507",
    photoUrl: "/images/kathmandu.jpg",
    destinations: ["kathmandu"],
    regionLabelEn: "Kathmandu Valley",
    regionLabelNe: "काठमाडौँ उपत्यका",
    languages: ["English", "Nepali", "Newari", "Japanese"],
    specialities: ["Cultural Heritage", "Food Walks", "Architecture"],
    specialitiesNe: ["सांस्कृतिक सम्पदा", "स्थानीय खाना यात्रा", "वास्तुकला"],
    rating: 5.0,
    reviewCount: 41,
    experienceYears: 7,
    priceMinNpr: 3200,
    priceMaxNpr: 4800,
    verified: true,
    badgesEn: ["Government ID Checked", "City Guide Licence", "Women-Friendly"],
    badgesNe: ["सरकारी परिचयपत्र प्रमाणित", "शहर गाइड इजाजतपत्र", "महिला-मैत्री"],
    bioEn: "Cultural historian and licensed Kathmandu Valley guide specializing in Patan and Bhaktapur courtyards, traditional Newari craftsmanship, and family-run eateries.",
    bioNe: "पाटन र भक्तपुरका प्राचीन चोक, नेवारी कलाकौशल र पारम्परिक स्थानीय परिकारमा विशेषज्ञता भएकी इजाजतप्राप्त काठमाडौँ उपत्यका गाइड।",
    sampleTrips: ["kathmandu-heritage-day"],
    reviews: [
      {
        id: "r2",
        author: "Hannah R.",
        country: "UK",
        rating: 5,
        date: "2026-11",
        textEn: "Sample preview review: Brought Patan's temples and workshops to life with stories we never would have read in a guidebook.",
        textNe: "नमुना समीक्षा: पाटनका मन्दिर र कलाकौशलका कथाहरू जीवन्त रूपमा सुनाउनुभयो।",
      },
    ],
  },
  {
    slug: "suman-gurung",
    name: "Suman Gurung",
    initials: "SG",
    avatarBg: "#1E4D40",
    photoUrl: "/images/pokhara.jpg",
    destinations: ["pokhara", "annapurna"],
    regionLabelEn: "Pokhara & Annapurna",
    regionLabelNe: "पोखरा र अन्नपूर्ण",
    languages: ["English", "Nepali", "Gurung", "Hindi"],
    specialities: ["Annapurna Treks", "Photography Routes", "Sunrise Hikes"],
    specialitiesNe: ["अन्नपूर्ण ट्रेक", "फोटोग्राफी मार्ग", "सूर्योदय पदयात्रा"],
    rating: 4.9,
    reviewCount: 34,
    experienceYears: 8,
    priceMinNpr: 3800,
    priceMaxNpr: 5500,
    verified: true,
    badgesEn: ["Government ID Checked", "Trekking Licence", "Wilderness First Aid"],
    badgesNe: ["सरकारी परिचयपत्र प्रमाणित", "ट्रेकिङ इजाजतपत्र", "वन्यजन्तु प्राथमिक उपचार"],
    bioEn: "Based in Lakeside Pokhara, Suman leads Annapurna Base Camp, Mardi Himal and Poon Hill treks as well as relaxed day hikes around Phewa Lake.",
    bioNe: "पोखरा लेकसाइडमा बस्ने सुमनले अन्नपूर्ण आधार शिविर, मर्दी हिमाल, पुन हिल ट्रेक तथा फेवाताल वरपरका एकदिने पदयात्रा नेतृत्व गर्छन्।",
    sampleTrips: ["annapurna-base-camp", "pokhara-adventure"],
    reviews: [
      {
        id: "r3",
        author: "Daniel T.",
        country: "Australia",
        rating: 5,
        date: "2026-10",
        textEn: "Sample preview review: Transparent pricing, great teahouse recommendations and zero pressure.",
        textNe: "नमुना समीक्षा: पारदर्शी मूल्य, उत्कृष्ट टिहाउस सिफारिस र सहज यात्रा।",
      },
    ],
  },
  {
    slug: "bikram-chaudhary",
    name: "Bikram Chaudhary",
    initials: "BC",
    avatarBg: "#3F5A2A",
    photoUrl: "/images/chitwan.jpg",
    destinations: ["chitwan"],
    regionLabelEn: "Chitwan National Park",
    regionLabelNe: "चितवन राष्ट्रिय निकुञ्ज",
    languages: ["English", "Nepali", "Tharu", "Hindi"],
    specialities: ["Wildlife Safari", "Birdwatching", "Tharu Culture"],
    specialitiesNe: ["वन्यजन्तु सफारी", "चरा अवलोकन", "थारु संस्कृति"],
    rating: 4.8,
    reviewCount: 22,
    experienceYears: 10,
    priceMinNpr: 3000,
    priceMaxNpr: 4500,
    verified: true,
    badgesEn: ["Government ID Checked", "Nature Guide Licence", "Conservation Partner"],
    badgesNe: ["सरकारी परिचयपत्र प्रमाणित", "प्रकृति गाइड इजाजतपत्र", "संरक्षण साझेदार"],
    bioEn: "Licensed Chitwan naturalist specializing in ethical foot safaris, canoe trips along the Rapti River, birdwatching and authentic Tharu village walks.",
    bioNe: "राप्ती नदीमा डुङ्गा यात्रा, नैतिक जंगल वाक, चरा अवलोकन र थारु गाउँ भ्रमणमा दक्ष इजाजतप्राप्त चितवन प्रकृति गाइड।",
    sampleTrips: ["chitwan-safari"],
    reviews: [
      {
        id: "r4",
        author: "Claire V.",
        country: "France",
        rating: 5,
        date: "2026-11",
        textEn: "Sample preview review: Spotted a one-horned rhino safely at dawn and learned so much about the buffer zone.",
        textNe: "नमुना समीक्षा: बिहानै सुरक्षित दूरीबाट एकसिंगे गैंडा देख्यौं र वन्यजन्तु संरक्षणबारे धेरै सिक्यौं।",
      },
    ],
  },
  {
    slug: "mingma-tamang",
    name: "Mingma Tamang",
    initials: "MT",
    avatarBg: "#263859",
    photoUrl: "/images/everest.jpg",
    destinations: ["everest-region"],
    regionLabelEn: "Everest & Gokyo Lakes",
    regionLabelNe: "सगरमाथा र गोक्यो ताल",
    languages: ["English", "Nepali", "Tamang"],
    specialities: ["High-Altitude Trekking", "Gokyo Lakes", "Small Groups"],
    specialitiesNe: ["उच्च हिमाली ट्रेकिङ", "गोक्यो ताल", "साना समूह"],
    rating: 4.9,
    reviewCount: 19,
    experienceYears: 6,
    priceMinNpr: 4200,
    priceMaxNpr: 6000,
    verified: true,
    badgesEn: ["Government ID Checked", "Trekking Licence"],
    badgesNe: ["सरकारी परिचयपत्र प्रमाणित", "ट्रेकिङ इजाजतपत्र"],
    bioEn: "Specializes in quieter Everest alternatives including Gokyo Lakes and Ama Dablam viewpoints for solo travellers and small groups.",
    bioNe: "एकल यात्रु र साना समूहका लागि गोक्यो ताल र आमा दब्लम दृश्यबिन्दु जस्ता शान्त खुम्बु मार्गका विशेषज्ञ।",
    sampleTrips: ["everest-base-camp"],
    reviews: [],
  },
  {
    slug: "prakash-pun",
    name: "Prakash Pun",
    initials: "PP",
    avatarBg: "#7A3E1D",
    photoUrl: "/images/about.jpg",
    destinations: ["annapurna"],
    regionLabelEn: "Annapurna & Ghorepani",
    regionLabelNe: "अन्नपूर्ण र घोरेपानी",
    languages: ["English", "Nepali", "Magar"],
    specialities: ["Annapurna Treks", "Village Homestays", "Family Treks"],
    specialitiesNe: ["अन्नपूर्ण ट्रेक", "गाउँ होमस्टे", "पारिवारिक ट्रेक"],
    rating: 4.8,
    reviewCount: 17,
    experienceYears: 6,
    priceMinNpr: 3500,
    priceMaxNpr: 5000,
    verified: true,
    badgesEn: ["Government ID Checked", "Trekking Licence"],
    badgesNe: ["सरकारी परिचयपत्र प्रमाणित", "ट्रेकिङ इजाजतपत्र"],
    bioEn: "From Myagdi near Ghorepani, Prakash designs accessible family-friendly treks and community homestay routes across the Annapurna foothills.",
    bioNe: "घोरेपानी नजिकैको म्याग्दीका प्रकाशले अन्नपूर्ण क्षेत्रमा पारिवारिक पदयात्रा र सामुदायिक होमस्टे मार्ग तयार गर्छन्।",
    sampleTrips: ["annapurna-base-camp"],
    reviews: [],
  },
  {
    slug: "roshani-shakya",
    name: "Roshani Shakya",
    initials: "RS",
    avatarBg: "#6B2D5C",
    photoUrl: "/images/kathmandu.jpg",
    destinations: ["kathmandu", "lumbini"],
    regionLabelEn: "Kathmandu & Lumbini",
    regionLabelNe: "काठमाडौँ र लुम्बिनी",
    languages: ["English", "Nepali", "Hindi"],
    specialities: ["Buddhist Heritage", "Cultural Heritage", "Pilgrimage Tours"],
    specialitiesNe: ["बौद्ध सम्पदा", "सांस्कृतिक सम्पदा", "तीर्थयात्रा टुर"],
    rating: 4.9,
    reviewCount: 25,
    experienceYears: 7,
    priceMinNpr: 3200,
    priceMaxNpr: 4600,
    verified: true,
    badgesEn: ["Government ID Checked", "Cultural Guide Licence", "Women-Friendly"],
    badgesNe: ["सरकारी परिचयपत्र प्रमाणित", "सांस्कृतिक गाइड इजाजतपत्र", "महिला-मैत्री"],
    bioEn: "Guides spiritual and heritage journeys connecting Boudhanath, Swayambhunath and the sacred gardens of Lumbini.",
    bioNe: "बौद्धनाथ, स्वयम्भूनाथ र पवित्र लुम्बिनी उद्यानलाई जोड्ने आध्यात्मिक तथा सम्पदा यात्राकी गाइड।",
    sampleTrips: ["kathmandu-heritage-day"],
    reviews: [],
  },
  {
    slug: "kiran-adhikari",
    name: "Kiran Adhikari",
    initials: "KA",
    avatarBg: "#1D4E89",
    photoUrl: "/images/pokhara.jpg",
    destinations: ["pokhara"],
    regionLabelEn: "Pokhara Valley",
    regionLabelNe: "पोखरा उपत्यका",
    languages: ["English", "Nepali", "German"],
    specialities: ["Day Hikes", "Adventure Logistics", "Photography Routes"],
    specialitiesNe: ["एकदिने पदयात्रा", "साहसिक यात्रा व्यवस्थापन", "फोटोग्राफी मार्ग"],
    rating: 4.8,
    reviewCount: 15,
    experienceYears: 5,
    priceMinNpr: 3000,
    priceMaxNpr: 4400,
    verified: true,
    badgesEn: ["Government ID Checked", "Local Guide"],
    badgesNe: ["सरकारी परिचयपत्र प्रमाणित", "स्थानीय गाइड"],
    bioEn: "Helps travellers combine Sarangkot sunrise hikes, World Peace Pagoda trails, lakeside boating and hidden viewpoints around Pokhara.",
    bioNe: "सराङकोट सूर्योदय, विश्व शान्ति स्तूप, तालमा डुङ्गा सयर र पोखरा वरपरका लुकेका दृश्यबिन्दु जोड्ने स्थानीय गाइड।",
    sampleTrips: ["pokhara-adventure"],
    reviews: [],
  },
];

export function guideCountForDestination(slug: string): number {
  return GUIDES.filter((g) => g.destinations.includes(slug)).length;
}

export function getGuideBySlug(slug: string): GuideProfile | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
