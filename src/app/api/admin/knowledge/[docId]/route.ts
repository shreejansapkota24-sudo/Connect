import { NextRequest, NextResponse } from "next/server";
import { can, getCurrentUser, logActivity } from "@/lib/auth";
import { getKnowledgeDocument, updateKnowledgeDocument, type KnowledgeStatus } from "@/lib/connect-rag";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ docId: string }> }) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "knowledge")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { docId } = await ctx.params;
  const doc = await getKnowledgeDocument(docId);
  if (!doc) return NextResponse.json({ error: "Document not found." }, { status: 404 });
  return NextResponse.json({ document: doc });
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ docId: string }> }) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "knowledge")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { docId } = await ctx.params;
  try {
    const body = (await req.json()) as {
      title?: string;
      version?: string;
      status?: KnowledgeStatus;
      effectiveDate?: string;
      category?: string;
      content?: string;
      changeNote?: string;
    };
    const updated = await updateKnowledgeDocument(docId, body, user.email);
    if (!updated) return NextResponse.json({ error: "Document not found." }, { status: 404 });
    await logActivity(user, "UPDATE", "KnowledgeDocument", `${updated.docId} v${updated.version} (${updated.status})`);
    return NextResponse.json({ document: updated });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || "Failed to update document." }, { status: 500 });
  }
}
