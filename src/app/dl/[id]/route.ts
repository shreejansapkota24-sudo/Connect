import { NextRequest, NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { Readable } from "stream";
import path from "path";
import { prisma } from "@/lib/db";
import { bucketDir, resolveInside } from "@/lib/storage";
import { getSettings } from "@/lib/settings";
import { hasBetaAccess } from "@/lib/beta";

export const dynamic = "force-dynamic";

/** Streams a hosted build (APK/IPA) with HTTP Range support and counts the download. */
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const build = await prisma.build.findUnique({ where: { id } }).catch(() => null);
  if (!build || !build.published || !build.filePath) return new NextResponse("Not found", { status: 404 });

  const settings = await getSettings();
  if (!(await hasBetaAccess(settings))) return NextResponse.redirect(new URL("/beta", req.nextUrl.origin), 302);

  const full = resolveInside(await bucketDir("builds"), build.filePath);
  const info = full ? await stat(full).catch(() => null) : null;
  if (!full || !info) return new NextResponse("File missing", { status: 404 });

  const size = info.size;
  const range = req.headers.get("range");
  let start = 0;
  let end = size - 1;
  let status = 200;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      if (m[1] !== "") start = Number(m[1]);
      if (m[2] !== "") end = Math.min(Number(m[2]), size - 1);
      if (m[1] === "" && m[2] !== "") {
        start = Math.max(size - Number(m[2]), 0);
        end = size - 1;
      }
      if (start > end || start >= size) return new NextResponse(null, { status: 416, headers: { "content-range": `bytes */${size}` } });
      status = 206;
    }
  }
  if (start === 0) prisma.build.update({ where: { id }, data: { downloads: { increment: 1 } } }).catch(() => {});

  const ext = path.extname(build.fileName || build.filePath).toLowerCase();
  const stream = Readable.toWeb(createReadStream(full, { start, end })) as unknown as ReadableStream;
  return new NextResponse(stream, {
    status,
    headers: {
      "content-type": ext === ".ipa" ? "application/octet-stream" : "application/vnd.android.package-archive",
      "content-length": String(end - start + 1),
      "accept-ranges": "bytes",
      ...(status === 206 ? { "content-range": `bytes ${start}-${end}/${size}` } : {}),
      "content-disposition": `attachment; filename="${(build.fileName || build.filePath).replace(/[^\w.\- ]/g, "_")}"`,
      "cache-control": "public, max-age=3600",
      "x-sha256": build.sha256,
    },
  });
}
