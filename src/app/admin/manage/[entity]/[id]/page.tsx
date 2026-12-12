import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { entityByKey } from "@/lib/admin-entities";
import { AdminShell } from "@/components/admin/AdminShell";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { saveEntityAction } from "../actions";

export const dynamic = "force-dynamic";

type Delegate = {
  findUnique: (args: { where: Record<string, unknown> }) => Promise<Record<string, unknown> | null>;
  findMany: (args?: Record<string, unknown>) => Promise<Record<string, unknown>[]>;
};

function toDateInput(v: unknown): string {
  if (!v) return "";
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

export default async function EntityEditPage({ params, searchParams }: { params: Promise<{ entity: string; id: string }>; searchParams: Promise<{ err?: string }> }) {
  const { entity, id } = await params;
  const { err } = await searchParams;
  const def = entityByKey(entity);
  if (!def) notFound();

  const user = await requireUser(def.module);
  const isNew = id === "new";
  if (isNew && def.noCreate) notFound();

  const d = (prisma as unknown as Record<string, Delegate>)[def.model];
  const record = isNew ? (def.defaults ?? {}) : await d.findUnique({ where: { [def.pk]: id } });
  if (!isNew && !record) notFound();

  // Load relation dropdown options
  const relOptions: Record<string, { id: string; label: string }[]> = {};
  for (const f of def.fields) {
    if (f.type === "relation" && f.relation) {
      const list = await (prisma as unknown as Record<string, Delegate>)[f.relation.model].findMany({ orderBy: { sortOrder: "asc" } });
      relOptions[f.name] = list.map((r) => ({ id: String(r.id), label: String(r[f.relation!.label] ?? r.id) }));
    }
  }

  return (
    <AdminShell
      user={user}
      active={`/admin/manage/${def.key}`}
      title={isNew ? `New ${def.label.toLowerCase()}` : `Edit ${def.label.toLowerCase()}`}
      subtitle={def.help}
      actions={
        <Link href={`/admin/manage/${def.key}`} className="btn btn-outline !px-4 !py-2 text-sm">
          ← Back to {def.plural.toLowerCase()}
        </Link>
      }
    >
      {err && <div className="mb-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{err}</div>}

      <form action={saveEntityAction} className="max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
        <input type="hidden" name="_entity" value={def.key} />
        <input type="hidden" name="_id" value={id} />

        <div className="grid gap-5 sm:grid-cols-2">
          {def.fields.map((f) => {
            const val = record?.[f.name];
            const span = f.half ? "" : "sm:col-span-2";

            if (f.type === "bool") {
              return (
                <div key={f.name} className={`${span} flex items-center`}>
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-slate-800">
                    <input type="checkbox" name={f.name} defaultChecked={Boolean(val)} className="h-4 w-4 accent-[rgb(var(--brand))]" />
                    {f.label}
                  </label>
                </div>
              );
            }

            return (
              <div key={f.name} className={span}>
                <label htmlFor={`f-${f.name}`} className="label">
                  {f.label}
                  {f.required && <span className="text-red-600"> *</span>}
                </label>

                {f.type === "image" ? (
                  <ImageUploadField name={f.name} defaultValue={String(val ?? "")} required={f.required} />
                ) : f.type === "images" ? (
                  <ImageUploadField name={f.name} defaultValue={String(val ?? "")} multi />
                ) : f.type === "long" || f.type === "markdown" ? (
                  <textarea
                    id={`f-${f.name}`}
                    name={f.name}
                    required={f.required}
                    rows={f.type === "markdown" ? 12 : 4}
                    defaultValue={String(val ?? "")}
                    className={`field text-sm ${f.type === "markdown" ? "font-mono" : ""}`}
                  />
                ) : f.type === "select" ? (
                  <select id={`f-${f.name}`} name={f.name} required={f.required} defaultValue={String(val ?? f.options?.[0] ?? "")} className="field text-sm">
                    {f.options?.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : f.type === "relation" ? (
                  <select id={`f-${f.name}`} name={f.name} required={f.required} defaultValue={String(val ?? relOptions[f.name]?.[0]?.id ?? "")} className="field text-sm">
                    {relOptions[f.name]?.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                ) : f.type === "date" ? (
                  <input id={`f-${f.name}`} name={f.name} type="date" required={f.required} defaultValue={toDateInput(val)} className="field text-sm" />
                ) : (
                  <input
                    id={`f-${f.name}`}
                    name={f.name}
                    type={f.type === "number" ? "number" : f.type === "url" ? "url" : "text"}
                    required={f.required}
                    readOnly={f.readOnly}
                    defaultValue={String(val ?? "")}
                    className="field text-sm"
                  />
                )}
                {f.help && <p className="mt-1 text-xs text-slate-400">{f.help}</p>}
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex items-center gap-3">
          <button type="submit" className="btn btn-primary">
            Save {def.label.toLowerCase()}
          </button>
          <Link href={`/admin/manage/${def.key}`} className="btn btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </AdminShell>
  );
}
