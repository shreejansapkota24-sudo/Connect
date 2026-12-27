import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { formatBytes } from "@/lib/i18n";
import { AdminShell } from "@/components/admin/AdminShell";
import { BuildUploadForm } from "@/components/admin/BuildUploadForm";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { createBuildAction, toggleBuildAction, updateDistributionAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminBuildsPage({ searchParams }: { searchParams: Promise<{ saved?: string; err?: string }> }) {
  const user = await requireUser("builds");
  const { saved, err } = await searchParams;
  const [settings, apps, builds] = await Promise.all([
    getSettings(),
    prisma.app.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.build.findMany({ include: { app: true }, orderBy: [{ releasedAt: "desc" }, { createdAt: "desc" }] }),
  ]);

  const missingStoreUrls = apps.some((a) => !a.playStoreUrl || !a.appStoreUrl);

  return (
    <AdminShell
      user={user}
      active="/admin/builds"
      title="Builds & distribution"
      subtitle="Upload Android APKs, add TestFlight links, or switch the whole site between Test and Live store mode."
      actions={
        <Link href="/admin/manage/apps" className="btn btn-outline !px-4 !py-2 text-sm">
          Edit Play Store / App Store URLs
        </Link>
      }
    >
      {saved && (
        <div className="mb-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          ✓ {saved === "mode" ? "Distribution settings saved and applied across the site." : "Build saved."}
        </div>
      )}
      {err && <div className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">Please fill in app, version and build number.</div>}

      {/* Distribution mode card */}
      <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold">Distribution mode & beta access</h2>
        <p className="mt-1 text-sm text-slate-500">Switching to LIVE replaces every test button in the hero, download page, guides page, footer and final CTA with official Google Play and App Store badges.</p>
        {missingStoreUrls && (
          <p className="mt-3 rounded-xl bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
            Reminder: at least one app is missing a Google Play or App Store URL. Set them in{" "}
            <Link href="/admin/manage/apps" className="underline">
              Apps & store URLs
            </Link>{" "}
            before flipping to LIVE.
          </p>
        )}

        <form action={updateDistributionAction} className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="d-mode" className="label">
              Mode
            </label>
            <select id="d-mode" name="distributionMode" defaultValue={settings.distributionMode} className="field">
              <option value="TEST">TEST (Beta APK & TestFlight links)</option>
              <option value="LIVE">LIVE (Google Play & Apple App Store badges)</option>
            </select>
          </div>
          <div>
            <label htmlFor="d-eas" className="label">
              Expo / EAS internal build URL (optional)
            </label>
            <input id="d-eas" name="easUrl" type="url" defaultValue={settings.easUrl} placeholder="https://expo.dev/..." className="field" />
          </div>
          <div className="flex flex-col justify-center gap-2 text-sm">
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" name="betaPageVisible" defaultChecked={settings.betaPageVisible === "true"} className="h-4 w-4 accent-[rgb(var(--brand))]" />
              Keep /beta page visible to visitors
            </label>
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" name="betaGated" defaultChecked={settings.betaGated === "true"} className="h-4 w-4 accent-[rgb(var(--brand))]" />
              Require invite code to view / download beta builds
            </label>
          </div>
          <div>
            <label htmlFor="d-code" className="label">
              Beta invite code (used when gate is on)
            </label>
            <input id="d-code" name="betaCode" defaultValue={settings.betaCode} placeholder="e.g. CONNECT-BETA-2026" className="field" />
          </div>
          <div className="sm:col-span-2">
            <SubmitButton pendingLabel="Saving settings..." className="btn btn-primary">
              Save distribution settings
            </SubmitButton>
          </div>
        </form>
      </section>

      {/* New build form */}
      <section className="mb-8 rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold">Publish a new build</h2>
        <BuildUploadForm apps={apps} action={createBuildAction} />
      </section>

      {/* Existing builds table */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-bold">All builds ({builds.length})</h2>
        {builds.length === 0 ? (
          <p className="text-sm text-slate-400">No builds uploaded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-400">
                <tr>
                  <th className="pb-3 pr-4">App / Platform</th>
                  <th className="pb-3 pr-4">Version</th>
                  <th className="pb-3 pr-4">Source / SHA-256</th>
                  <th className="pb-3 pr-4">Downloads</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {builds.map((b) => (
                  <tr key={b.id} className="align-top">
                    <td className="py-3 pr-4">
                      <p className="font-bold text-slate-900">{b.app.nameEn}</p>
                      <p className="text-xs text-slate-500">{b.platform}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold">
                        v{b.version} ({b.buildNumber})
                      </p>
                      <p className="text-xs text-slate-400">{new Date(b.releasedAt).toLocaleDateString()}</p>
                      {b.mandatory && <span className="mt-1 inline-block rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">Mandatory</span>}
                    </td>
                    <td className="py-3 pr-4 text-xs">
                      {b.filePath ? (
                        <>
                          <p className="font-semibold text-slate-800">
                            {b.fileName} ({formatBytes(b.sizeBytes)})
                          </p>
                          <p className="mt-0.5 max-w-[220px] truncate font-mono text-[11px] text-slate-400" title={b.sha256}>
                            {b.sha256}
                          </p>
                        </>
                      ) : (
                        <a href={b.externalUrl} target="_blank" rel="noopener noreferrer" className="max-w-[220px] block truncate text-brand-deeper underline">
                          {b.externalUrl || "(no file/link)"}
                        </a>
                      )}
                    </td>
                    <td className="py-3 pr-4 font-bold">{b.downloads}</td>
                    <td className="py-3 pr-4">
                      <div className="flex flex-wrap gap-1">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${b.published ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                          {b.published ? "Published" : "Draft"}
                        </span>
                        {b.isLatest && <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-bold text-brand-deeper">Latest</span>}
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {!b.isLatest && (
                          <form action={toggleBuildAction}>
                            <input type="hidden" name="id" value={b.id} />
                            <input type="hidden" name="op" value="latest" />
                            <SubmitButton pendingLabel="..." className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:border-brand hover:text-brand-deeper">
                              Set latest
                            </SubmitButton>
                          </form>
                        )}
                        <form action={toggleBuildAction}>
                          <input type="hidden" name="id" value={b.id} />
                          <input type="hidden" name="op" value="publish" />
                          <SubmitButton pendingLabel="..." className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50">
                            {b.published ? "Unpublish" : "Publish"}
                          </SubmitButton>
                        </form>
                        <form action={toggleBuildAction}>
                          <input type="hidden" name="id" value={b.id} />
                          <input type="hidden" name="op" value="delete" />
                          <SubmitButton pendingLabel="..." className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                            Delete
                          </SubmitButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
