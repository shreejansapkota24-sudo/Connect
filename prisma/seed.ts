import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { SEED_APPS, SEED_DESTINATIONS, SEED_FAQ_CATEGORIES, SEED_FAQS, SEED_LEGAL, SEED_TESTIMONIALS } from "../src/lib/seed-data";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL || "admin@connect.example").toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!2026";

  const existingAdmin = await prisma.user.findUnique({ where: { email } });
  if (!existingAdmin) {
    await prisma.user.create({
      data: { email, name: "Connect Admin", passwordHash: await bcrypt.hash(password, 12), role: "ADMIN" },
    });
    console.log(`Created admin user: ${email}`);
  } else {
    console.log(`Admin user already exists: ${email}`);
  }

  for (const a of SEED_APPS) {
    await prisma.app.upsert({ where: { slug: a.slug }, create: a, update: {} });
  }

  for (const d of SEED_DESTINATIONS) {
    await prisma.destination.upsert({ where: { slug: d.slug }, create: { ...d, featured: d.sortOrder <= 4, published: true }, update: {} });
  }

  const catIds = new Map<string, string>();
  for (const c of SEED_FAQ_CATEGORIES) {
    const row = await prisma.faqCategory.upsert({ where: { slug: c.slug }, create: c, update: {} });
    catIds.set(c.slug, row.id);
  }

  if ((await prisma.faq.count()) === 0) {
    for (let i = 0; i < SEED_FAQS.length; i++) {
      const f = SEED_FAQS[i];
      const categoryId = catIds.get(f.cat);
      if (!categoryId) continue;
      await prisma.faq.create({
        data: { categoryId, questionEn: f.qEn, questionNe: f.qNe, answerEn: f.aEn, answerNe: f.aNe, featured: f.featured, sortOrder: i + 1, published: true },
      });
    }
  }

  if ((await prisma.testimonial.count()) === 0) {
    for (let i = 0; i < SEED_TESTIMONIALS.length; i++) {
      const t = SEED_TESTIMONIALS[i];
      await prisma.testimonial.create({ data: { ...t, sortOrder: i + 1, active: false } }); // inactive until real quotes are added
    }
  }

  for (const l of SEED_LEGAL) {
    await prisma.legalPage.upsert({ where: { slug: l.slug }, create: l, update: {} });
  }

  // Starter announcement post (unpublished draft until owner edits it)
  await prisma.post.upsert({
    where: { slug: "welcome-to-connect-beta" },
    create: {
      slug: "welcome-to-connect-beta",
      titleEn: "Welcome to the Connect Beta",
      titleNe: "Connect बेटामा स्वागत छ",
      excerptEn: "Help us test Connect User and Connect Guide across Nepal before our App Store and Google Play launch.",
      excerptNe: "App Store र Google Play लन्च अघि नेपालभर Connect User र Connect Guide परीक्षण गर्न मद्दत गर्नुहोस्।",
      bodyEn: "We are building **Connect** to link travellers in Nepal with verified local guides.\n\nVisit the [Beta testing page](/beta) to download the latest Android APK or request an iOS TestFlight invite, and let us know what you think.",
      bodyNe: "हामी नेपालका यात्रुलाई प्रमाणित स्थानीय गाइडसँग जोड्न **Connect** निर्माण गर्दैछौं।\n\nपछिल्लो एन्ड्रोइड APK डाउनलोड गर्न वा iOS TestFlight निमन्त्रणा अनुरोध गर्न [बेटा परीक्षण पृष्ठ](/ne/beta) हेर्नुहोस्।",
      imageUrl: "/images/hero.jpg",
      category: "Product",
      published: true,
    },
    update: {},
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
