"use server";

import { revalidateTag, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser, logActivity } from "@/lib/auth";
import { entityByKey, type FieldDef } from "@/lib/admin-entities";

type Delegate = {
  create: (args: { data: Record<string, unknown> }) => Promise<Record<string, unknown>>;
  update: (args: { where: Record<string, unknown>; data: Record<string, unknown> }) => Promise<Record<string, unknown>>;
  delete: (args: { where: Record<string, unknown> }) => Promise<unknown>;
};

function delegate(model: string): Delegate {
  return (prisma as unknown as Record<string, Delegate>)[model];
}

function coerce(f: FieldDef, fd: FormData): unknown {
  const raw = fd.get(f.name);
  if (f.type === "bool") return raw === "on" || raw === "true";
  const str = String(raw ?? "").trim();
  if (f.type === "number") return str === "" ? 0 : Number(str);
  if (f.type === "date") {
    if (!str) return f.required ? new Date() : null;
    const d = new Date(str);
    return Number.isNaN(d.getTime()) ? (f.required ? new Date() : null) : d;
  }
  if (f.name === "slug") {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  if (f.name === "fromPath") {
    return str.startsWith("/") ? str : `/${str}`;
  }
  return str;
}

export async function saveEntityAction(fd: FormData) {
  const key = String(fd.get("_entity") || "");
  const id = String(fd.get("_id") || "new");
  const def = entityByKey(key);
  if (!def) redirect("/admin");

  const user = await requireUser(def.module);
  const data: Record<string, unknown> = {};
  for (const f of def.fields) {
    if (f.readOnly) continue;
    data[f.name] = coerce(f, fd);
  }

  const d = delegate(def.model);
  try {
    if (id === "new") {
      if (def.noCreate) redirect(`/admin/manage/${key}`);
      await d.create({ data });
      await logActivity(user, "create", key, String(data[def.titleField] ?? ""));
    } else {
      await d.update({ where: { [def.pk]: id }, data });
      await logActivity(user, "update", key, `${id} (${String(data[def.titleField] ?? "")})`);
    }
  } catch (e) {
    const msg = encodeURIComponent((e as Error).message.split("\n").pop() || "Save failed");
    redirect(`/admin/manage/${key}/${encodeURIComponent(id)}?err=${msg}`);
  }

  revalidateTag("cms");
  revalidatePath(`/admin/manage/${key}`);
  redirect(`/admin/manage/${key}?saved=1`);
}

export async function deleteEntityAction(fd: FormData) {
  const key = String(fd.get("_entity") || "");
  const id = String(fd.get("_id") || "");
  const def = entityByKey(key);
  if (!def || def.noDelete || !id) redirect("/admin");

  const user = await requireUser(def.module);
  await delegate(def.model).delete({ where: { [def.pk]: id } });
  await logActivity(user, "delete", key, id);
  revalidateTag("cms");
  revalidatePath(`/admin/manage/${key}`);
  redirect(`/admin/manage/${key}?deleted=1`);
}
