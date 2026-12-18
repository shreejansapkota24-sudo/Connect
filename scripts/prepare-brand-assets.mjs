/**
 * Prepares the official Connect brand assets from the user's final logo & animated logo video:
 *  1. public/connect-logo.png      — 512x512 crisp transparent-background CN pin mark
 *  2. public/connect-app-icon.png  — 512x512 pure-white tile app icon (for Download/Beta & PWA)
 *  3. src/app/icon.png             — 512x512 Next.js favicon / apple-touch icon
 *  4. public/video/intro-logo-landscape.mp4 — 1280x720 16:9 landscape opening splash video
 *  5. public/video/intro-logo-poster.jpg    — matching pure-white poster frame
 */
import { mkdir, readFile, stat, writeFile } from "fs/promises";
import { spawn } from "child_process";
import path from "path";
import sharp from "sharp";
import ffmpegPath from "ffmpeg-static";

const ROOT = process.cwd();
const LOGO_SRC = "C:/Users/ACER/.gemini/antigravity/brain/46320387-c1de-40d2-b56a-4197a6ed1f08/.user_uploaded/media_1797597350107_09ac4d91.png";
const INTRO_SRC = "C:/Users/ACER/.gemini/antigravity/brain/46320387-c1de-40d2-b56a-4197a6ed1f08/.user_uploaded/media_1797597349848_990c20b7.mp4";

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, args, { stdio: ["ignore", "pipe", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) =>
      code === 0 ? resolve(err) : reject(new Error(`ffmpeg exited ${code}: ${err.slice(-600)}`)),
    );
  });
}

/**
 * Flood-fills exterior near-white background pixels cleanly to transparent with soft
 * anti-aliased edge feathering so interior highlights remain intact and edges have zero white halo.
 */
async function buildLogos() {
  const srcBuf = await readFile(LOGO_SRC);
  const { data, info } = await sharp(srcBuf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const px = new Uint8Array(data);

  // Flood-fill from all 4 image corners to mark exterior background pixels (white / near-white)
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qHead = 0;
  let qTail = 0;

  const isBg = (idx) => {
    const o = idx * 4;
    const r = px[o];
    const g = px[o + 1];
    const b = px[o + 2];
    // Pure or near-white exterior background (low saturation + high brightness)
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return minC > 228 && maxC - minC < 26;
  };

  const push = (x, y) => {
    const idx = y * w + x;
    if (!visited[idx] && isBg(idx)) {
      visited[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }

  while (qHead < qTail) {
    const cur = queue[qHead++];
    const x = cur % w;
    const y = (cur - x) / w;
    if (x > 0) push(x - 1, y);
    if (x + 1 < w) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y + 1 < h) push(x, y + 1);
  }

  // Also make the interior white gap of the C/N transparent cleanly (any pure white pixel inside the mark)
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    const r = px[o];
    const g = px[o + 1];
    const b = px[o + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    const sat = maxC - minC;
    if (visited[i] || (minC > 236 && sat < 20)) {
      px[o + 3] = 0;
    } else if (minC > 200 && sat < 55) {
      // Smooth anti-aliased edge feathering between orange ink and white canvas
      const alpha = Math.round(Math.max(0, Math.min(255, ((242 - minC) / 42) * 255)));
      px[o + 3] = Math.min(px[o + 3], alpha);
    }
  }

  // Find tight bounding box of non-transparent pixels
  let minX = w,
    minY = h,
    maxX = 0,
    maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (px[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const trimmed = await sharp(Buffer.from(px), { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: minX, top: minY, width: cropW, height: cropH })
    .resize(420, 420, { fit: "inside" })
    .png()
    .toBuffer();

  // 1. Transparent 512x512 mark (public/connect-logo.png)
  const transparentMark = await sharp({
    create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: trimmed, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  await writeFile(path.join(ROOT, "public", "connect-logo.png"), transparentMark);
  console.log("Wrote public/connect-logo.png (512x512 transparent)");

  // 2. White-background app icon / favicon (public/connect-app-icon.png & src/app/icon.png)
  const appIconBuf = await sharp({
    create: { width: 512, height: 512, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } },
  })
    .composite([{ input: trimmed, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer();

  await writeFile(path.join(ROOT, "public", "connect-app-icon.png"), appIconBuf);
  await writeFile(path.join(ROOT, "src", "app", "icon.png"), appIconBuf);
  console.log("Wrote public/connect-app-icon.png & src/app/icon.png");
}

/**
 * Converts the 720x1280 portrait animated logo video into a seamless 1280x720 16:9 landscape MP4
 * on a pure white canvas (matching the original video background with zero seam lines).
 */
async function buildLandscapeIntro() {
  const outDir = path.join(ROOT, "public", "video");
  await mkdir(outDir, { recursive: true });
  const outMp4 = path.join(outDir, "intro-logo-landscape.mp4");
  const outPoster = path.join(outDir, "intro-logo-poster.jpg");

  // Crop vertical margins slightly (720x820 centered on the logo at y=230) -> scale height to 720 -> pad horizontally to 1280 with #FFFFFF
  // Keep clean 30fps, H.264 baseline/main yuv420p, faststart, muted (no audio track needed for silent instant autoplay splash)
  await runFfmpeg([
    "-y",
    "-i",
    INTRO_SRC,
    "-vf",
    "crop=720:820:0:230,scale=-2:720:flags=lanczos,pad=1280:720:(ow-iw)/2:(oh-ih)/2:color=white,fps=30",
    "-an",
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "20",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    outMp4,
  ]);

  // Extract crisp final-frame poster for instant first-paint before video starts
  await runFfmpeg([
    "-y",
    "-ss",
    "3.6",
    "-i",
    outMp4,
    "-frames:v",
    "1",
    "-q:v",
    "2",
    outPoster,
  ]);

  const s = await stat(outMp4);
  console.log(`Wrote public/video/intro-logo-landscape.mp4 (${(s.size / 1024).toFixed(1)} KB)`);
}

async function main() {
  await buildLogos();
  await buildLandscapeIntro();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
