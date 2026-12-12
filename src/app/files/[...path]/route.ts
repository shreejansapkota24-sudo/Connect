import { NextRequest, NextResponse } from "next/server";
import { createReadStream } from "fs";
import { stat } from "fs/promises";
import { Readable } from "stream";
import path from "path";
import { bucketDir, IMAGE_TYPES, resolveInside } from "@/lib/storage";

export const dynamic = "force-dynamic";

/** Public images uploaded through the CMS (logo, destinations, blog, sponsors ...). */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const name = parts.join("/");
  const type = IMAGE_TYPES[path.extname(name).toLowerCase()];
  const full = type ? resolveInside(await bucketDir("images"), name) : null;
  const info = full ? await stat(full).catch(() => null) : null;
  if (!full || !info || !type) return new NextResponse("Not found", { status: 404 });
  const stream = Readable.toWeb(createReadStream(full)) as unknown as ReadableStream;
  return new NextResponse(stream, {
    headers: {
      "content-type": type,
      "content-length": String(info.size),
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      // SVGs may contain scripts: sandbox them so they can only be used as images
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
