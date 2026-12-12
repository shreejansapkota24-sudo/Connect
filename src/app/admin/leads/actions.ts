"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser, logActivity } from "@/lib/auth";

export async function leadAction(fd: FormData) {
  const user = await requireUser("leads");
  const id = String(fd.get("id") || "");
  const op = String(fd.get("op") || "");
  const back = String(fd.get("back") || "/admin/leads");
  const lead = await prisma.lead.findUnique({ where: { id } });
  if (!lead) redirect(back);

  if (op === "toggle") {
    await prisma.lead.update({ where: { id }, data: { handled: !lead.handled } });
    await logActivity(user, lead.handled ? "reopen" : "handle", "lead", `${lead.type} (${lead.email || lead.name})`);
  } else if (op === "delete") {
    await prisma.lead.delete({ where: { id } });
    await logActivity(user, "delete", "lead", `${lead.type} (${lead.email || lead.name})`);
  }
  revalidatePath("/admin/leads");
  redirect(back);
}
