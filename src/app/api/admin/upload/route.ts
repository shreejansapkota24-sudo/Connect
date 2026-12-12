import { NextRequest, NextResponse } from "next/server";
import { createWriteStream } from "fs";
import { unlink } from "fs/promises";
import { Readable, Transform } from "stream";
import { pipeline } from "stream/promises";
import { createHash } from "crypto";
import path from "path";
import { getCurrentUser, can } from "@/lib/auth";
import { bucketDir, IMAGE_TYPES, resolveInside, safeName } from "@/lib/storage";

export const dynamic = "force-dynamic";
export const maxDuration = 600;

/**
 * Streaming upload for the CMS.
 *   PUT /api/admin/upload?kind=image&name=photo.jpg   (raw file as body)
 *   PUT /api/admin/upload?kind=build&name=connect-user-1.2.0.apk
 * The body is piped straight to disk (no memory buffering) while the SHA-256 is computed,
 * so 200 MB+ APKs are fine.
 */
export async function PUT(req: NextRequest) {
  if (req.headers.get("x-requested-with") !== "connect-admin") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const kind = req.nextUrl.searchParams.get("kind");
  const original = req.nextUrl.searchParams.get("name") || "upload";
  const ext = path.extname(original).toLowerCase();
  if (!req.body) return NextResponse.json({ error: "Empty body" }, { status: 400 });

  let limit: number;
  let bucket: "images" | "builds";
  if (kind === "image") {
    if (!IMAGE_TYPES[ext]) return NextResponse.json({ error: "Use JPG, PNG, WebP, AVIF, GIF or SVG" }, { status: 400 });
    limit = 8 * 1024 * 1024;
    bucket = "images";
  } else if (kind === "build") {
    if (!can(user.role, "builds")) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    if (![".apk", ".ipa", ".aab"].includes(ext)) return NextResponse.json({ error: "Upload an .apk (or .ipa) file" }, { status: 400 });
    limit = Number(process.env.MAX_APK_MB || 500) * 1024 * 1024;
    bucket = "builds";
  } else {
    return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
  }

  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > limit) return NextResponse.json({ error: `File too large (max ${Math.round(limit / 1048576)} MB)` }, { status: 413 });

  const dir = await bucketDir(bucket);
  const stored = safeName(original);
  const full = resolveInside(dir, stored)!;
  const hash = createHash("sha256");
  let size = 0;
  let first = true;
  let bad = "";

  const meter = new Transform({
    transform(chunk: Buffer, _enc, cb) {
      if (first) {
        first = false;
        // APK/IPA/AAB are zip files: must start with "PK"
        if (bucket === "builds" && !(chunk[0] === 0x50 && chunk[1] === 0x4b)) {
          bad = "That file is not a valid APK/IPA (zip) archive";
          return cb(new Error(bad));
        }
      }
      size += chunk.length;
      if (size > limit) {
        bad = "File too large";
        return cb(new Error(bad));
      }
      hash.update(chunk);
      cb(null, chunk);
    },
  });

  try {
    await pipeline(Readable.fromWeb(req.body as never), meter, createWriteStream(full));
  } catch (e) {
    await unlink(full).catch(() => {});
    return NextResponse.json({ error: bad || "Upload failed: " + (e as Error).message }, { status: bad ? 400 : 500 });
  }

  if (kind === "image") return NextResponse.json({ url: `/files/images/${stored}`, size });
  return NextResponse.json({ filePath: stored, fileName: original, sizeBytes: size, sha256: hash.digest("hex") });
}
