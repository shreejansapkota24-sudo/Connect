import Link from "next/link";
import { requireUser, can } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatBytes } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser("dashboard");
  const { denied } = await searchParams;
  const settings = await getSettings();
  const since30 = new Date(Date.now() - 30 * 86400_000);

  const [buildCount, totalBuildDownloads, dlEvents, qrEvents, unhandledLeads, recentLeads, recentLogs, apps] = await Promise.all([
    prisma.build.count({ where: { published: true } }).catch(() => 0),
    prisma.build.aggregate({ _sum: { downloads: true } }).then((r) => r._sum.downloads ?? 0).catch(() => 0),
    prisma.event.count({ where: { type: "download", createdAt: { gte: since30 } } }).catch(() => 0),
    prisma.event.count({ where: { type: "qr_scan", createdAt: { gte: since30 } } }).catch(() => 0),
    prisma.lead.count({ where: { handled: false } }).catch(() => 0),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }).catch(() => []),
    prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }).catch(() => []),
    prisma.app.findMany({ orderBy: { sortOrder: "asc" }, include: { builds: { where: { published: true, isLatest: true } } } }).catch(() => []),
  ]);

  const mode = settings.distributionMode === "LIVE" ? "LIVE" : "TEST";

  return (
    <AdminShell
      user={user}
      active="/admin"
      title="Dashboard"
      subtitle={`Signed in as ${user.name} (${user.role.replace("_", " ")})`}
      actions={
        can(user.role, "builds") ? (
          <Link href="/admin/builds" className="btn btn-primary !px-5 !py-2.5 text-sm">
            Publish a build
          </Link>
        ) : null
      }
    >
      {denied && (
        <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          Your role ({user.role.replace("_", " ")}) does not have access to that section.
        </div>
      )}

      {/* Distribution mode banner */}
      <div className={`mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border p-5 ${mode === "LIVE" ? "border-emerald-200 bg-emerald-50" : "border-brand/30 bg-brand-soft"}`}>
        <div>
          <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider ${mode === "LIVE" ? "bg-emerald-600 text-white" : "bg-brand text-white"}`}>
            Distribution mode: {mode}
          </span>
          <p className="mt-2 text-sm text-slate-700">
            {mode === "LIVE"
              ? "Public download buttons show official Google Play & App Store badges and link to the store URLs."
              : "Public download buttons show Beta APK / TestFlight links. Flip to LIVE when the apps are approved on the stores."}
          </p>
        </div>
        {can(user.role, "builds") && (
          <Link href="/admin/builds" className="btn btn-dark !px-5 !py-2.5 text-sm">
            Manage mode & builds →
          </Link>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Published builds", val: buildCount, sub: `${totalBuildDownloads} APK downloads total` },
          { label: "Download clicks (30d)", val: dlEvents, sub: "Hero, download page, footer & smart links" },
          { label: "QR code scans (30d)", val: qrEvents, sub: "Phone installs via desktop QR" },
          { label: "Unhandled leads", val: unhandledLeads, sub: "Contact, beta feedback & guides" },
        ].map((s) => (
          <div key={s.label} className="rounded-3xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{s.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">{s.val}</p>
            <p className="mt-1 text-xs text-slate-500">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Apps latest summary */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Latest builds</h2>
            {can(user.role, "builds") && (
              <Link href="/admin/builds" className="text-sm font-semibold text-brand-deeper hover:underline">
                Manage →
              </Link>
            )}
          </div>
          <div className="mt-4 space-y-4">
            {apps.map((a) => (
              <div key={a.id} className="rounded-2xl bg-slate-50 p-4">
                <p className="font-bold text-slate-900">{a.nameEn}</p>
                <div className="mt-2 space-y-1 text-sm text-slate-600">
                  {a.builds.length === 0 && <p className="text-slate-400">No published latest build yet.</p>}
                  {a.builds.map((b) => (
                    <p key={b.id}>
                      <span className="font-semibold">{b.platform}</span>: v{b.version} ({b.buildNumber}) · {formatBytes(b.sizeBytes)} · {b.downloads} downloads
                    </p>
                  ))}
                  <p className="pt-1 text-xs text-slate-400">
                    Play Store: {a.playStoreUrl ? "configured" : "not set"} · App Store: {a.appStoreUrl ? "configured" : "not set"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent leads & messages</h2>
            {can(user.role, "leads") && (
              <Link href="/admin/leads" className="text-sm font-semibold text-brand-deeper hover:underline">
                View all →
              </Link>
            )}
          </div>
          <ul className="mt-4 divide-y divide-slate-100 text-sm">
            {recentLeads.length === 0 && <li className="py-4 text-slate-400">No form submissions yet.</li>}
            {recentLeads.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">
                    {l.name || l.email || "(no name)"} <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{l.type}</span>
                  </p>
                  <p className="truncate text-xs text-slate-500">{l.message || l.email}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${l.handled ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                  {l.handled ? "Done" : "New"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Activity */}
      <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent admin activity</h2>
          {can(user.role, "activity") && (
            <Link href="/admin/activity" className="text-sm font-semibold text-brand-deeper hover:underline">
              Full log →
            </Link>
          )}
        </div>
        <ul className="mt-3 divide-y divide-slate-100 text-sm">
          {recentLogs.length === 0 && <li className="py-3 text-slate-400">No activity recorded yet.</li>}
          {recentLogs.map((log) => (
            <li key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <span>
                <strong className="text-slate-800">{log.userEmail}</strong>{" "}
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold">{log.action}</span>{" "}
                <span className="text-slate-600">{log.entity}</span>
                {log.detail && <span className="text-slate-400"> — {log.detail}</span>}
              </span>
              <span className="text-xs text-slate-400">{new Date(log.createdAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </section>
    </AdminShell>
  );
}
