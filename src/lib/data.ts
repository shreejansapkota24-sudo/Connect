import { cache } from "react";
import { unstable_cache } from "next/cache";
import { prisma } from "./db";

/* All public reads go through unstable_cache tagged "cms"; every admin save calls revalidateTag("cms"),
   so edits show up immediately while visitors never wait on the database. Values are JSON-safe
   (dates as ISO strings, BigInt as number). */

export type BuildData = {
  id: string;
  appId: string;
  platform: "ANDROID" | "IOS";
  version: string;
  buildNumber: string;
  notesEn: string;
  notesNe: string;
  knownIssues: string;
  mandatory: boolean;
  isLatest: boolean;
  hasFile: boolean;
  fileName: string;
  externalUrl: string;
  sizeBytes: number;
  sha256: string;
  releasedAt: string;
};

export type AppData = {
  id: string;
  slug: string;
  nameEn: string;
  nameNe: string;
  descEn: string;
  descNe: string;
  iconUrl: string;
  screenshots: string[];
  minAndroid: string;
  minIos: string;
  playStoreUrl: string;
  appStoreUrl: string;
  testflightUrl: string;
  builds: BuildData[]; // published, newest first
  latestAndroid: BuildData | null;
  latestIos: BuildData | null;
};

export const getApps = cache(
  unstable_cache(
    async (): Promise<AppData[]> => {
      const apps = await prisma.app.findMany({
        orderBy: { sortOrder: "asc" },
        include: { builds: { where: { published: true }, orderBy: [{ releasedAt: "desc" }, { createdAt: "desc" }] } },
      });
      return apps.map((a) => {
        const builds: BuildData[] = a.builds.map((b) => ({
          id: b.id,
          appId: b.appId,
          platform: b.platform,
          version: b.version,
          buildNumber: b.buildNumber,
          notesEn: b.notesEn,
          notesNe: b.notesNe,
          knownIssues: b.knownIssues,
          mandatory: b.mandatory,
          isLatest: b.isLatest,
          hasFile: !!b.filePath,
          fileName: b.fileName ?? "",
          externalUrl: b.externalUrl,
          sizeBytes: Number(b.sizeBytes),
          sha256: b.sha256,
          releasedAt: b.releasedAt.toISOString(),
        }));
        const latest = (p: "ANDROID" | "IOS") => {
          const list = builds.filter((b) => b.platform === p);
          return list.find((b) => b.isLatest) ?? list[0] ?? null;
        };
        return {
          id: a.id,
          slug: a.slug,
          nameEn: a.nameEn,
          nameNe: a.nameNe,
          descEn: a.descEn,
          descNe: a.descNe,
          iconUrl: a.iconUrl,
          screenshots: a.screenshots.split("\n").map((s) => s.trim()).filter(Boolean),
          minAndroid: a.minAndroid,
          minIos: a.minIos,
          playStoreUrl: a.playStoreUrl,
          appStoreUrl: a.appStoreUrl,
          testflightUrl: a.testflightUrl,
          builds,
          latestAndroid: latest("ANDROID"),
          latestIos: latest("IOS"),
        };
      });
    },
    ["cms-apps"],
    { tags: ["cms"], revalidate: 300 },
  ),
);

export type DestinationData = { id: string; slug: string; nameEn: string; nameNe: string; descEn: string; descNe: string; imageUrl: string; guidesCount: number; featured: boolean };

export const getDestinations = cache(
  unstable_cache(
    async (): Promise<DestinationData[]> =>
      prisma.destination.findMany({
        where: { published: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, slug: true, nameEn: true, nameNe: true, descEn: true, descNe: true, imageUrl: true, guidesCount: true, featured: true },
      }),
    ["cms-destinations"],
    { tags: ["cms"], revalidate: 300 },
  ),
);

export type SponsorData = { id: string; name: string; logoUrl: string; bannerUrl: string; link: string };

