import Link from "next/link";
import { cookies } from "next/headers";
import { getT } from "@/lib/content";
import { href, isLocale } from "@/lib/i18n";
import { PageHero } from "@/components/PageHero";

export default async function NotFound() {
  // not-found.tsx gets no params: use the language cookie
  const c = (await cookies()).get("locale")?.value;
  const locale = isLocale(c) ? c : "en";
  const t = await getT(locale);
  return (
    <PageHero title={t("misc.404.title")} sub={t("misc.404.text")} align="center">
      <p className="mb-6 text-8xl font-extrabold text-brand/30" aria-hidden="true">
        404
      </p>
      <Link href={href(locale, "/")} className="btn btn-primary">
        {t("misc.404.home")}
      </Link>
    </PageHero>
  );
}
