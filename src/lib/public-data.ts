import { hasDb } from "./db";
import { getDestinations, getFaqCategories, getPosts, getSponsors, getTestimonials, type DestinationData, type FaqCategoryData, type PostData, type TestimonialData } from "./data";
import { SEED_FAQ_CATEGORIES, SEED_FAQS } from "./seed-data";
import { getDestinationsWithCounts } from "@/data/destinations";
import { STARTER_POSTS } from "@/data/blog";

const fallbackDestinations: DestinationData[] = getDestinationsWithCounts().map((d) => ({
  id: d.slug,
  slug: d.slug,
  nameEn: d.nameEn,
  nameNe: d.nameNe,
  descEn: d.descEn,
  descNe: d.descNe,
  imageUrl: d.imageUrl,
  guidesCount: d.guidesCount,
  featured: d.featured,
}));

/** Distinct beta sample personas (never reusing names from data/guides.ts or AppShowcase). */
const fallbackTestimonials: TestimonialData[] = [
  {
    id: "t-1",
    name: "Maya L.",
    roleEn: "Sample feedback (beta) | Traveller",
    roleNe: "नमुना अनुभव (बेटा) | यात्रु",
    quoteEn: "Being able to check verified local guides and plan our Kathmandu days before landing takes all the stress out of arriving.",
    quoteNe: "काठमाडौँ आइपुग्नुअघि नै प्रमाणित स्थानीय गाइड हेरेर यात्राको योजना मिलाउन पाउँदा धेरै ढुक्क लाग्छ।",
    kind: "TOURIST",
    rating: 5,
  },
  {
    id: "t-2",
    name: "Suresh Rai",
    roleEn: "Sample feedback (beta) | Licensed Guide",
    roleNe: "नमुना अनुभव (बेटा) | इजाजतप्राप्त गाइड",
    quoteEn: "I set my own daily rate and show my real guide licence up front. It finally feels like a platform built for local guides too.",
    quoteNe: "आफ्नै मूल्य तोक्न र आधिकारिक गाइड इजाजतपत्र सिधै देखाउन पाउँदा स्थानीय गाइडका लागि पनि एकदमै सहज लाग्यो।",
    kind: "GUIDE",
    rating: 5,
  },
  {
    id: "t-3",
    name: "Priya K.",
    roleEn: "Sample feedback (beta) | Domestic Traveller",
    roleNe: "नमुना अनुभव (बेटा) | आन्तरिक यात्रु",
    quoteEn: "Clean Nepali support and upfront cost estimates make planning a weekend trip to Pokhara quick and simple.",
    quoteNe: "नेपाली भाषाको सहज सुविधा र स्पष्ट खर्च अनुमानले पोखराको छोटो यात्रा योजना बनाउन निकै सजिलो भयो।",
    kind: "TOURIST",
    rating: 5,
  },
];

const fallbackFaqs: FaqCategoryData[] = SEED_FAQ_CATEGORIES.map((c) => ({
  id: c.slug,
  slug: c.slug,
  nameEn: c.nameEn,
  nameNe: c.nameNe,
  faqs: SEED_FAQS.filter((f) => f.cat === c.slug).map((f, i) => ({
    id: `${c.slug}-${i}`,
    categoryId: c.slug,
    questionEn: f.qEn,
    questionNe: f.qNe,
    answerEn: f.aEn,
    answerNe: f.aNe,
    featured: f.featured,
  })),
}));

/** Public content lists. Falls back cleanly to central preview data when DB is offline or empty. */
export async function loadPublic() {
  if (!hasDb) return { destinations: fallbackDestinations, sponsors: [], testimonials: fallbackTestimonials, faqs: fallbackFaqs };
  const [destinations, sponsors, testimonials, faqs] = await Promise.all([
    getDestinations().then((r) => (r.length ? r : fallbackDestinations)).catch(() => fallbackDestinations),
    getSponsors().catch(() => []),
    getTestimonials().then((r) => (r.length ? r : fallbackTestimonials)).catch(() => fallbackTestimonials),
    getFaqCategories().then((r) => (r.length ? r : fallbackFaqs)).catch(() => fallbackFaqs),
  ]);
  return { destinations, sponsors, testimonials, faqs };
}

export async function loadBlogPosts(): Promise<PostData[]> {
  if (!hasDb) return STARTER_POSTS;
  const rows = await getPosts().catch(() => []);
  return rows.length ? rows : STARTER_POSTS;
}
