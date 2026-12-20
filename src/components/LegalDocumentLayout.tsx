import Link from "next/link";
import type { LegalDocument } from "@/data/legal-docs";
import { href, type Locale } from "@/lib/i18n";
import { PageHero } from "./PageHero";

/**
 * Clean editorial legal page layout:
 *  - Page header with Last Updated badge
 *  - Sticky Table of Contents sidebar with clickable anchor links (compact card on mobile)
 *  - Numbered readable sections with smooth scroll offset
 */
export function LegalDocumentLayout({
  doc,
  locale,
  contactEmail,
  companyName,
  address,
}: {
  doc: LegalDocument;
  locale: Locale;
  contactEmail: string;
  companyName: string;
  address: string;
}) {
  const isNe = locale === "ne";

  return (
    <>
      <PageHero
        eyebrow={`${isNe ? "अन्तिम अपडेट" : "Last updated"}: ${isNe ? doc.lastUpdatedNe : doc.lastUpdatedEn}`}
        title={isNe ? doc.titleNe : doc.titleEn}
        sub={isNe ? doc.summaryNe : doc.summaryEn}
      />

      <section className="section">
        <div className="wrap grid gap-10 lg:grid-cols-12">
          {/* Table of contents sidebar */}
          <aside className="lg:col-span-4">
            <nav
              aria-label="Table of contents"
              className="rounded-2xl border border-stone-200 bg-cream p-5 dark:border-slate-800 dark:bg-[#0E182B] lg:sticky lg:top-24"
            >
              <p className="text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-slate-300">
                {isNe ? "विषयसूची" : "Table of Contents"}
              </p>
              <ol className="mt-4 space-y-1.5 text-sm">
                {doc.sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-stone-700 transition-colors hover:bg-white hover:text-brand-deeper dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-orange-300"
                    >
                      <span className="w-5 shrink-0 font-semibold text-brand-deeper dark:text-orange-300">{s.number}.</span>
                      <span>{isNe ? s.titleNe : s.titleEn}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>

          {/* Main legal body */}
          <article className="space-y-8 lg:col-span-8">
            {doc.sections.map((s) => {
              const paras = isNe && s.paragraphsNe?.length ? s.paragraphsNe : s.paragraphsEn;
              const bullets = isNe && s.bulletsNe?.length ? s.bulletsNe : s.bulletsEn;
              return (
                <section
                  key={s.id}
                  id={s.id}
                  className="scroll-mt-24 border-b border-stone-200 pb-8 last:border-b-0 dark:border-slate-800"
                >
                  <h2 className="font-display text-xl font-bold text-mountain dark:text-white sm:text-2xl">
                    <span className="mr-2 text-brand">{s.number}.</span>
                    {isNe ? s.titleNe : s.titleEn}
                  </h2>

                  <div className="mt-4 space-y-3 text-base leading-7 text-stone-700 dark:text-slate-200">
                    {paras.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                    {bullets && bullets.length > 0 && (
                      <ul className="list-disc space-y-2 pl-5">
                        {bullets.map((b, idx) => (
                          <li key={idx}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              );
            })}

            <div className="rounded-2xl border border-stone-200 bg-cream p-6 text-sm text-stone-700 dark:border-slate-800 dark:bg-[#0E182B] dark:text-slate-200">
              <p className="font-bold text-mountain dark:text-white">{companyName}</p>
              <p className="mt-1">{address}</p>
              {contactEmail && (
                <p className="mt-1">
                  Email:{" "}
                  <a href={`mailto:${contactEmail}`} className="font-semibold text-brand-deeper underline underline-offset-2 dark:text-orange-300">
                    {contactEmail}
                  </a>
                </p>
              )}
              <p className="mt-3">
                <Link href={href(locale, "/contact")} className="font-semibold text-brand-deeper underline underline-offset-2 dark:text-orange-300">
                  {isNe ? "सम्पर्क पृष्ठमा जानुहोस्" : "Visit our Contact page"}
                </Link>
              </p>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
