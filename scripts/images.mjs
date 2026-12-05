/**
 * Image pipeline (sharp). For every image it finds, writes AVIF + WebP + JPEG
 * at 480/768/1080/1440 widths (never upscaling) plus a tiny blur placeholder,
 * into public/img/, and records the results in app/generated/*.json for the
 * <Picture> component.
 *
 * Sources:
 *  - content/photos/<slot>.(jpg|jpeg|png|webp) for the slots in content/images.json
 *  - content/photos/<slot>.mp4 for clip slots (copied to public/media/)
 *  - content/photos/stock/*.jpg (representative stock photos, see sources.json)
 *  - the `image` column of content/catalogue.csv (paths relative to content/);
 *    rows pointing at photos/stock/… reuse the stock output instead of
 *    re-encoding the same photo per item
 *
 * Incremental: unchanged sources are skipped. Run: npm run images
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { parseCSV } from "../app/lib/csv.ts";

const root = path.resolve(import.meta.dirname, "..");
const WIDTHS = [480, 768, 1080, 1440];
const quiet = process.argv.includes("--quiet");
const log = (...a) => !quiet && console.log(...a);

const outImg = path.join(root, "public/img");
const outMedia = path.join(root, "public/media");
const genDir = path.join(root, "app/generated");
fs.mkdirSync(genDir, { recursive: true });

const cachePath = path.join(root, ".cache/images.json");
const cache = fs.existsSync(cachePath) ? JSON.parse(fs.readFileSync(cachePath, "utf8")) : {};
const hashFile = (f) => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex");

/** Process one image into public/img/<group>/<name>-<w>.<ext>. */
async function processImage(src, group, name) {
  const base = `/img/${group}/${name}`;
  const dir = path.join(outImg, group);
  const hash = hashFile(src);
  const key = `${group}/${name}`;
  const cached = cache[key];
  if (
    cached &&
    cached.hash === hash &&
    fs.existsSync(path.join(dir, `${name}-${cached.info.widths[0]}.jpg`))
  ) {
    return cached.info;
  }
  fs.mkdirSync(dir, { recursive: true });
  const img = sharp(src, { failOn: "none" }).rotate();
  const meta = await img.metadata();
  const srcW = meta.autoOrient?.width ?? meta.width ?? 1440;
  const srcH = meta.autoOrient?.height ?? meta.height ?? 1080;
  const widths = WIDTHS.filter((w) => w <= srcW);
  if (!widths.length) widths.push(srcW);
  for (const w of widths) {
    const resized = sharp(src, { failOn: "none" })
      .rotate()
      .resize({ width: w, withoutEnlargement: true });
    await Promise.all([
      resized
        .clone()
        .avif({ quality: 50, effort: 4 })
        .toFile(path.join(dir, `${name}-${w}.avif`)),
      resized
        .clone()
        .webp({ quality: 72 })
        .toFile(path.join(dir, `${name}-${w}.webp`)),
      resized
        .clone()
        .jpeg({ quality: 76, mozjpeg: true })
        .toFile(path.join(dir, `${name}-${w}.jpg`)),
    ]);
  }
  const blurBuf = await sharp(src, { failOn: "none" })
    .rotate()
    .resize(16)
    .blur(1.2)
    .webp({ quality: 40 })
    .toBuffer();
  const maxW = widths.at(-1);
  const info = {
    base,
    width: maxW,
    height: Math.round((srcH / srcW) * maxW),
    widths,
    blur: `data:image/webp;base64,${blurBuf.toString("base64")}`,
  };
  cache[key] = { hash, info };
  log(`images: ${key} (${widths.join(", ")})`);
  return info;
}

const findSource = (dir, name, exts) => {
  for (const e of exts) {
    const p = path.join(dir, `${name}.${e}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
};

// 1. Slots (our own photos and clips)
const manifest = JSON.parse(fs.readFileSync(path.join(root, "content/images.json"), "utf8"));
const photos = path.join(root, "content/photos");
const slotOut = {};
for (const s of manifest.slots) {
  const img = findSource(photos, s.id, ["jpg", "jpeg", "png", "webp", "JPG", "JPEG"]);
  const video = s.video ? findSource(photos, s.id, ["mp4", "MP4"]) : null;
  if (img) slotOut[s.id] = await processImage(img, "slots", s.id);
  if (video) {
    fs.mkdirSync(outMedia, { recursive: true });
    const dest = path.join(outMedia, `${s.id}.mp4`);
    if (!fs.existsSync(dest) || fs.statSync(dest).mtimeMs < fs.statSync(video).mtimeMs)
      fs.copyFileSync(video, dest);
    slotOut[s.id] = {
      ...(slotOut[s.id] ?? { base: "", width: 1080, height: 1920, widths: [], blur: "" }),
      video: `/media/${s.id}.mp4`,
    };
  }
}

// 2. Stock photos (category covers + representative item photos)
const stockDir = path.join(photos, "stock");
const stockOut = {};
if (fs.existsSync(stockDir)) {
  for (const f of fs.readdirSync(stockDir).sort()) {
    if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
    const name = f.replace(/\.[^.]+$/, "");
    stockOut[name] = await processImage(path.join(stockDir, f), "stock", name);
  }
}

// 3. Catalogue item images
const rows = parseCSV(fs.readFileSync(path.join(root, "content/catalogue.csv"), "utf8"));
const itemOut = {};
for (const r of rows) {
  if (!r.image) continue;
  const stock = /^photos\/stock\/([^/]+)\.[a-z]+$/i.exec(r.image);
  if (stock) {
    if (stockOut[stock[1]]) itemOut[r.id] = { ...stockOut[stock[1]], stock: stock[1] };
    else console.warn(`images: missing ${r.image} for ${r.id}`);
    continue;
  }
  const src = path.join(root, "content", r.image);
  if (!fs.existsSync(src)) {
    console.warn(`images: missing ${r.image} for ${r.id}`);
    continue;
  }
  itemOut[r.id] = await processImage(src, "items", r.id.toLowerCase());
}

const write = (file, data) => {
  const p = path.join(genDir, file);
  const json = JSON.stringify(data, null, 2) + "\n";
  if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== json) fs.writeFileSync(p, json);
};
write("slot-images.json", slotOut);
write("item-images.json", itemOut);
write("stock-images.json", stockOut);
fs.mkdirSync(path.dirname(cachePath), { recursive: true });
fs.writeFileSync(cachePath, JSON.stringify(cache));
log(
  `images: ${Object.keys(slotOut).length} slots, ${Object.keys(stockOut).length} stock photos, ${Object.keys(itemOut).length} catalogue images`,
);
