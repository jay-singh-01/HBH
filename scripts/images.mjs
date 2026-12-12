/**
 * Image pipeline (sharp). Resizes every source photo to WebP at 400 and 800 px
 * wide (never upscaling) into public/img/<group>/<name>-<w>.webp and records
 * the results in app/generated/*.json.
 *
 * Sources:
 *  - content/photos/<slot>.(jpg|jpeg|png|webp) for the slots in content/images.json
 *  - content/photos/stock/*.(jpg|jpeg|png|webp)
 *  - the `image` column of content/catalogue.csv (paths relative to content/);
 *    rows pointing at photos/stock/... reuse the stock output
 *
 * Unchanged sources are skipped. Files in public/img that no source produces
 * any more are deleted. Run: npm run images
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const root = path.resolve(import.meta.dirname, "..");
const WIDTHS = [400, 800];
const QUALITY = 72;
const CONCURRENCY = 4;
const CACHE_VERSION = 2;
const quiet = process.argv.includes("--quiet");
const log = (...a) => !quiet && console.log(...a);

const outImg = path.join(root, "public/img");
const genDir = path.join(root, "app/generated");
const cachePath = path.join(root, ".cache/images.json");

let cache = {};
if (fs.existsSync(cachePath)) {
  const saved = JSON.parse(fs.readFileSync(cachePath, "utf8"));
  if (saved.version === CACHE_VERSION) cache = saved.entries;
}
const hashFile = (f) => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex");
const expected = new Set();

/** Resize one image into public/img/<group>/<name>-<w>.webp. */
async function processImage(src, group, name) {
  const key = `${group}/${name}`;
  const dir = path.join(outImg, group);
  const hash = hashFile(src);
  const cached = cache[key];
  if (
    cached?.hash === hash &&
    cached.info.widths.every((w) => fs.existsSync(path.join(dir, `${name}-${w}.webp`)))
  ) {
    cached.info.widths.forEach((w) => expected.add(path.join(dir, `${name}-${w}.webp`)));
    return cached.info;
  }

  fs.mkdirSync(dir, { recursive: true });
  const meta = await sharp(src, { failOn: "none" }).metadata();
  const srcW = meta.autoOrient?.width ?? meta.width;
  const srcH = meta.autoOrient?.height ?? meta.height;
  const widths = WIDTHS.filter((w) => w <= srcW);
  if (!widths.length) widths.push(srcW);

  for (const w of widths) {
    const file = path.join(dir, `${name}-${w}.webp`);
    await sharp(src, { failOn: "none" })
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(file);
    expected.add(file);
  }

  const width = widths.at(-1);
  const info = {
    base: `/img/${group}/${name}`,
    width,
    height: Math.round((srcH / srcW) * width),
    widths,
  };
  cache[key] = { hash, info };
  log(`images: ${key} (${widths.join(", ")})`);
  return info;
}

/** Run async jobs with at most `limit` in flight. */
async function pool(jobs, limit) {
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) await jobs[next++]();
  };
  await Promise.all(Array.from({ length: Math.min(limit, jobs.length) }, worker));
}

/** Minimal CSV parser (quoted fields, commas and newlines inside quotes). */
function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((f) => f !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((f) => f !== "")) rows.push(row);
  const [header = [], ...body] = rows;
  return body.map((r) => Object.fromEntries(header.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}

const IMAGE = /\.(jpe?g|png|webp)$/i;
const photos = path.join(root, "content/photos");
const jobs = [];
const slotOut = {};
const stockOut = {};
const itemOut = {};

// 1. Slots (our own photos)
const manifest = JSON.parse(fs.readFileSync(path.join(root, "content/images.json"), "utf8"));
const photoFiles = fs.existsSync(photos) ? fs.readdirSync(photos) : [];
for (const s of manifest.slots) {
  const file = photoFiles.find((f) => IMAGE.test(f) && f.replace(/\.[^.]+$/, "") === s.id);
  if (file) {
    jobs.push(async () => {
      slotOut[s.id] = await processImage(path.join(photos, file), "slots", s.id);
    });
  }
}

// 2. Stock photos
const stockDir = path.join(photos, "stock");
if (fs.existsSync(stockDir)) {
  for (const f of fs.readdirSync(stockDir).sort()) {
    if (!IMAGE.test(f)) continue;
    const name = f.replace(/\.[^.]+$/, "");
    jobs.push(async () => {
      stockOut[name] = await processImage(path.join(stockDir, f), "stock", name);
    });
  }
}

// 3. Catalogue item images (stock references are resolved after the pool runs)
const rows = parseCSV(fs.readFileSync(path.join(root, "content/catalogue.csv"), "utf8"));
const stockRefs = [];
for (const r of rows) {
  if (!r.image) continue;
  const stock = /^photos\/stock\/([^/]+)\.[a-z]+$/i.exec(r.image);
  if (stock) {
    stockRefs.push([r, stock[1]]);
    continue;
  }
  const src = path.join(root, "content", r.image);
  if (!fs.existsSync(src)) {
    console.warn(`images: missing ${r.image} for ${r.id}`);
    continue;
  }
  jobs.push(async () => {
    itemOut[r.id] = await processImage(src, "items", r.id.toLowerCase());
  });
}

const started = Date.now();
await pool(jobs, CONCURRENCY);

for (const [r, name] of stockRefs) {
  if (stockOut[name]) itemOut[r.id] = { ...stockOut[name], stock: name };
  else console.warn(`images: missing ${r.image} for ${r.id}`);
}

// Delete outputs that no source produces any more.
const walk = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
        const p = path.join(dir, e.name);
        return e.isDirectory() ? walk(p) : [p];
      })
    : [];
let removed = 0;
for (const f of walk(outImg)) {
  if (!expected.has(f)) {
    fs.rmSync(f);
    removed++;
  }
}

// Stable key order: catalogue order for items, sorted names for the rest.
const sortKeys = (o) =>
  Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
const items = Object.fromEntries(
  rows.filter((r) => itemOut[r.id]).map((r) => [r.id, itemOut[r.id]]),
);

fs.mkdirSync(genDir, { recursive: true });
const write = (file, data) => {
  const p = path.join(genDir, file);
  const json = JSON.stringify(data, null, 2) + "\n";
  if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== json) fs.writeFileSync(p, json);
};
write("slot-images.json", sortKeys(slotOut));
write("item-images.json", items);
write("stock-images.json", sortKeys(stockOut));
fs.mkdirSync(path.dirname(cachePath), { recursive: true });
fs.writeFileSync(cachePath, JSON.stringify({ version: CACHE_VERSION, entries: cache }));
log(
  `images: ${Object.keys(slotOut).length} slots, ${Object.keys(stockOut).length} stock, ` +
    `${Object.keys(itemOut).length} catalogue items, ${removed} old files removed ` +
    `(${((Date.now() - started) / 1000).toFixed(1)}s)`,
);
