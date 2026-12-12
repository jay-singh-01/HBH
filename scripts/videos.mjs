/**
 * Video pipeline (ffmpeg-static, so it works on any machine).
 *
 * Every clip becomes a phone-friendly vertical MP4: H.264, at most 720×1280,
 * at most 30 fps, no audio, +faststart, about 1.5 MB or less for 6–10 s.
 * Each also gets a poster frame (AVIF + WebP + JPEG) and is recorded in
 * content/videos.json (the `out` field; everything else there is yours to edit).
 *
 * Sources:
 *  - content/videos/<slot>.(mp4|mov|m4v|webm|3gp|mkv): your own clips; <slot>
 *    matches an id in content/videos.json, or a new entry is added for it
 *  - content/catalogues/<supplier-id>/*.(mp4|mov|…): brand catalogue clips,
 *    linked to that supplier (id "<supplier-id>-<file name>")
 *
 * Incremental: unchanged clips are skipped. Run: npm run videos
 * Options (used by the tests): --src=<dir> --catalogues=<dir> --out=<dir> --manifest=<file>
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const srcDir = path.resolve(arg("src", path.join(root, "content/videos")));
const catDir = path.resolve(arg("catalogues", path.join(root, "content/catalogues")));
const outDir = path.resolve(arg("out", path.join(root, "public/media")));
const manifestPath = path.resolve(arg("manifest", path.join(root, "content/videos.json")));
const publicBase = "/media";
const quiet = process.argv.includes("--quiet");
const log = (...a) => !quiet && console.log(...a);

const VIDEO = /\.(mp4|mov|m4v|webm|3gp|mkv)$/i;
const MAX_W = 720;
const MAX_H = 1280;
// ~1.2 Mbit/s keeps a 10 s clip near 1.5 MB; CRF gives simple clips fewer bytes.
const MAXRATE = "1200k";
const MAX_SECONDS = 15;

const hashFile = (f) => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex");
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Read width, height and duration from ffmpeg's banner (no ffprobe needed). */
function probe(file) {
  let text = "";
  try {
    execFileSync(ffmpeg, ["-hide_banner", "-i", file], { stdio: ["ignore", "ignore", "pipe"] });
  } catch (e) {
    text = String(e.stderr ?? "");
  }
  const dur = /Duration: (\d+):(\d+):([\d.]+)/.exec(text);
  const size = /Video:.*?(\d{2,5})x(\d{2,5})/.exec(text);
  const rotate = /rotate\s*:\s*(-?\d+)|displaymatrix: rotation of (-?[\d.]+)/.exec(text);
  let [w, h] = size ? [Number(size[1]), Number(size[2])] : [0, 0];
  const deg = rotate ? Math.abs(Number(rotate[1] ?? rotate[2])) : 0;
  if (deg === 90 || deg === 270) [w, h] = [h, w];
  const duration = dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : 0;
  return { width: w, height: h, duration };
}

/** Encode one clip and its poster. Returns the manifest `out` record. */
export async function processClip(src, id, out = outDir) {
  fs.mkdirSync(out, { recursive: true });
  const mp4 = path.join(out, `${id}.mp4`);
  execFileSync(
    ffmpeg,
    [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-i",
      src,
      // Reels loop: the first 15 seconds tell the story and keep the file small.
      "-t",
      String(MAX_SECONDS),
      "-an",
      "-vf",
      `fps='min(30,source_fps)',scale=${MAX_W}:${MAX_H}:force_original_aspect_ratio=decrease:flags=lanczos,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p`,
      "-c:v",
      "libx264",
      "-profile:v",
      "high",
      "-preset",
      "slow",
      "-crf",
      "28",
      "-maxrate",
      MAXRATE,
      "-bufsize",
      "2400k",
      "-movflags",
      "+faststart",
      mp4,
    ],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  const meta = probe(mp4);
  // Poster: a frame half a second in (or the first frame of very short clips).
  const frame = path.join(out, `${id}-poster.png`);
  const at = meta.duration > 1 ? "0.5" : "0";
  execFileSync(
    ffmpeg,
    ["-y", "-hide_banner", "-loglevel", "error", "-ss", at, "-i", mp4, "-frames:v", "1", frame],
    { stdio: ["ignore", "ignore", "inherit"] },
  );
  const img = sharp(frame);
  await Promise.all([
    img
      .clone()
      .avif({ quality: 50 })
      .toFile(path.join(out, `${id}-poster.avif`)),
    img
      .clone()
      .webp({ quality: 72 })
      .toFile(path.join(out, `${id}-poster.webp`)),
    img
      .clone()
      .jpeg({ quality: 76, mozjpeg: true })
      .toFile(path.join(out, `${id}-poster.jpg`)),
  ]);
  const blur = await sharp(frame).resize(12).blur(1).webp({ quality: 40 }).toBuffer();
  fs.rmSync(frame);
  return {
    src: `${publicBase}/${id}.mp4`,
    poster: `${publicBase}/${id}-poster`,
    width: meta.width,
    height: meta.height,
    duration: Math.round(meta.duration * 10) / 10,
    bytes: fs.statSync(mp4).size,
    blur: `data:image/webp;base64,${blur.toString("base64")}`,
  };
}

async function main() {
  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : { clips: [] };
  manifest.clips ??= [];
  const byId = new Map(manifest.clips.map((c) => [c.id, c]));

  const sources = [];
  if (fs.existsSync(srcDir))
    for (const f of fs.readdirSync(srcDir).sort())
      if (VIDEO.test(f)) sources.push({ file: path.join(srcDir, f), id: slugify(f) });
  if (fs.existsSync(catDir))
    for (const sup of fs.readdirSync(catDir).sort()) {
      const d = path.join(catDir, sup);
      if (!fs.statSync(d).isDirectory()) continue;
      for (const f of fs.readdirSync(d).sort())
        if (VIDEO.test(f))
          sources.push({ file: path.join(d, f), id: `${sup}-${slugify(f)}`, supplier: sup });
    }

  let changed = false;
  for (const s of sources) {
    let clip = byId.get(s.id);
    if (!clip) {
      clip = {
        id: s.id,
        caption: s.id.replace(/-/g, " "),
        alt: "",
        ...(s.supplier ? { supplier: s.supplier } : {}),
      };
      manifest.clips.push(clip);
      byId.set(s.id, clip);
      changed = true;
    }
    const hash = hashFile(s.file);
    const done = clip.out?.hash === hash && fs.existsSync(path.join(outDir, `${s.id}.mp4`));
    if (done) continue;
    log(`videos: ${s.id} …`);
    clip.out = { ...(await processClip(s.file, s.id)), hash };
    log(
      `videos: ${s.id} ${clip.out.width}×${clip.out.height}, ${clip.out.duration}s, ${(clip.out.bytes / 1024 / 1024).toFixed(2)} MB`,
    );
    changed = true;
  }
  // Drop outputs whose source file has gone.
  const present = new Set(sources.map((s) => s.id));
  for (const c of manifest.clips)
    if (c.out && !present.has(c.id)) {
      delete c.out;
      changed = true;
    }
  if (changed) fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  log(`videos: ${sources.length} clip(s)`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href)
  await main();
