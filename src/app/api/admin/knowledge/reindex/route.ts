import { NextResponse } from "next/server";
import { can, getCurrentUser, logActivity } from "@/lib/auth";
import { reindexAllKnowledgeDocuments } from "@/lib/connect-rag";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST() {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "knowledge")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const result = await reindexAllKnowledgeDocuments();
    await logActivity(user, "REINDEX", "KnowledgeBase", `${result.indexedDocs} docs, ${result.totalChunks} chunks, ${result.embeddedChunks} vectors`);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || "Re-indexing failed." }, { status: 500 });
  }
}
