"use server";

import { revalidateTag, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser, logActivity } from "@/lib/auth";
import { SETTINGS, type SettingKey } from "@/lib/settings";

export async function saveSettingsAction(fd: FormData) {
  const user = await requireUser("settings");
  const keys = Object.keys(SETTINGS) as SettingKey[];

  await Promise.all(
    keys.map(async (key) => {
      const def = SETTINGS[key];
      const value = def.type === "bool" ? (fd.get(key) === "on" ? "true" : "false") : String(fd.get(key) ?? "").trim();
      await prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
    }),
  );

  await logActivity(user, "update", "settings", "updated site settings");
  revalidateTag("cms");
  revalidatePath("/admin/settings");
  redirect("/admin/settings?saved=1");
}
