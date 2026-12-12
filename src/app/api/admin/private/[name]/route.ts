import { NextRequest, NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { Readable } from "stream";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import { bucketDir, IMAGE_TYPES, resolveInside } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Admin-only access to private uploads (beta-feedback screenshots). */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  if (!(await getCurrentUser())) return new NextResponse("Unauthorized", { status: 401 });
  const { name } = await params;
  const type = IMAGE_TYPES[path.extname(name).toLowerCase()];
  const full = type ? resolveInside(await bucketDir("private"), name) : null;
  const info = full ? await stat(full).catch(() => null) : null;
  if (!full || !info || !type) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Readable.toWeb(createReadStream(full)) as unknown as ReadableStream, {
    headers: { "content-type": type, "content-security-policy": "default-src 'none'; sandbox", "x-content-type-options": "nosniff" },
  });
}
