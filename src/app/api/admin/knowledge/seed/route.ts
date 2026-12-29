import { NextResponse } from "next/server";
import { can, getCurrentUser, logActivity } from "@/lib/auth";
import { seedInitialKnowledgeBase } from "@/lib/connect-rag";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "knowledge")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await seedInitialKnowledgeBase(user.email);
    await logActivity(user, "SEED", "KnowledgeBase", `Inserted ${result.inserted} baseline docs (total ${result.total})`);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || "Seeding failed." }, { status: 500 });
  }
}
