import { createHmac } from "crypto";
import { cookies } from "next/headers";
import type { Settings } from "./settings";

export const BETA_COOKIE = "beta_access";

export function betaToken(code: string): string {
  return createHmac("sha256", process.env.AUTH_SECRET || "dev-only").update(`beta:${code}`).digest("hex");
}

/** True when beta downloads are public, or the visitor already entered the right invite code. */
export async function hasBetaAccess(s: Settings): Promise<boolean> {
  if (s.betaGated !== "true") return true;
  if (!s.betaCode) return false;
  const v = (await cookies()).get(BETA_COOKIE)?.value;
  return !!v && v === betaToken(s.betaCode);
}
