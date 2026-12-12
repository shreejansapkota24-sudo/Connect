"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession, destroySession, getCurrentUser, logActivity } from "@/lib/auth";
import { rateLimit } from "@/lib/ratelimit";
import { verifyTotp } from "@/lib/totp";

export type LoginState = { error?: string; needs2fa?: boolean; email?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!rateLimit(`admin-login:${ip}`, 10, 15 * 60_000)) {
    return { error: "Too many sign-in attempts. Please wait 15 minutes." };
  }

  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const totp = String(formData.get("totp") || "").trim();

  if (!email || !password) return { error: "Enter your email and password." };

  let user;
  try {
    user = await prisma.user.findUnique({ where: { email } });
  } catch {
    return { error: "Cannot connect to the database. Check DATABASE_URL and make sure PostgreSQL is running." };
  }

  if (!user || !user.active) return { error: "Invalid email or password." };
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return { error: "Invalid email or password." };

  if (user.totpSecret) {
    if (!totp) return { needs2fa: true, email, error: "Enter the 6-digit code from your authenticator app." };
    if (!verifyTotp(user.totpSecret, totp)) return { needs2fa: true, email, error: "That 2FA code is not valid." };
  }

  await createSession(user);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } }).catch(() => {});
  await logActivity(user, "login", "auth", ip);
  redirect("/admin");
}

export async function logoutAction() {
  const user = await getCurrentUser();
  if (user) await logActivity(user, "logout", "auth");
  await destroySession();
  redirect("/admin/login");
}
