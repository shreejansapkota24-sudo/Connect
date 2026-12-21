import { NextRequest, NextResponse } from "next/server";
import { can, getCurrentUser } from "@/lib/auth";
import { retrieveKnowledge } from "@/lib/connect-rag";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "knowledge")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as { query?: string };
    const query = typeof body.query === "string" ? body.query.trim() : "";
    if (!query) return NextResponse.json({ error: "Query is required." }, { status: 400 });
    const result = await retrieveKnowledge(query, 6);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || "Test retrieval failed." }, { status: 500 });
  }
}
