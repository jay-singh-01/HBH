/**
 * npm run import:catalogue
 *
 * Builds catalogue rows from brand and distributor catalogues:
 *  1. Files in content/catalogues/<supplier-id>/: images (jpg/png/webp) and
 *     PDFs (each page is extracted as an image).
 *  2. The catalogue pages in content/suppliers.ts, plus any image or page URLs
 *     listed in content/catalogues/<supplier-id>/sources.txt (one per line).
 *     Downloads one request at a time, with a delay, honouring robots.txt,
 *     and keeps each source URL.
 *
 * Every image is de-duplicated (perceptual dHash), its dominant colour is read
 * for the colour filters, and its name/category/size are guessed from file
 * names, page titles and alt text. New rows are appended to content/catalogue.csv
 * with origin=import and stock=on-order ("Available to order").
 *
 * Rows edited by hand are never overwritten: the import remembers a hash of
 * each row it wrote (content/catalogues/.import-state.json) and leaves a row
 * alone if it no longer matches. Rows with any other origin are never touched.
 *
 * Options: --offline (skip the network), --dir=<catalogues dir>, --csv=<csv path>
 */
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { parseCSV, toCSV } from "../app/lib/csv.ts";
import { suppliers } from "../content/suppliers.ts";
import { categories } from "../content/categories.ts";

const root = path.resolve(import.meta.dirname, "..");
const arg = (k) =>
  process.argv
    .find((a) => a.startsWith(`--${k}=`))
    ?.split("=")
    .slice(1)
    .join("=");
const OFFLINE = process.argv.includes("--offline");
const CAT_DIR = path.resolve(arg("dir") ?? path.join(root, "content/catalogues"));
const CSV_PATH = path.resolve(arg("csv") ?? path.join(root, "content/catalogue.csv"));
const STATE_PATH = path.join(CAT_DIR, ".import-state.json");
const DELAY_MS = Number(process.env.IMPORT_DELAY_MS ?? 1500);
const UA = "HinglajBagsCatalogueImporter/1.0 (+catalogue import for an authorised retailer)";
const HEADER = [
  "id",
  "name",
  "brand",
  "category",
  "colours",
  "sizes",
  "stock",
  "featured",
  "image",
  "alt",
  "source_url",
  "origin",
];
const MIN_SIZE = 360;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rowHash = (r) =>
  crypto
    .createHash("sha1")
    .update(HEADER.map((h) => r[h] ?? "").join("␟"))
    .digest("hex");

// ───────────── existing rows + state ─────────────
const rows = fs.existsSync(CSV_PATH) ? parseCSV(fs.readFileSync(CSV_PATH, "utf8")) : [];
const state = fs.existsSync(STATE_PATH)
  ? JSON.parse(fs.readFileSync(STATE_PATH, "utf8"))
  : { rows: {}, hashes: {} };
const byId = new Map(rows.map((r) => [r.id, r]));
/** dHashes of every image already imported, for de-duplication. */
const knownHashes = Object.entries(state.hashes ?? {});

// ───────────── guessing helpers ─────────────
const CATEGORY_WORDS = [
  ["school-bags", ["school", "genie", "genius", "kids school", "class"]],
  ["kids-bags", ["kids", "toddler", "tiffin", "nursery", "cartoon"]],
  [
    "trolley-bags",
    [
      "trolley",
      "luggage",
      "cabin",
      "check-in",
      "checkin",
      "spinner",
      "hard case",
      "suitcase",
      "strolly",
    ],
  ],
  ["duffel-bags", ["duffel", "duffle", "travel bag", "weekender", "holdall"]],
  ["ladies-handbags", ["handbag", "tote", "sling", "clutch", "satchel", "hobo", "women"]],
  ["wallets", ["wallet", "purse", "card holder", "cardholder", "pouch"]],
  ["office-bags", ["office", "messenger", "briefcase", "laptop sleeve", "executive"]],
  ["sports-bags", ["gym", "sports", "rucksack", "trek", "hiking", "kit bag"]],
  [
    "travel-accessories",
    ["lock", "neck pillow", "rain cover", "luggage tag", "organiser", "organizer"],
  ],
  ["college-backpacks", ["backpack", "laptop", "college", "daypack", "rucksack"]],
];
export function guessCategory(text, fallback = "college-backpacks") {
  const t = text.toLowerCase();
  for (const [slug, words] of CATEGORY_WORDS) if (words.some((w) => t.includes(w))) return slug;
  return fallback;
}
export function guessSize(text) {
  const t = text.toLowerCase();
  const out = new Set();
  for (const m of t.matchAll(/(\d{2,3})\s?(cm|l\b|ltr|litre|liter)/g))
    out.add(m[2] === "cm" ? `${m[1]} cm` : `${m[1]} L`);
  for (const w of ["cabin", "medium", "large", "small"])
    if (t.includes(w)) out.add(w[0].toUpperCase() + w.slice(1));
  if (/set of 3|3 pc|3pc/.test(t)) out.add("Set of 3");
  return [...out].slice(0, 3).join("|");
}
export function cleanName(text, brand) {
  let n = text
    .replace(/\.(jpe?g|png|webp|pdf)$/i, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b(img|image|dsc|photo|copy|final|web|large|thumb)\b\s*\d*/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!n || /^\d+$/.test(n)) n = "Catalogue item";
  n = n[0].toUpperCase() + n.slice(1);
  if (brand && !n.toLowerCase().includes(brand.toLowerCase()) && brand !== "Hinglaj Select")
    n = `${brand} ${n}`;
  return n.slice(0, 80);
}

