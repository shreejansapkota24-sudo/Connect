import { prisma } from "./db";

export async function trackEvent(e: { type: string; app?: string; platform?: string; label?: string; mode?: string }) {
  try {
    await prisma.event.create({ data: { type: e.type, app: e.app ?? "", platform: e.platform ?? "", label: (e.label ?? "").slice(0, 60), mode: e.mode ?? "" } });
  } catch {
    /* analytics must never break a download */
  }
}
