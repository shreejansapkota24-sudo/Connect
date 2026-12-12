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
    roleEn: "Sample feedback (beta) · Traveller",
    roleNe: "नमुना प्रतिक्रिया (बेटा) · यात्रु",
    quoteEn: "Comparing verified local guides and agreeing on an itinerary in-app before arriving in Kathmandu saves hours of guesswork.",
    quoteNe: "काठमाडौँ पुग्नु अघि नै प्रमाणित स्थानीय गाइड तुलना गर्न र एपमै यात्रा योजना बनाउन पाउँदा धेरै समय बचत हुन्छ।",
    kind: "TOURIST",
    rating: 5,
  },
  {
    id: "t-2",
    name: "Suresh Rai",
    roleEn: "Sample feedback (beta) · Licensed Guide",
    roleNe: "नमुना प्रतिक्रिया (बेटा) · इजाजतप्राप्त गाइड",
    quoteEn: "Setting my own rates and showing my official licence badge directly to travellers makes Connect feel fair for local guides.",
    quoteNe: "आफ्नै मूल्य तोक्न र यात्रुलाई आधिकारिक इजाजतपत्र ब्याज देखाउन पाउँदा स्थानीय गाइडका लागि Connect निष्पक्ष लाग्छ।",
    kind: "GUIDE",
    rating: 5,
  },
  {
    id: "t-3",
    name: "Priya K.",
    roleEn: "Sample feedback (beta) · Domestic Traveller",
    roleNe: "नमुना प्रतिक्रिया (बेटा) · आन्तरिक यात्रु",
    quoteEn: "Having Nepali and English support plus transparent trip estimates makes planning a weekend getaway in Pokhara straightforward.",
    quoteNe: "नेपाली र अंग्रेजी दुवै भाषा र पारदर्शी खर्च अनुमानले पोखरा यात्रा योजना बनाउन सजिलो बनाउँछ।",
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
