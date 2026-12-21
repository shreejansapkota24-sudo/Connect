import { NextRequest, NextResponse } from "next/server";
import { can, getCurrentUser, logActivity } from "@/lib/auth";
import { createKnowledgeDocument, listKnowledgeDocuments, type KnowledgeStatus } from "@/lib/connect-rag";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "knowledge")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await listKnowledgeDocuments();
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "knowledge")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      docId?: string;
      title?: string;
      version?: string;
      status?: KnowledgeStatus;
      effectiveDate?: string;
      category?: string;
      content?: string;
    };
    if (!body.docId?.trim() || !body.title?.trim() || !body.content?.trim()) {
      return NextResponse.json({ error: "docId, title, and content are required." }, { status: 400 });
    }
    const created = await createKnowledgeDocument(
      {
        docId: body.docId,
        title: body.title,
        version: body.version,
        status: body.status,
        effectiveDate: body.effectiveDate,
        category: body.category,
        content: body.content,
      },
      user.email,
    );
    await logActivity(user, "CREATE", "KnowledgeDocument", `${created.docId} v${created.version}`);
    return NextResponse.json({ document: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || "Failed to create document." }, { status: 500 });
  }
}
