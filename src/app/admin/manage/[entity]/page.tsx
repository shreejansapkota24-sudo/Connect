import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { entityByKey } from "@/lib/admin-entities";
import { AdminShell } from "@/components/admin/AdminShell";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { deleteEntityAction } from "./actions";

export const dynamic = "force-dynamic";

type Delegate = { findMany: (args?: Record<string, unknown>) => Promise<Record<string, unknown>[]> };

export default async function EntityListPage({ params, searchParams }: { params: Promise<{ entity: string }>; searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { entity } = await params;
  const { saved, deleted } = await searchParams;
  const def = entityByKey(entity);
  if (!def) notFound();

  const user = await requireUser(def.module);
  const d = (prisma as unknown as Record<string, Delegate>)[def.model];
  const relFields = def.fields.filter((f) => f.type === "relation" && f.relation);
  const [rows, ...relResults] = await Promise.all([
    d.findMany({ orderBy: def.orderBy }),
    ...relFields.map((f) => (prisma as unknown as Record<string, Delegate>)[f.relation!.model].findMany()),
  ]);

  const relMaps: Record<string, Map<string, string>> = {};
  relFields.forEach((f, idx) => {
    const relRows = relResults[idx] || [];
    relMaps[f.name] = new Map(relRows.map((r) => [String(r.id), String(r[f.relation!.label] ?? r.id)]));
  });

  return (
    <AdminShell
      user={user}
      active={`/admin/manage/${def.key}`}
      title={def.plural}
      subtitle={def.help}
      actions={
        !def.noCreate ? (
          <Link href={`/admin/manage/${def.key}/new`} className="btn btn-primary !px-5 !py-2.5 text-sm">
            + Add {def.label.toLowerCase()}
          </Link>
        ) : null
      }
    >
      {saved && <div className="mb-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">✓ Saved.</div>}
      {deleted && <div className="mb-5 rounded-2xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-700">Deleted.</div>}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        {rows.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-400">No {def.plural.toLowerCase()} yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  {def.listCols.map((c) => (
                    <th key={c.name} className="px-4 py-3">
                      {c.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => {
                  const pkVal = String(r[def.pk]);
                  return (
                    <tr key={pkVal} className="hover:bg-slate-50/70">
                      {def.listCols.map((c) => {
                        const val = r[c.name];
                        if (c.type === "image") {
                          return (
                            <td key={c.name} className="w-16 px-4 py-3">
                              {val ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={String(val)} alt="" className="h-10 w-10 rounded-lg border border-slate-200 object-cover" />
                              ) : (
                                <span className="inline-block h-10 w-10 rounded-lg bg-slate-100" />
                              )}
                            </td>
                          );
                        }
                        if (c.type === "bool") {
                          return (
                            <td key={c.name} className="px-4 py-3">
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${val ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>{val ? "Yes" : "No"}</span>
                            </td>
                          );
                        }
                        if (c.type === "date") {
                          return <td key={c.name} className="px-4 py-3 text-slate-500">{val ? new Date(String(val)).toLocaleDateString() : "–"}</td>;
                        }
                        if (c.type === "rel") {
                          return <td key={c.name} className="px-4 py-3 text-slate-600">{relMaps[c.name]?.get(String(val)) ?? String(val ?? "")}</td>;
                        }
                        return <td key={c.name} className="max-w-xs truncate px-4 py-3 font-medium text-slate-800">{String(val ?? "") || "–"}</td>;
                      })}
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <Link href={`/admin/manage/${def.key}/${encodeURIComponent(pkVal)}`} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold hover:border-brand hover:text-brand-deeper">
                            Edit
                          </Link>
                          {!def.noDelete && (
                            <form action={deleteEntityAction}>
                              <input type="hidden" name="_entity" value={def.key} />
                              <input type="hidden" name="_id" value={pkVal} />
                              <SubmitButton pendingLabel="..." className="rounded-lg border border-red-200 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                                Delete
                              </SubmitButton>
                            </form>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
