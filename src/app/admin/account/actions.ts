"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireUser, logActivity, validatePassword, invalidateAdminUserCache } from "@/lib/auth";
import { verifyTotp } from "@/lib/totp";

export async function changePasswordAction(fd: FormData) {
  const user = await requireUser("dashboard");
  const current = String(fd.get("current") || "");
  const next = String(fd.get("next") || "");

  if (!(await bcrypt.compare(current, user.passwordHash))) {
    redirect("/admin/account?err=" + encodeURIComponent("Current password is incorrect."));
  }
  const err = validatePassword(next);
  if (err) redirect("/admin/account?err=" + encodeURIComponent(err));

  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  invalidateAdminUserCache(user.id);
  await logActivity(user, "change_password", "account");
  redirect("/admin/account?saved=password");
}

export async function enable2faAction(fd: FormData) {
  const user = await requireUser("dashboard");
  const secret = String(fd.get("secret") || "").trim();
  const code = String(fd.get("code") || "").trim();
  if (!secret || !verifyTotp(secret, code)) {
    redirect("/admin/account?err=" + encodeURIComponent("That 6-digit code did not match. Try again."));
  }
  await prisma.user.update({ where: { id: user.id }, data: { totpSecret: secret } });
  invalidateAdminUserCache(user.id);
  await logActivity(user, "enable_2fa", "account");
  revalidatePath("/admin/account");
  redirect("/admin/account?saved=2fa");
}

export async function disable2faAction() {
  const user = await requireUser("dashboard");
  await prisma.user.update({ where: { id: user.id }, data: { totpSecret: null } });
  invalidateAdminUserCache(user.id);
  await logActivity(user, "disable_2fa", "account");
  revalidatePath("/admin/account");
  redirect("/admin/account?saved=2fa_off");
}
