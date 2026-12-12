import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = g.prisma ?? new PrismaClient({ log: ["error"] });
if (process.env.NODE_ENV !== "production") g.prisma = prisma;

/** Run a DB read and fall back gracefully so public pages still render (with default copy) if the DB is down. */
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (process.env.NODE_ENV !== "production") console.warn("[db] query failed:", (e as Error).message.split("\n").slice(-2).join(" "));
    return fallback;
  }
}
