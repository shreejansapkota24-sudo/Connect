"use server";

import { revalidateTag, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser, logActivity } from "@/lib/auth";
import { CONTENT } from "@/lib/content-defaults";

export async function saveContentAction(fd: FormData) {
  const user = await requireUser("content");
  const page = String(fd.get("_page") || "home");
  const keys = Object.keys(CONTENT).filter((k) => k.startsWith(`${page}.`));

  // Single read + diff so we only write rows that actually changed (much faster on serverless Postgres).
  const existingRows = await prisma.contentBlock.findMany({ where: { key: { in: keys } } });
  const existingMap = new Map(existingRows.map((r) => [r.key, r]));

  const toDelete: string[] = [];
  const ops = [];

  for (const key of keys) {
    const en = String(fd.get(`en:${key}`) ?? "").trim();
    const ne = String(fd.get(`ne:${key}`) ?? "").trim();
    const def = CONTENT[key as keyof typeof CONTENT];
    const enOverride = en === def[0] ? "" : en;
    const neOverride = ne === def[1] ? "" : ne;
    const prev = existingMap.get(key);

    if (!enOverride && !neOverride) {
      if (prev) toDelete.push(key);
    } else if (!prev || prev.en !== enOverride || prev.ne !== neOverride) {
      ops.push(
        prisma.contentBlock.upsert({
          where: { key },
          create: { key, en: enOverride, ne: neOverride },
          update: { en: enOverride, ne: neOverride },
        }),
      );
    }
  }

  if (toDelete.length > 0) {
    ops.unshift(prisma.contentBlock.deleteMany({ where: { key: { in: toDelete } } }));
  }

  if (ops.length > 0) {
    await prisma.$transaction(ops);
  }

  await logActivity(user, "update", "content", `page=${page} (${ops.length} change(s))`);
  revalidateTag("cms");
  revalidatePath("/admin/content");
  redirect(`/admin/content?page=${encodeURIComponent(page)}&saved=1`);
}
