import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, User } from "@prisma/client";
import { prisma } from "./db";

const COOKIE = "connect_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

export function authSecret(): Uint8Array {
  const s = process.env.AUTH_SECRET || "";
  if (process.env.NODE_ENV === "production" && (s.length < 32 || s.startsWith("change-me"))) {
    throw new Error("AUTH_SECRET must be set to a long random value in production");
  }
  return new TextEncoder().encode(s || "dev-only-insecure-secret-do-not-use-in-production");
}

export async function createSession(user: Pick<User, "id" | "role">) {
  const token = await new SignJWT({ uid: user.id, role: user.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(authSecret());
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

/** Current logged-in CMS user (re-read from the DB so deactivation / role changes apply at once). */
export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, authSecret());
    const user = await prisma.user.findUnique({ where: { id: String(payload.uid) } });
    return user && user.active ? user : null;
  } catch {
    return null;
  }
}

export type AdminModule = "dashboard" | "builds" | "content" | "home" | "entities" | "leads" | "support" | "knowledge" | "legal" | "settings" | "users" | "redirects" | "activity";

const PERMS: Record<Role, AdminModule[]> = {
  ADMIN: ["dashboard", "builds", "content", "home", "entities", "leads", "support", "knowledge", "legal", "settings", "users", "redirects", "activity"],
  EDITOR: ["dashboard", "content", "home", "entities", "leads", "support", "legal", "redirects"],
  RELEASE_MANAGER: ["dashboard", "builds"],
};

export function can(role: Role, module: AdminModule): boolean {
  return PERMS[role].includes(module);
}

export async function requireUser(module: AdminModule = "dashboard"): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (!can(user.role, module)) redirect("/admin?denied=1");
  return user;
}

export async function logActivity(user: Pick<User, "id" | "email">, action: string, entity: string, detail = "") {
  try {
    await prisma.activityLog.create({ data: { userId: user.id, userEmail: user.email, action, entity, detail: detail.slice(0, 500) } });
  } catch {}
}

export function validatePassword(pw: string): string | null {
  if (pw.length < 10) return "Password must be at least 10 characters.";
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return "Use upper-case, lower-case letters and a number.";
  return null;
}
