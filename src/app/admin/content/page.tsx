import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CONTENT, CONTENT_PAGES, type ContentKey } from "@/lib/content-defaults";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { saveContentAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminContentPage({ searchParams }: { searchParams: Promise<{ page?: string; saved?: string }> }) {
  const user = await requireUser("content");
  const { page: rawPage, saved } = await searchParams;
  const page = CONTENT_PAGES.some((p) => p.id === rawPage) ? rawPage! : "home";
  const keys = (Object.keys(CONTENT) as ContentKey[]).filter((k) => k.startsWith(`${page}.`));
  const rows = await prisma.contentBlock.findMany({ where: { key: { in: keys } } });
  const map = new Map(rows.map((r) => [r.key, r]));

  return (
    <AdminShell
      user={user}
      active="/admin/content"
      title="Page copy (English & नेपाली)"
      subtitle="Edit any headline, paragraph, button label or hero image. Leave blank to use the built-in default."
    >
      {saved && <div className="mb-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">✓ Saved and published to the live site.</div>}

      {/* Page tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {CONTENT_PAGES.map((p) => (
          <Link
            key={p.id}
            href={`/admin/content?page=${p.id}`}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${page === p.id ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-brand"}`}
          >
            {p.label}
          </Link>
        ))}
      </div>

      <form action={saveContentAction} className="space-y-4">
        <input type="hidden" name="_page" value={page} />
        <div className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="space-y-6">
            {keys.map((key) => {
              const def = CONTENT[key];
              const kind = (def as readonly string[])[2] || "text";
              const row = map.get(key);
              const enVal = row?.en || def[0];
              const neVal = row?.ne || def[1];

              if (kind === "image") {
                return (
                  <div key={key} className="border-b border-slate-100 pb-5 last:border-0 last:pb-0">
                    <p className="mb-2 font-mono text-xs font-bold text-slate-500">{key} (image)</p>
                    <ImageUploadField name={`en:${key}`} defaultValue={enVal} />
                    <input type="hidden" name={`ne:${key}`} value={enVal} />
                  </div>
                );
              }

              return (
                <div key={key} className="grid gap-4 border-b border-slate-100 pb-5 last:border-0 last:pb-0 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <p className="font-mono text-xs font-bold text-slate-500">{key}</p>
                  </div>
                  <div>
                    <label className="label text-xs">English</label>
                    {kind === "long" ? (
                      <textarea name={`en:${key}`} defaultValue={enVal} rows={3} className="field text-sm" />
                    ) : (
                      <input name={`en:${key}`} defaultValue={enVal} className="field text-sm" />
                    )}
                  </div>
                  <div>
                    <label className="label text-xs">नेपाली</label>
                    {kind === "long" ? (
                      <textarea name={`ne:${key}`} defaultValue={neVal} rows={3} className="field text-sm" />
                    ) : (
                      <input name={`ne:${key}`} defaultValue={neVal} className="field text-sm" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="sticky bottom-4 flex justify-end">
          <SubmitButton pendingLabel="Saving changes..." className="btn btn-primary shadow-lift">
            Save changes
          </SubmitButton>
        </div>
      </form>
    </AdminShell>
  );
}
