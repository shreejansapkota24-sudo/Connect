import { getDestinations, getFaqCategories, getSponsors, getTestimonials, type DestinationData, type FaqCategoryData, type TestimonialData } from "./data";
import { SEED_DESTINATIONS, SEED_FAQ_CATEGORIES, SEED_FAQS } from "./seed-data";

const fallbackDestinations: DestinationData[] = SEED_DESTINATIONS.map((d) => ({ id: d.slug, ...d, featured: true }));

const fallbackTestimonials: TestimonialData[] = [
  {
    id: "t-1",
    name: "Elena K.",
    roleEn: "Trekker · Pokhara & Annapurna",
    roleNe: "ट्रेकर · पोखरा र अन्नपूर्ण",
    quoteEn: "Finding a verified local guide before landing in Kathmandu made our entire trek effortless. We planned the route in chat and agreed a fair price upfront.",
    quoteNe: "काठमाडौँ पुग्नु अघि नै प्रमाणित स्थानीय गाइड भेट्टाउँदा हाम्रो सम्पूर्ण ट्रेक सहज भयो। च्याटमै मार्ग योजना र उचित मूल्य सहमति भयो।",
    kind: "TOURIST",
    rating: 5,
  },
  {
    id: "t-2",
    name: "Pemba Sherpa",
    roleEn: "Licensed Trekking Guide · Khumbu",
    roleNe: "इजाजतप्राप्त ट्रेकिङ गाइड · खुम्बु",
    quoteEn: "Connect lets me set my own prices and talk directly with travellers. Having verified profiles gives both guests and guides real peace of mind.",
    quoteNe: "Connect ले मलाई आफ्नै मूल्य तोक्न र यात्रुसँग सिधै कुरा गर्न दिन्छ। प्रमाणित प्रोफाइलले पाहुना र गाइड दुवैलाई ढुक्क बनाउँछ।",
    kind: "GUIDE",
    rating: 5,
  },
  {
    id: "t-3",
    name: "Aarav M.",
    roleEn: "Heritage Traveller · Kathmandu & Chitwan",
    roleNe: "सम्पदा यात्रु · काठमाडौँ र चितवन",
    quoteEn: "Our local guide showed us hidden courtyards in Patan we would never have found on our own. Smooth booking and super helpful support.",
    quoteNe: "हाम्रो स्थानीय गाइडले पाटनका यस्ता लुकेका चोकहरू देखाउनुभयो जुन हामी एक्लै कहिल्यै भेट्टाउने थिएनौं। सहज बुकिङ र उत्कृष्ट सहयोग।",
    kind: "TOURIST",
    rating: 5,
  },
];

const fallbackFaqs: FaqCategoryData[] = SEED_FAQ_CATEGORIES.map((c) => ({
  id: c.slug,
  slug: c.slug,
  nameEn: c.nameEn,
  nameNe: c.nameNe,
  faqs: SEED_FAQS.filter((f) => f.cat === c.slug).map((f, i) => ({ id: `${c.slug}-${i}`, categoryId: c.slug, questionEn: f.qEn, questionNe: f.qNe, answerEn: f.aEn, answerNe: f.aNe, featured: f.featured })),
}));

/** Public content lists. If the database is unreachable the site still renders with the starter content. */
export async function loadPublic() {
  const [destinations, sponsors, testimonials, faqs] = await Promise.all([
    getDestinations().catch(() => fallbackDestinations),
    getSponsors().catch(() => []),
    getTestimonials().catch(() => fallbackTestimonials),
    getFaqCategories().catch(() => fallbackFaqs),
  ]);
  return { destinations, sponsors, testimonials, faqs };
}
