import { cache } from "react";
import { unstable_cache } from "next/cache";
import { hasDb, prisma } from "./db";
import { CONTENT, type ContentKey } from "./content-defaults";
import type { Locale } from "./i18n";

export type T = (key: ContentKey) => string;

const loadBlocks = unstable_cache(async () => prisma.contentBlock.findMany({ select: { key: true, en: true, ne: true } }), ["cms-content"], {
  tags: ["cms"],
  revalidate: 300,
});

const getBlocks = cache(async () => {
  if (!hasDb) return new Map<string, { key: string; en: string; ne: string }>();
  try {
    const rows = await loadBlocks();
    return new Map(rows.map((r) => [r.key, r]));
  } catch {
    return new Map<string, { key: string; en: string; ne: string }>();
  }
});

/** Returns a translator `t("home.hero.title")`: CMS override first, then the built-in default. */
export async function getT(locale: Locale): Promise<T> {
  const blocks = await getBlocks();
  return (key) => {
    const def = CONTENT[key];
    const row = blocks.get(key);
    const override = row ? (locale === "ne" ? row.ne : row.en) : "";
    return override || (locale === "ne" ? def[1] : def[0]);
  };
}
