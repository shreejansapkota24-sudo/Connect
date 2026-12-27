"use server";

import { revalidateTag, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser, logActivity } from "@/lib/auth";
import { SETTINGS, type SettingKey } from "@/lib/settings";

export async function saveSettingsAction(fd: FormData) {
  const user = await requireUser("settings");
  const keys = Object.keys(SETTINGS) as SettingKey[];

  // Single read + diff so unchanged settings never trigger unnecessary round-trips.
  const existingRows = await prisma.setting.findMany({ where: { key: { in: keys } } });
  const existingMap = new Map(existingRows.map((r) => [r.key, r.value]));

  const ops = [];
  for (const key of keys) {
    const def = SETTINGS[key];
    const value = def.type === "bool" ? (fd.get(key) === "on" ? "true" : "false") : String(fd.get(key) ?? "").trim();
    if (existingMap.get(key) !== value) {
      ops.push(prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } }));
    }
  }

  if (ops.length > 0) {
    await prisma.$transaction(ops);
  }

  await logActivity(user, "update", "settings", `updated ${ops.length} setting(s)`);
  revalidateTag("cms");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}