const loadSponsors = unstable_cache(
  async () =>
    (await prisma.sponsor.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } })).map((s) => ({
      id: s.id,
      name: s.name,
      logoUrl: s.logoUrl,
      bannerUrl: s.bannerUrl,
      link: s.link,
      start: s.startDate?.toISOString() ?? null,
      end: s.endDate?.toISOString() ?? null,
    })),
  ["cms-sponsors"],
  { tags: ["cms"], revalidate: 300 },
);

export const getSponsors = cache(async (): Promise<SponsorData[]> => {
  const now = Date.now();
  return (await loadSponsors())
    .filter((s) => (!s.start || new Date(s.start).getTime() <= now) && (!s.end || new Date(s.end).getTime() >= now))
    .map(({ start: _s, end: _e, ...rest }) => rest);
});

export type FaqData = { id: string; categoryId: string; questionEn: string; questionNe: string; answerEn: string; answerNe: string; featured: boolean };
export type FaqCategoryData = { id: string; slug: string; nameEn: string; nameNe: string; faqs: FaqData[] };

export const getFaqCategories = cache(
  unstable_cache(
    async (): Promise<FaqCategoryData[]> => {
      const cats = await prisma.faqCategory.findMany({
        orderBy: { sortOrder: "asc" },
        include: { faqs: { where: { published: true }, orderBy: { sortOrder: "asc" } } },
      });
      return cats.map((c) => ({
        id: c.id,
        slug: c.slug,
        nameEn: c.nameEn,
        nameNe: c.nameNe,
        faqs: c.faqs.map((f) => ({
          id: f.id,
          categoryId: f.categoryId,
          questionEn: f.questionEn,
          questionNe: f.questionNe,
          answerEn: f.answerEn,
          answerNe: f.answerNe,
          featured: f.featured,
        })),
      }));
    },
    ["cms-faq"],
    { tags: ["cms"], revalidate: 300 },
  ),
);

export type TestimonialData = { id: string; name: string; roleEn: string; roleNe: string; quoteEn: string; quoteNe: string; kind: string; rating: number };

export const getTestimonials = cache(
  unstable_cache(
    async (): Promise<TestimonialData[]> =>
      prisma.testimonial.findMany({
        where: { active: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, roleEn: true, roleNe: true, quoteEn: true, quoteNe: true, kind: true, rating: true },
      }),
    ["cms-testimonials"],
    { tags: ["cms"], revalidate: 300 },
  ),
);

export type PostData = { id: string; slug: string; titleEn: string; titleNe: string; excerptEn: string; excerptNe: string; bodyEn: string; bodyNe: string; imageUrl: string; category: string; publishedAt: string };

export const getPosts = cache(
  unstable_cache(
    async (): Promise<PostData[]> =>
      (await prisma.post.findMany({ where: { published: true, publishedAt: { lte: new Date() } }, orderBy: { publishedAt: "desc" } })).map((p) => ({
        id: p.id,
        slug: p.slug,
        titleEn: p.titleEn,
        titleNe: p.titleNe,
        excerptEn: p.excerptEn,
        excerptNe: p.excerptNe,
        bodyEn: p.bodyEn,
        bodyNe: p.bodyNe,
        imageUrl: p.imageUrl,
        category: p.category,
        publishedAt: p.publishedAt.toISOString(),
      })),
    ["cms-posts"],
    { tags: ["cms"], revalidate: 300 },
  ),
);

export type LegalData = { slug: string; titleEn: string; titleNe: string; bodyEn: string; bodyNe: string; updatedOn: string };

export const getLegal = cache(
  unstable_cache(
    async (slug: string): Promise<LegalData | null> => {
      const p = await prisma.legalPage.findUnique({ where: { slug } });
      return p ? { ...p, updatedOn: p.updatedOn.toISOString() } : null;
    },
    ["cms-legal"],
    { tags: ["cms"], revalidate: 300 },
  ),
);
