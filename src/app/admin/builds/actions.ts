"use server";

import { revalidateTag, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { unlink } from "fs/promises";
import { prisma } from "@/lib/db";
import { requireUser, logActivity } from "@/lib/auth";
import { bucketDir, resolveInside } from "@/lib/storage";
import type { Platform } from "@prisma/client";

async function setSetting(key: string, value: string) {
  await prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
}

export async function updateDistributionAction(fd: FormData) {
  const user = await requireUser("builds");
  const mode = fd.get("distributionMode") === "LIVE" ? "LIVE" : "TEST";
  const betaPageVisible = fd.get("betaPageVisible") === "on" ? "true" : "false";
  const betaGated = fd.get("betaGated") === "on" ? "true" : "false";
  const betaCode = String(fd.get("betaCode") || "").trim();
  const easUrl = String(fd.get("easUrl") || "").trim();

  await Promise.all([
    setSetting("distributionMode", mode),
    setSetting("betaPageVisible", betaPageVisible),
    setSetting("betaGated", betaGated),
    setSetting("betaCode", betaCode),
    setSetting("easUrl", easUrl),
  ]);
  await logActivity(user, "update", "distribution", `mode=${mode}, betaVisible=${betaPageVisible}, gated=${betaGated}`);
  revalidateTag("cms");
  revalidatePath("/admin/builds");
  redirect("/admin/builds?saved=mode");
}

export async function createBuildAction(fd: FormData) {
  const user = await requireUser("builds");
  const appId = String(fd.get("appId") || "");
  const platform = fd.get("platform") === "IOS" ? ("IOS" as Platform) : ("ANDROID" as Platform);
  const version = String(fd.get("version") || "").trim();
  const buildNumber = String(fd.get("buildNumber") || "").trim();
  const filePath = String(fd.get("filePath") || "").trim() || null;
  const fileName = String(fd.get("fileName") || "").trim() || null;
  const externalUrl = String(fd.get("externalUrl") || "").trim();
  const sizeBytes = BigInt(Math.max(0, Number(fd.get("sizeBytes") || 0)));
  const sha256 = String(fd.get("sha256") || "").trim();
  const notesEn = String(fd.get("notesEn") || "").trim();
  const notesNe = String(fd.get("notesNe") || "").trim();
  const knownIssues = String(fd.get("knownIssues") || "").trim();
  const published = fd.get("published") === "on";
  const isLatest = fd.get("isLatest") === "on";
  const mandatory = fd.get("mandatory") === "on";

  if (!appId || !version || !buildNumber) redirect("/admin/builds?err=missing");

  if (isLatest) {
    await prisma.build.updateMany({ where: { appId, platform }, data: { isLatest: false } });
  }
  await prisma.build.create({
    data: { appId, platform, version, buildNumber, filePath, fileName, externalUrl, sizeBytes, sha256, notesEn, notesNe, knownIssues, published, isLatest, mandatory },
  });
  await logActivity(user, "create", "build", `${platform} v${version} (${buildNumber})`);
  revalidateTag("cms");
  revalidatePath("/admin/builds");
  redirect("/admin/builds?saved=build");
}

export async function toggleBuildAction(fd: FormData) {
  const user = await requireUser("builds");
  const id = String(fd.get("id") || "");
  const op = String(fd.get("op") || "");
  const b = await prisma.build.findUnique({ where: { id } });
  if (!b) redirect("/admin/builds");

  if (op === "publish") {
    await prisma.build.update({ where: { id }, data: { published: !b.published } });
    await logActivity(user, b.published ? "unpublish" : "publish", "build", `v${b.version} (${b.buildNumber})`);
  } else if (op === "latest") {
    await prisma.build.updateMany({ where: { appId: b.appId, platform: b.platform }, data: { isLatest: false } });
    await prisma.build.update({ where: { id }, data: { isLatest: true, published: true } });
    await logActivity(user, "set_latest", "build", `${b.platform} v${b.version} (${b.buildNumber})`);
  } else if (op === "delete") {
    await prisma.build.delete({ where: { id } });
    if (b.filePath) {
      const full = resolveInside(await bucketDir("builds"), b.filePath);
      if (full) await unlink(full).catch(() => {});
    }
    await logActivity(user, "delete", "build", `${b.platform} v${b.version} (${b.buildNumber})`);
  }

  revalidateTag("cms");
  revalidatePath("/admin/builds");
  redirect("/admin/builds");
}