const NAMED = {
  Black: [20, 20, 22],
  Grey: [128, 132, 140],
  Silver: [196, 199, 204],
  White: [240, 240, 236],
  Navy: [31, 47, 82],
  Blue: [45, 95, 179],
  "Sky blue": [121, 184, 232],
  Teal: [31, 138, 138],
  Green: [61, 138, 74],
  Olive: [91, 107, 58],
  Yellow: [242, 194, 48],
  Orange: [255, 122, 47],
  Red: [198, 42, 42],
  Maroon: [110, 27, 38],
  Pink: [236, 122, 168],
  Purple: [112, 72, 168],
  Brown: [107, 66, 36],
  Tan: [198, 138, 78],
  Beige: [220, 202, 168],
};
export function nearestColour([r, g, b]) {
  let best = "Black";
  let bestD = Infinity;
  for (const [name, [R, G, B]] of Object.entries(NAMED)) {
    const d = (r - R) ** 2 * 0.3 + (g - G) ** 2 * 0.59 + (b - B) ** 2 * 0.11;
    if (d < bestD) [best, bestD] = [name, d];
  }
  return best;
}

/** 64-bit difference hash. */
async function dHash(buf) {
  const px = await sharp(buf).greyscale().resize(9, 8, { fit: "fill" }).raw().toBuffer();
  let bits = "";
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) bits += px[y * 9 + x] > px[y * 9 + x + 1] ? "1" : "0";
  return bits;
}
const hamming = (a, b) => [...a].reduce((n, c, i) => n + (c !== b[i] ? 1 : 0), 0);

/** Dominant colour, ignoring a near-white or near-black product-shot background. */
async function dominantColour(buf) {
  const { data, info } = await sharp(buf)
    .resize(48, 48, { fit: "inside" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const counts = new Map();
  for (let i = 0; i < data.length; i += info.channels) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    if (min > 235) continue; // white studio background
    const key = nearestColour([r, g, b]);
    counts.set(key, (counts.get(key) ?? 0) + 1 + (max - min) / 64);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
}

// ───────────── network (polite) ─────────────
const robotsCache = new Map();
async function allowedByRobots(url) {
  const u = new URL(url);
  if (!robotsCache.has(u.origin)) {
    let rules = [];
    try {
      const res = await fetch(`${u.origin}/robots.txt`, {
        headers: { "user-agent": UA },
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok) rules = parseRobots(await res.text());
      await sleep(DELAY_MS);
    } catch {
      rules = [];
    }
    robotsCache.set(u.origin, rules);
  }
  const rules = robotsCache.get(u.origin);
  const p = u.pathname + u.search;
  let verdict = true;
  let longest = -1;
  for (const { allow, path: rp } of rules) {
    if (rp && p.startsWith(rp) && rp.length > longest) {
      longest = rp.length;
      verdict = allow;
    }
  }
  return verdict;
}
export function parseRobots(text) {
  const rules = [];
  let applies = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const [k, ...rest] = line.split(":");
    const v = rest.join(":").trim();
    if (!k) continue;
    const key = k.toLowerCase();
    if (key === "user-agent") applies = v === "*" || UA.toLowerCase().includes(v.toLowerCase());
    else if (applies && (key === "disallow" || key === "allow"))
      rules.push({ allow: key === "allow", path: v });
  }
  return rules;
}

async function politeFetch(url, as = "text") {
  if (!(await allowedByRobots(url))) {
    console.log(`  robots.txt disallows ${url}, skipped`);
    return null;
  }
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA },
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
    });
    await sleep(DELAY_MS);
    if (!res.ok) return null;
    return as === "text"
      ? { body: await res.text(), url: res.url }
      : { body: Buffer.from(await res.arrayBuffer()), url: res.url };
  } catch (e) {
    console.log(`  could not fetch ${url}: ${e.cause?.code ?? e.message}`);
    return null;
  }
}

