"use server";

import { revalidateTag, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser, logActivity } from "@/lib/auth";
import { HOME_SECTIONS, type HomeSectionState } from "@/lib/settings";

export async function saveHomeSectionsAction(fd: FormData) {
  const user = await requireUser("home");
  const raw = String(fd.get("sections") || "[]");
  let parsed: HomeSectionState[] = [];
  try {
    parsed = JSON.parse(raw);
  } catch {}
  const known = new Set<string>(HOME_SECTIONS.map((s) => s.id));
  const clean = parsed.filter((s) => known.has(s.id)).map((s) => ({ id: s.id, visible: !!s.visible }));
  for (const s of HOME_SECTIONS) if (!clean.some((c) => c.id === s.id)) clean.push({ id: s.id, visible: true });

  await prisma.setting.upsert({
    where: { key: "homeSections" },
    create: { key: "homeSections", value: JSON.stringify(clean) },
    update: { value: JSON.stringify(clean) },
  });
  await logActivity(user, "update", "home_sections", clean.filter((c) => c.visible).map((c) => c.id).join(","));
  revalidateTag("cms");
  revalidatePath("/admin/home");
  redirect("/admin/home?saved=1");
}
