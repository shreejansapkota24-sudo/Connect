import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminShell } from "@/components/admin/AdminShell";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { leadAction } from "./actions";
import type { LeadType } from "@prisma/client";

export const dynamic = "force-dynamic";

const LABELS: { type: LeadType | ""; label: string }[] = [
  { type: "", label: "All" },
  { type: "CONTACT", label: "Contact" },
  { type: "BETA_FEEDBACK", label: "Beta feedback" },
  { type: "GUIDE_PREREG", label: "Guide pre-reg" },
  { type: "SPONSOR", label: "Sponsor" },
  { type: "IOS_INVITE", label: "iOS invite" },
  { type: "DELETE_ACCOUNT", label: "Delete account" },
  { type: "NEWSLETTER", label: "Newsletter" },
];

function parseExtra(raw: string): [string, string][] {
  try {
    const obj = JSON.parse(raw) as Record<string, string>;
    return Object.entries(obj).filter(([, v]) => Boolean(v));
  } catch {
    return [];
  }
}

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<{ type?: string; q?: string }> }) {
  const user = await requireUser("leads");
  const { type: rawType = "", q: rawQ = "" } = await searchParams;
  const q = rawQ.trim();
  const validType = LABELS.some((l) => l.type && l.type === rawType) ? (rawType as LeadType) : undefined;

  const leads = await prisma.lead.findMany({
    where: {
      ...(validType ? { type: validType } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
              { message: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  const qs = new URLSearchParams();
  if (validType) qs.set("type", validType);
  if (q) qs.set("q", q);
  const backUrl = qs.toString() ? `/admin/leads?${qs}` : "/admin/leads";

  return (
    <AdminShell
      user={user}
      active="/admin/leads"
      title="Forms & leads"
      subtitle="Contact messages, beta bug reports, guide pre-registrations, sponsor enquiries and account deletion requests."
      actions={
        <a href={`/api/admin/leads/export${qs.toString() ? `?${qs}` : ""}`} className="btn btn-primary !px-5 !py-2.5 text-sm">
          Export CSV ↓
        </a>
      }
    >
      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {LABELS.map((l) => {
            const active = (validType || "") === l.type;
            const p = new URLSearchParams();
            if (l.type) p.set("type", l.type);
            if (q) p.set("q", q);
            return (
              <Link
                key={l.label}
                href={`/admin/leads${p.toString() ? `?${p}` : ""}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${active ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-brand"}`}
              >
                {l.label}
              </Link>
            );
          })}
        </div>
        <form method="get" className="flex gap-2">
          {validType && <input type="hidden" name="type" value={validType} />}
          <input name="q" defaultValue={q} placeholder="Search name, email, message…" className="field !rounded-full !py-2 text-sm" />
          <button className="btn btn-outline !px-4 !py-2 text-sm">Search</button>
        </form>
      </div>

      {/* Results */}
      <div className="space-y-3">
        {leads.length === 0 && <p className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">No matching submissions.</p>}
        {leads.map((l) => {
          const extra = parseExtra(l.data);
          return (
            <article key={l.id} className={`rounded-3xl border bg-white p-5 ${l.handled ? "border-slate-100 opacity-75" : "border-slate-200 shadow-sm"}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-bold text-brand-deeper">{l.type}</span>
                    <h2 className="font-bold text-slate-900">{l.name || l.email || "(anonymous)"}</h2>
                    {l.email && (
                      <a href={`mailto:${l.email}`} className="text-sm text-brand-deeper hover:underline">
                        {l.email}
                      </a>
                    )}
                    {l.phone && <span className="text-sm text-slate-600">{l.phone}</span>}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{new Date(l.createdAt).toLocaleString()}</p>
                </div>

                <div className="flex items-center gap-2">
                  <form action={leadAction}>
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="op" value="toggle" />
                    <input type="hidden" name="back" value={backUrl} />
                    <SubmitButton pendingLabel="..." className={`rounded-lg px-3 py-1 text-xs font-bold ${l.handled ? "border border-slate-200 text-slate-600" : "bg-emerald-600 text-white"}`}>
                      {l.handled ? "Reopen" : "Mark handled"}
                    </SubmitButton>
                  </form>
                  <form action={leadAction}>
                    <input type="hidden" name="id" value={l.id} />
                    <input type="hidden" name="op" value="delete" />
                    <input type="hidden" name="back" value={backUrl} />
                    <SubmitButton pendingLabel="..." className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                      Delete
                    </SubmitButton>
                  </form>
                </div>
              </div>

              {l.message && <p className="mt-3 whitespace-pre-line rounded-2xl bg-slate-50 p-3.5 text-sm text-slate-800">{l.message}</p>}

              {extra.length > 0 && (
                <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-600">
                  {extra.map(([k, v]) => (
                    <div key={k}>
                      <dt className="inline font-bold capitalize text-slate-500">{k}: </dt>
                      <dd className="inline">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {l.fileUrl && (
                <p className="mt-3 text-xs">
                  <a href={l.fileUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-deeper underline">
                    View attached screenshot ↗
                  </a>
                </p>
              )}
            </article>
          );
        })}
      </div>
    </AdminShell>
  );
}
