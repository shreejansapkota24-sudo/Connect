import path from "path";
import { mkdir } from "fs/promises";
import { randomBytes } from "crypto";

/** Root folder for uploaded files. Put this on a persistent volume in production. */
export function uploadRoot(): string {
  return path.resolve(process.env.UPLOAD_DIR || "./storage/uploads");
}

export type Bucket = "images" | "builds" | "private";

export async function bucketDir(bucket: Bucket): Promise<string> {
  const dir = path.join(uploadRoot(), bucket);
  await mkdir(dir, { recursive: true });
  return dir;
}

export function safeName(original: string): string {
  const ext = path.extname(original).toLowerCase().replace(/[^.a-z0-9]/g, "").slice(0, 8);
  const base = path
    .basename(original, path.extname(original))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return `${base || "file"}-${randomBytes(4).toString("hex")}${ext}`;
}

export const IMAGE_TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
};

/** Resolve a stored file name inside a bucket and make sure it cannot escape it. */
export function resolveInside(dir: string, name: string): string | null {
  const full = path.resolve(dir, name);
  return full.startsWith(path.resolve(dir) + path.sep) ? full : null;
}
