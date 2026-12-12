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

  await Promise.all(
    keys.map(async (key) => {
      const en = String(fd.get(`en:${key}`) ?? "").trim();
      const ne = String(fd.get(`ne:${key}`) ?? "").trim();
      const def = CONTENT[key as keyof typeof CONTENT];
      // If both match defaults or are blank, remove the override row so defaults stay clean
      const enOverride = en === def[0] ? "" : en;
      const neOverride = ne === def[1] ? "" : ne;
      if (!enOverride && !neOverride) {
        await prisma.contentBlock.deleteMany({ where: { key } });
      } else {
        await prisma.contentBlock.upsert({
          where: { key },
          create: { key, en: enOverride, ne: neOverride },
          update: { en: enOverride, ne: neOverride },
        });
      }
    }),
  );

  await logActivity(user, "update", "content", `page=${page}`);
  revalidateTag("cms");
  revalidatePath("/admin/content");
  redirect(`/admin/content?page=${encodeURIComponent(page)}&saved=1`);
}
