"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { requireUser, logActivity, validatePassword, invalidateAdminUserCache } from "@/lib/auth";
import type { Role } from "@prisma/client";

const ROLES: Role[] = ["ADMIN", "EDITOR", "RELEASE_MANAGER"];

export async function createUserAction(fd: FormData) {
  const actor = await requireUser("users");
  const email = String(fd.get("email") || "").trim().toLowerCase();
  const name = String(fd.get("name") || "").trim();
  const password = String(fd.get("password") || "");
  const rawRole = String(fd.get("role") || "EDITOR");
  const role: Role = ROLES.includes(rawRole as Role) ? (rawRole as Role) : "EDITOR";

  if (!email || !name) redirect("/admin/users?err=" + encodeURIComponent("Email and name are required."));
  const pwErr = validatePassword(password);
  if (pwErr) redirect("/admin/users?err=" + encodeURIComponent(pwErr));

  const passwordHash = await bcrypt.hash(password, 12);
  try {
    await prisma.user.create({ data: { email, name, passwordHash, role } });
    await logActivity(actor, "create", "user", `${email} (${role})`);
  } catch {
    redirect("/admin/users?err=" + encodeURIComponent("A user with that email already exists."));
  }
  invalidateAdminUserCache();
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}

export async function updateUserAction(fd: FormData) {
  const actor = await requireUser("users");
  const id = String(fd.get("id") || "");
  const op = String(fd.get("op") || "");
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) redirect("/admin/users");

  if (op === "role") {
    const rawRole = String(fd.get("role") || "EDITOR");
    const role: Role = ROLES.includes(rawRole as Role) ? (rawRole as Role) : "EDITOR";
    if (target.id === actor.id && role !== "ADMIN") redirect("/admin/users?err=" + encodeURIComponent("You cannot demote yourself."));
    await prisma.user.update({ where: { id }, data: { role } });
    await logActivity(actor, "role", "user", `${target.email} -> ${role}`);
  } else if (op === "toggle") {
    if (target.id === actor.id) redirect("/admin/users?err=" + encodeURIComponent("You cannot deactivate your own account."));
    await prisma.user.update({ where: { id }, data: { active: !target.active } });
    await logActivity(actor, target.active ? "deactivate" : "activate", "user", target.email);
  } else if (op === "reset_password") {
    const password = String(fd.get("password") || "");
    const pwErr = validatePassword(password);
    if (pwErr) redirect("/admin/users?err=" + encodeURIComponent(pwErr));
    await prisma.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(password, 12) } });
    await logActivity(actor, "reset_password", "user", target.email);
  }

  invalidateAdminUserCache(id);
  revalidatePath("/admin/users");
  redirect("/admin/users?saved=1");
}
