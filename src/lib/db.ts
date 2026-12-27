import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };

/** True only when a PostgreSQL DATABASE_URL is configured; prevents ~900ms failed-init overhead in demo mode. */
export const hasDb = Boolean(process.env.DATABASE_URL);

export const prisma = g.prisma ?? new PrismaClient({ log: ["error"] });
// Always reuse PrismaClient on warm serverless containers to avoid connection overhead.
g.prisma = prisma;

/** Run a DB read and fall back gracefully so public pages still render (with default copy) if the DB is not configured or down. */
export async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDb) return fallback;
  try {
    return await fn();
  } catch (e) {
    if (process.env.NODE_ENV !== "production") console.warn("[db] query failed:", (e as Error).message.split("\n").slice(-2).join(" "));
    return fallback;
  }
}
