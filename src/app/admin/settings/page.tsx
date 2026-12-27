import { requireUser } from "@/lib/auth";
import { getSettings, SETTINGS, type SettingDef, type SettingKey } from "@/lib/settings";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { saveSettingsAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser("settings");
  const { saved } = await searchParams;
  const current = await getSettings();
  const entries = Object.entries(SETTINGS) as [SettingKey, SettingDef][];
  const groups = Array.from(new Set(entries.map(([, d]) => d.group)));

  return (
    <AdminShell user={user} active="/admin/settings" title="Settings" subtitle="Logo, brand colour, contact details, homepage stats, social links, SEO defaults and analytics.">
      {saved && <div className="mb-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">✓ Settings saved.</div>}

      <form action={saveSettingsAction} className="max-w-4xl space-y-6">
        {groups.map((g) => (
          <section key={g} className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="mb-5 text-lg font-bold">{g}</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {entries
                .filter(([, d]) => d.group === g)
                .map(([key, def]) => {
                  const val = current[key];
                  const full = def.type === "long" || def.type === "image" || def.type === "bool";
                  return (
                    <div key={key} className={full ? "sm:col-span-2" : ""}>
                      {def.type === "bool" ? (
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-800">
                          <input type="checkbox" name={key} defaultChecked={val === "true"} className="h-4 w-4 accent-[rgb(var(--brand))]" />
                          {def.label}
                        </label>
                      ) : (
                        <>
                          <label htmlFor={`s-${key}`} className="label">
                            {def.label}
                          </label>
                          {def.type === "image" ? (
                            <ImageUploadField name={key} defaultValue={val} />
                          ) : def.type === "long" ? (
                            <textarea id={`s-${key}`} name={key} rows={3} defaultValue={val} className="field text-sm" />
                          ) : def.type === "select" ? (
                            <select id={`s-${key}`} name={key} defaultValue={val} className="field text-sm">
                              {def.options?.map((o) => (
                                <option key={o} value={o}>
                                  {o}
                                </option>
                              ))}
                            </select>
                          ) : def.type === "color" ? (
                            <div className="flex items-center gap-3">
                              <input id={`s-${key}`} name={key} type="color" defaultValue={val} className="h-11 w-16 cursor-pointer rounded-xl border border-slate-300 bg-white p-1" />
                              <span className="font-mono text-sm text-slate-500">{val}</span>
                            </div>
                          ) : (
                            <input id={`s-${key}`} name={key} type={def.type === "email" ? "email" : def.type === "url" ? "url" : "text"} defaultValue={val} className="field text-sm" />
                          )}
                        </>
                      )}
                      {def.help && <p className="mt-1 text-xs text-slate-400">{def.help}</p>}
                    </div>
                  );
                })}
            </div>
          </section>
        ))}

        <div className="sticky bottom-4 flex justify-end">
          <SubmitButton pendingLabel="Saving settings..." className="btn btn-primary shadow-lift">
            Save all settings
          </SubmitButton>
        </div>
      </form>
    </AdminShell>
  );
}