/** Product-looking images from a page: <img alt/src/srcset/data-src>, og:image, JSON-LD images. */
export function extractImages(html, pageUrl) {
  const out = [];
  const title = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "").trim();
  const abs = (s) => {
    try {
      return new URL(s.trim().split(/\s+/)[0], pageUrl).href;
    } catch {
      return null;
    }
  };
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = m[0];
    const attr = (n) => tag.match(new RegExp(`\\b${n}\\s*=\\s*["']([^"']+)["']`, "i"))?.[1];
    const srcset = attr("srcset") ?? attr("data-srcset");
    const best = srcset
      ? srcset
          .split(",")
          .map((s) => s.trim())
          .at(-1)
      : null;
    const src = abs(best ?? attr("data-src") ?? attr("src") ?? "");
    if (!src || /\.(svg|gif)(\?|$)/i.test(src) || /logo|icon|sprite|banner|payment/i.test(src))
      continue;
    out.push({ url: src, alt: (attr("alt") ?? "").trim(), title });
  }
  for (const m of html.matchAll(
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/gi,
  )) {
    const src = abs(m[1]);
    if (src) out.push({ url: src, alt: title, title });
  }
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const walk = (o) => {
        if (!o || typeof o !== "object") return;
        if (Array.isArray(o)) return o.forEach(walk);
        if (o["@type"] === "Product" && o.image) {
          for (const img of [].concat(o.image)) {
            const src = abs(typeof img === "string" ? img : (img.url ?? ""));
            if (src) out.push({ url: src, alt: o.name ?? title, title });
          }
        }
        Object.values(o).forEach(walk);
      };
      walk(JSON.parse(m[1]));
    } catch {
      /* ignore bad JSON-LD */
    }
  }
  const seen = new Set();
  return out.filter((x) => !seen.has(x.url) && seen.add(x.url));
}

// ───────────── main ─────────────
const codeFor = (s) =>
  s.id
    .replace(/[^a-z]/gi, "")
    .slice(0, 3)
    .toUpperCase();
let added = 0;
let skippedDup = 0;
let keptEdited = 0;

async function addImage(supplier, buf, meta) {
  let image;
  try {
    image = sharp(buf, { failOn: "none" });
    const m = await image.metadata();
    if ((m.width ?? 0) < MIN_SIZE || (m.height ?? 0) < MIN_SIZE) return;
  } catch {
    return;
  }
  const hash = await dHash(buf);
  const id = `${codeFor(supplier)}-${crypto
    .createHash("sha1")
    .update(hash + (meta.source ?? ""))
    .digest("hex")
    .slice(0, 6)
    .toUpperCase()}`;
  if (knownHashes.some(([kid, h]) => kid !== id && hamming(h, hash) <= 6)) {
    skippedDup++;
    return;
  }
  const brand = supplier.house
    ? supplier.name
    : (supplier.brands.find((b) => (meta.text ?? "").toLowerCase().includes(b.toLowerCase())) ??
      supplier.brands[0]);
  const text = [meta.text, meta.title].filter(Boolean).join(" ");
  const imgDir = path.join(CAT_DIR, supplier.id, "img");
  fs.mkdirSync(imgDir, { recursive: true });
  const file = path.join(imgDir, `${id.toLowerCase()}.jpg`);
  await sharp(buf, { failOn: "none" })
    .rotate()
    .resize({ width: 1440, withoutEnlargement: true })
    .flatten({ background: "#ffffff" })
    .jpeg({ quality: 86 })
    .toFile(file);
  const row = {
    id,
    name: cleanName(meta.text || meta.title || path.basename(meta.source ?? "item"), brand),
    brand,
    category: guessCategory(text, supplier.house ? "school-bags" : "college-backpacks"),
    colours: await dominantColour(buf),
    sizes: guessSize(text),
    stock: "on-order",
    featured: "",
    image: path.relative(path.dirname(CSV_PATH), file).split(path.sep).join("/"),
    alt: (meta.alt || `${brand} ${meta.text ?? "bag"}`).slice(0, 140),
    source_url: meta.source ?? "",
    origin: "import",
  };
  const existing = byId.get(id);
  if (existing) {
    const stored = state.rows[id];
    if (existing.origin !== "import" || (stored && stored !== rowHash(existing))) {
      keptEdited++;
      return; // edited by hand (or not ours): never overwrite
    }
    Object.assign(existing, row);
  } else {
    rows.push(row);
    byId.set(id, row);
    added++;
  }
  state.rows[id] = rowHash(row);
  state.hashes[id] = hash;
  if (!knownHashes.some(([kid]) => kid === id)) knownHashes.push([id, hash]);
}

