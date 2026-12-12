import { notFound } from "next/navigation";
import { formatDate, pick, type Locale } from "@/lib/i18n";
import { getLegal } from "@/lib/data";
import { SEED_LEGAL } from "@/lib/seed-data";
import { PageHero } from "./PageHero";
import { Markdown } from "./Markdown";
import type { ReactNode } from "react";
import type { T } from "@/lib/content";

export async function loadLegal(slug: string) {
  const seed = SEED_LEGAL.find((l) => l.slug === slug);
  const row = await getLegal(slug).catch(() => null);
  return row ?? (seed ? { ...seed, updatedOn: new Date().toISOString() } : null);
}

/** Terms / Privacy / Delete-account: editable markdown with a "last updated" date. */
export async function LegalView({ slug, locale, t, after }: { slug: string; locale: Locale; t: T; after?: ReactNode }) {
  const page = await loadLegal(slug);
  if (!page) notFound();
  return (
    <>
      <PageHero title={pick(locale, page.titleEn, page.titleNe)} sub={`${t("common.lastUpdated")}: ${formatDate(locale, page.updatedOn)}`} />
      <section className="section !pt-6">
        <div className="wrap max-w-3xl">
          <Markdown>{pick(locale, page.bodyEn, page.bodyNe)}</Markdown>
          {after}
        </div>
      </section>
    </>
  );
}