async function importLocal(supplier) {
  const dir = path.join(CAT_DIR, supplier.id);
  if (!fs.existsSync(dir)) return;
  for (const f of fs.readdirSync(dir).sort()) {
    const p = path.join(dir, f);
    if (!fs.statSync(p).isFile()) continue;
    if (/\.(jpe?g|png|webp)$/i.test(f)) {
      await addImage(supplier, fs.readFileSync(p), { text: f, source: `file:${supplier.id}/${f}` });
    } else if (/\.pdf$/i.test(f)) {
      console.log(`  ${supplier.id}: extracting pages from ${f}`);
      const { pdf } = await import("pdf-to-img");
      let page = 0;
      for await (const png of await pdf(p, { scale: 2 })) {
        page++;
        await addImage(supplier, png, {
          text: `${f.replace(/\.pdf$/i, "")} page ${page}`,
          source: `file:${supplier.id}/${f}#page=${page}`,
        });
      }
    }
  }
}

async function importWeb(supplier) {
  const sourcesFile = path.join(CAT_DIR, supplier.id, "sources.txt");
  const extra = fs.existsSync(sourcesFile)
    ? fs
        .readFileSync(sourcesFile, "utf8")
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"))
    : [];
  for (const url of [...supplier.catalogueUrls, ...extra]) {
    if (/\.(jpe?g|png|webp)(\?|$)/i.test(url)) {
      const r = await politeFetch(url, "buffer");
      if (r)
        await addImage(supplier, r.body, {
          text: decodeURIComponent(path.basename(new URL(url).pathname)),
          source: url,
        });
      continue;
    }
    console.log(`  ${supplier.id}: reading ${url}`);
    const page = await politeFetch(url, "text");
    if (!page) continue;
    const imgs = extractImages(page.body, page.url).slice(0, 60);
    for (const img of imgs) {
      const r = await politeFetch(img.url, "buffer");
      if (r)
        await addImage(supplier, r.body, {
          text: img.alt || decodeURIComponent(path.basename(new URL(img.url).pathname)),
          title: img.title,
          alt: img.alt,
          source: img.url,
        });
    }
  }
}

async function main() {
  const validCats = new Set(categories.map((c) => c.slug));
  for (const s of suppliers) {
    console.log(`import: ${s.name}`);
    await importLocal(s);
    if (!OFFLINE) await importWeb(s);
  }
  for (const r of rows) if (!validCats.has(r.category)) r.category = "college-backpacks";
  fs.writeFileSync(CSV_PATH, toCSV(HEADER, rows));
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2));
  console.log(
    `import: ${added} new rows, ${skippedDup} duplicates skipped, ${keptEdited} hand-edited rows kept. Now run: npm run images`,
  );
  // Video files in the catalogue folders go through the video pipeline, which
  // links each clip to its supplier in content/videos.json.
  const hasClips = suppliers.some((s) => {
    const d = path.join(root, "content/catalogues", s.id);
    return (
      fs.existsSync(d) && fs.readdirSync(d).some((f) => /\.(mp4|mov|m4v|webm|3gp|mkv)$/i.test(f))
    );
  });
  if (hasClips) {
    console.log("import: converting catalogue clips (npm run videos)");
    execFileSync(process.execPath, [path.join(root, "scripts/videos.mjs")], { stdio: "inherit" });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename))
  await main();
