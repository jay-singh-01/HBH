/**
 * npm run catalogue:brands
 *
 * Builds catalogue rows from the brands' own online stores (the `feed` of each
 * supplier in content/suppliers.ts):
 *  - Shopify stores publish a public product feed (/products.json) and, per
 *    product, its media (/products/<handle>.js), including product videos.
 *  - Magento (PWA Studio) stores publish their storefront catalogue at /graphql.
 *
 * For every brand it picks a small, varied selection per category (best-sellers
 * and new arrivals first, one colour per model, only products on sale now),
 * downloads the brand's main product photo, frames it for the site's 4:3 cards
 * and writes rows to content/catalogue.csv with origin=brand-site, the brand's
 * product page as source_url and stock=on-order ("Available to order").
 * Product videos (Shopify media) are converted with the video pipeline into
 * content/catalogues/<supplier>/ and listed in content/videos.json as reels.
 *
 * Polite: honours robots.txt, one request at a time with a delay, caches feeds
 * for a day (node_modules/.cache/brand-feeds). Re-running refreshes rows it
 * wrote; rows you edited by hand (or with any other origin) are left alone.
 *
 * Options: --per=<items per brand and category> (default 4)
 *          --videos=<max product videos per brand> (default 3)
 *          --only=<supplier id> --refresh (ignore the feed cache) --dry
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { parseCSV, toCSV } from "../app/lib/csv.ts";
import { suppliers } from "../content/suppliers.ts";
import { processClip } from "./videos.mjs";

const root = path.resolve(import.meta.dirname, "..");
const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const PER = Number(arg("per", 4));
const MAX_VIDEOS = Number(arg("videos", 3));
/** How many products per brand to check for a video. */
const VIDEO_SCAN = Number(arg("scan", 60));
const ONLY = arg("only");
const REFRESH = process.argv.includes("--refresh");
/** Re-download and re-frame every product photo (after changing the framing). */
const REFRAME = process.argv.includes("--reframe");
const DRY = process.argv.includes("--dry");
const DELAY_MS = Number(process.env.IMPORT_DELAY_MS ?? 1200);
const UA = "Mozilla/5.0 (compatible; HinglajBagsCatalogue/1.0; retailer catalogue import)";
const CSV_PATH = path.join(root, "content/catalogue.csv");
const CAT_DIR = path.join(root, "content/catalogues");
const STATE_PATH = path.join(CAT_DIR, ".brand-state.json");
const VIDEOS_PATH = path.join(root, "content/videos.json");
const CACHE = path.join(root, "node_modules/.cache/brand-feeds");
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
const ORIGIN = "brand-site";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s, n = 6) => crypto.createHash("sha1").update(s).digest("hex").slice(0, n);
const rowHash = (r) => sha(HEADER.map((h) => r[h] ?? "").join("␟"), 40);
const SMALL = new Set(["of", "and", "in", "on", "to", "for", "a", "an", "the", "with", "by"]);
const titleCase = (s) =>
  s
    .split(/(\s+)/)
    .map((w, i) =>
      /^\s+$/.test(w)
        ? w
        : i > 0 && SMALL.has(w.toLowerCase())
          ? w.toLowerCase()
          : /^[A-Z]{2,3}$/.test(w) && !["BAG", "SET", "BOX", "NEW"].includes(w)
            ? w
            : w[0].toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join("");

// ───────────── network: curl, so the machine's proxy settings apply ─────────────
const robots = new Map();
function robotsAllows(url) {
  const u = new URL(url);
  if (!robots.has(u.host)) {
    let rules = [];
    try {
      const txt = execFileSync("curl", ["-sL", "-m", "20", "-A", UA, `${u.origin}/robots.txt`], {
        encoding: "utf8",
        maxBuffer: 4 << 20,
      });
      let applies = false;
      for (const raw of txt.split(/\r?\n/)) {
        const line = raw.replace(/#.*/, "").trim();
        const i = line.indexOf(":");
        if (i < 0) continue;
        const k = line.slice(0, i).trim().toLowerCase();
        const v = line.slice(i + 1).trim();
        if (k === "user-agent") applies = v === "*";
        else if (applies && (k === "allow" || k === "disallow") && v)
          rules.push({ allow: k === "allow", re: robotsPattern(v), len: v.length });
      }
    } catch {
      rules = [];
    }
    robots.set(u.host, rules);
  }
  const p = u.pathname + u.search;
  let best = null;
  for (const r of robots.get(u.host)) if (r.re.test(p) && (!best || r.len > best.len)) best = r;
  return !best || best.allow;
}
function robotsPattern(v) {
  const esc = v.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp("^" + (esc.endsWith("\\$") ? esc.slice(0, -2) + "$" : esc));
}

async function get(url, { binary = false } = {}) {
  if (!robotsAllows(url)) {
    console.log(`  robots.txt disallows ${url}, skipped`);
    return null;
  }
  await sleep(DELAY_MS);
  try {
    const out = execFileSync(
      "curl",
      ["-sfL", "--compressed", "-m", "60", "-A", UA, "-H", "accept-language: en-IN", url],
      { maxBuffer: 256 << 20, encoding: binary ? "buffer" : "utf8" },
    );
    return out;
  } catch {
    return null;
  }
}
async function getJSON(url, cacheKey) {
  const file = cacheKey && path.join(CACHE, cacheKey + ".json");
  if (file && !REFRESH && fs.existsSync(file) && Date.now() - fs.statSync(file).mtimeMs < 864e5)
    return JSON.parse(fs.readFileSync(file, "utf8"));
  const txt = await get(url);
  if (!txt) return null;
  try {
    const json = JSON.parse(txt);
    if (file) {
      fs.mkdirSync(CACHE, { recursive: true });
      fs.writeFileSync(file, txt);
    }
    return json;
  } catch {
    return null;
  }
}

// ───────────── feeds → a common product shape ─────────────
/**
 * @typedef {{ key: string, title: string, vendor: string, type: string, tags: string[],
 *   url: string, image: string, imageCount: number, colours: string[], sizes: string[],
 *   available: boolean, score: number, handle?: string, origin: string }} Product
 */

async function shopifyProducts(feed) {
  const host = new URL(feed.url).host;
  const out = [];
  for (let page = 1; page <= 40; page++) {
    const data = await getJSON(
      `${feed.url}/products.json?limit=250&page=${page}`,
      `${host}-${page}`,
    );
    const list = data?.products ?? [];
    for (const p of list) {
      const opt = (n) =>
        p.options?.find((o) => new RegExp(n, "i").test(o.name))?.values?.filter(Boolean) ?? [];
      const tags = (p.tags ?? []).map((t) => String(t));
      const tl = tags.join(" ").toLowerCase();
      out.push({
        key: `${host}/${p.handle}`,
        handle: p.handle,
        title: String(p.title ?? "").trim(),
        vendor: String(p.vendor ?? "").trim(),
        type: String(p.product_type ?? "").trim(),
        tags,
        url: `${feed.url}/products/${p.handle}`,
        // The CDN resizes on request: 1400 px is plenty for 1200 px cards.
        image: p.images?.[0]?.src
          ? `${p.images[0].src}${p.images[0].src.includes("?") ? "&" : "?"}width=1400`
          : "",
        imageCount: p.images?.length ?? 0,
        alternates: (p.images ?? [])
          .slice(1, 8)
          .map((i) => `${i.src}${i.src.includes("?") ? "&" : "?"}width=1400`),
        colours: opt("colou?r"),
        sizes: opt("size"),
        available: (p.variants ?? []).some((v) => v.available) && !/discontinued/.test(tl),
        score:
          (/bestseller|best seller|best-seller/.test(tl) ? 3 : 0) +
          (/__new|new arrival|\bnew\b/.test(tl) ? 1.5 : 0) +
          Math.min(p.images?.length ?? 0, 8) / 8 +
          // Newer listings first among equals.
          (Date.parse(p.published_at ?? p.created_at ?? 0) || 0) / 1e13,
        origin: feed.url,
      });
    }
    if (list.length < 250) break;
  }
  return out;
}

async function magentoProducts(feed) {
  const host = new URL(feed.url).host;
  const out = [];
  const q = (page) =>
    `{products(search:"",filter:{},pageSize:100,currentPage:${page},sort:{position:ASC}){total_count items{name sku url_key url_suffix stock_status categories{name} media_gallery{url label disabled position}}}}`;
  for (let page = 1; page <= 20; page++) {
    const data = await getJSON(
      `${feed.url}/graphql?query=${encodeURIComponent(q(page))}`,
      `${host}-${page}`,
    );
    const items = data?.data?.products?.items ?? [];
    for (const p of items) {
      const [title, colour] = String(p.name ?? "")
        .split("|")[0]
        .split(/ - (?=[^-]+$)/)
        .map((s) => s.trim());
      const cats = (p.categories ?? []).map((c) => c.name);
      const media = (p.media_gallery ?? [])
        .filter((m) => !m.disabled && m.url)
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
      out.push({
        key: `${host}/${p.url_key}`,
        title: title ?? "",
        vendor: feed.vendor ?? "",
        type: "",
        tags: cats,
        url: `${feed.url}/${p.url_key}${p.url_suffix ?? ""}`,
        image: media[0]?.url?.replace(/width=[^&]*/, "width=1200") ?? "",
        imageCount: media.length,
        alternates: media.slice(1, 8).map((m) => m.url.replace(/width=[^&]*/, "width=1200")),
        colours: colour ? [colour] : [],
        sizes: [],
        available: p.stock_status === "IN_STOCK",
        score:
          (cats.some((c) => /best ?seller/i.test(c)) ? 3 : 0) +
          (cats.some((c) => /new/i.test(c)) ? 1.5 : 0) +
          Math.min(media.length, 8) / 8 +
          // The store's own merchandising order.
          1 -
          (page - 1) / 20,
        origin: feed.url,
      });
    }
    if (items.length < 100) break;
  }
  return out;
}

// ───────────── classification ─────────────
const SKIP =
  /perfume|fragrance|gift ?set|gift card|belt|watch|sunglass|bottle|umbrella|keychain|key ?chain|cap\b|socks|t-?shirt|shoe|slipper|jacket|apparel|mask|insurance|warranty|e-?gift|sample|repair/i;

const BAG_NOUN =
  /\b(bag|bags|backpack|tote|sling|handbag|satchel|duffle|duffel|clutch|trolley|rucksack|daypack|hobo|baguette|purse)\b/;

/** Map a product to one of the site's category slugs (or null to skip it). */
export function classify(p) {
  const title = p.title.toLowerCase();
  const t = `${title} ${p.type.toLowerCase()}`;
  if (SKIP.test(p.title) || SKIP.test(p.type)) return null;
  if (
    /wallet|card ?holder|card ?case|coin pouch/.test(t) ||
    (/\bpurse\b/.test(t) && !/backpack|\bbp\b/.test(t))
  )
    return "wallets";
  if (
    !BAG_NOUN.test(title) &&
    /\block\b|pillow|toiletry|organi[sz]er|packing cube|luggage tag|luggage cover|pouch|passport|kit\b|fanny|waist/.test(
      t,
    )
  )
    return "travel-accessories";
  if (/\bschool\b|\bwiki\b/.test(t)) return "school-bags";
  if (/\bkids?\b|junior|toddler/.test(title)) return "kids-bags";
  if (
    /duffle|duffel|travel bag|weekender|holdall/.test(t) ||
    (/overnighter/.test(t) && !/backpack/.test(t))
  )
    return "duffel-bags";
  if (
    /trolley|luggage|suitcase|spinner|\bcabin\b|check-?in|hard ?case|\bhl\b|\bsl\b|strolley/.test(
      t,
    ) ||
    /^(soft|hard|softside|hardside)/.test(p.type.toLowerCase())
  )
    if (!/backpack|rucksack/.test(title)) return "trolley-bags";
  if (
    /rucksack|trek|hiking|\bgym\b|\bsports?\b(?! sling)/.test(title) &&
    !/laptop|office|formal/.test(title)
  )
    return "sports-bags";
  if (
    /messenger|briefcase|laptop (bag|tote|handbag|sleeve|satchel)|laptop compatible tote|business|formal backpack|office/.test(
      t,
    )
  )
    return "office-bags";
  if (
    /tote|satchel|sling|hobo|clutch|baguette|frame bag|crossbody|cross body|bucket|handbag|potli|shoulder bag/.test(
      t,
    )
  )
    return "ladies-handbags";
  if (/backpack|daypack|day pack|\bbp\b|bag ?pack/.test(t)) return "college-backpacks";
  return null;
}

const COLOUR_WORDS =
  /\b(black|white|off|red|blue|navy|pink|green|brown|tan|beige|grey|gray|choco|chocolate|wine|charcoal|mint|light|dark|gold|silver|yellow|purple|olive|teal|maroon|cream|ivory|printed|colourblock|colorblock|multi|orange|peach|lilac|lavender|rose|coral|sand|camel|khaki|mustard|burgundy|metallic|champagne|aqua|sky|jet|space|titanium)\b/g;

/** A model key so one colour per model is picked ("Brooklyn Trolley Bag - Blue" → "brooklyn"). */
export function modelKey(p, brandWords) {
  let t = p.title.toLowerCase().split(/ - | \| |,|\(/)[0];
  for (const w of brandWords) t = t.replaceAll(w.toLowerCase(), " ");
  for (const c of p.colours) if (c) t = t.replaceAll(c.toLowerCase(), " ");
  t = t.replace(COLOUR_WORDS, " ");
  t = t
    .replace(
      /\b(select|luxe|signature|paris|sport|trolleys?|bags?|backpacks?|rucksacks?|laptop|hard|soft|luggage|cabin|small|medium|large|extra|travel|wheel|zip|around|compartment|set|of|with|and|the|\d+w|\d+(\.\d+)?\s?(l|ltrs?|litres?|cm)?)\b/g,
      " ",
    )
    .replace(/[^a-z0-9 ]/g, " ")
    .trim();
  return t.split(/\s+/).slice(0, 2).join(" ") || p.title.toLowerCase();
}

/** Shopper-friendly name: the brand's own title without SEO tails. */
const NOUN = {
  "trolley-bags": "trolley",
  "duffel-bags": "duffle",
  "college-backpacks": "backpack",
  "school-bags": "school backpack",
  "office-bags": "laptop bag",
  "ladies-handbags": "handbag",
  wallets: "wallet",
  "sports-bags": "rucksack",
  "kids-bags": "kids' bag",
  "travel-accessories": "travel accessory",
};
export function cleanTitle(title, brand, category) {
  const noun = NOUN[category];
  let n = title
    .split("|")[0]
    .replace(/\s*-?\s*\([^)]*\)/g, " ")
    .replace(/\s+-\s+[^-]{1,30}$/, (m) => (m.trim().split(/\s+/).length <= 4 ? "" : m))
    .replace(/\s+(AST|E|H)$/g, "")
    .replace(/^VIP\s+(Aristocrat|Carlton|Caprese|Skybags)\b/i, "$1")
    .replace(/\s*[-_]\s*[A-Z][a-z]+(?:[_ &]+[A-Z][a-z]+)*$/, (m) =>
      /[_]|^-\S/.test(m.trim()) ? "" : m,
    )
    .replace(/_/g, " ")
    .replace(/\bMermory\b/g, "Memory")
    .replace(/\s+with\s+.*$/i, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+-\s*$/, "")
    .trim();
  if (n === n.toUpperCase()) n = titleCase(n);
  // Shouty model names ("Caprese VIENNA Tote") read as names, codes stay (HP, GPS).
  n = n.replace(/\b[A-Z]{3,}\b/g, (w) =>
    ["GPS", "TSA", "CSK", "USB", "VIP", "RFID", "LED"].includes(w)
      ? w
      : w[0] + w.slice(1).toLowerCase(),
  );
  n = n.replace(/\bSet Of\b/g, "Set of");
  if (!n.toLowerCase().includes(brand.toLowerCase())) n = `${brand} ${n}`;
  // Bare model names ("American Tourister Alpine") get the kind of bag.
  if (
    noun &&
    !/\b(bags?|backpacks?|totes?|slings?|handbags?|satchels?|duffles?|duffels?|clutch|trolleys?|strolley|rucksacks?|daypacks?|wallets?|pouch|pillow|holder|organi[sz]er|kit|purse|luggage|set of \d|crossbody|baguette|hobo|briefcase|messenger|case|sleeve|pack|lock|cover|suitcase)\b/i.test(
      n,
    )
  )
    n = `${n} ${noun}`;
  return n.length > 70 ? n.slice(0, 67).replace(/\s+\S*$/, "") + "…" : n;
}

const SIZE_WORDS = /^(cabin|small|medium|large|extra large|x-?large|set of \d|\d{2,3}\s?(cm|l))$/i;
function sizesFor(p) {
  const fromOpts = p.sizes.filter((s) => SIZE_WORDS.test(s.trim())).map((s) => titleCase(s));
  if (fromOpts.length) return fromOpts.slice(0, 4);
  const t = p.title.toLowerCase();
  const out = [];
  for (const m of t.matchAll(/(\d{2,3})\s?(cm|l\b|ltrs?|litres?|liters?)/g))
    out.push(m[2] === "cm" ? `${m[1]} cm` : `${m[1]} L`);
  for (const w of ["cabin", "small", "medium", "large"])
    if (new RegExp(`\\b${w}\\b`).test(t)) out.push(titleCase(w));
  const set = t.match(/set of (\d)/);
  if (set) out.push(`Set of ${set[1]}`);
  return [...new Set(out)].slice(0, 3);
}
function coloursFor(p) {
  let c = p.colours.filter((x) => x && !/default/i.test(x));
  if (!c.length) {
    const tail = p.title.split(/ - /)[1];
    if (tail && tail.length < 30) c = [tail];
  }
  return c.slice(0, 4).map((x) => titleCase(x.replace(/[-_]/g, " ").trim()));
}

// ───────────── images ─────────────
/** If a photo's corners share a light grey backdrop, lift it to white and trim it. */
async function whitenBackdrop(buf) {
  const { data, info } = await sharp(buf)
    .resize(40, 40, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (x, y, c) => data[(y * info.width + x) * info.channels + c];
  const pts = [
    [0, 0],
    [39, 0],
    [0, 39],
    [39, 39],
  ];
  const bg = [0, 1, 2].map((c) => Math.min(...pts.map(([x, y]) => at(x, y, c))));
  const spread =
    Math.max(...pts.flatMap(([x, y]) => [0, 1, 2].map((c) => at(x, y, c)))) - Math.min(...bg);
  if (Math.min(...bg) < 200 || Math.min(...bg) > 248 || spread > 18) return buf;
  return sharp(buf)
    .linear(
      bg.map((v) => 255 / Math.max(200, v - 3)),
      [0, 0, 0],
    )
    .trim({ background: "#ffffff", threshold: 14 })
    .toBuffer();
}

/** Frame a product photo for 4:3 cards: studio shots are trimmed and centred on white. */
async function frame(buf, file, { studioOnly = false } = {}) {
  const img = sharp(buf, { failOn: "none" }).rotate();
  const { width = 0, height = 0 } = await img.metadata();
  if (width < 400 || height < 400) return false;
  const { data, info } = await sharp(buf)
    .resize(40, 40, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const px = (x, y) => {
    const i = (y * info.width + x) * info.channels;
    return Math.min(data[i], data[i + 1], data[i + 2]);
  };
  // Studio shot: the four corners are near-white (the product may touch an edge).
  const corner = (x0, y0) => {
    let white = 0;
    for (let y = y0; y < y0 + 6; y++) for (let x = x0; x < x0 + 6; x++) if (px(x, y) > 226) white++;
    return white / 36;
  };
  const corners = [corner(0, 0), corner(34, 0), corner(0, 34), corner(34, 34)];
  // …or a light, colourless, even backdrop (light grey studio paper).
  const rgb = (x, y) => {
    const i = (y * info.width + x) * info.channels;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const cs = [rgb(1, 1), rgb(38, 1), rgb(1, 38), rgb(38, 38)];
  const greys = cs.map(([r, g, b]) => Math.min(r, g, b));
  const neutral = cs.every(([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b) <= 14);
  const studio =
    corners.filter((c) => c > 0.8).length >= 3 ||
    (neutral && Math.min(...greys) >= 200 && Math.max(...greys) - Math.min(...greys) <= 28);
  const W = 1200;
  const H = 900;
  if (!studio && studioOnly) return false;
  let mode = "cover";
  if (studio) {
    mode = "studio";
    // Off-white studio backdrops (light grey, cream) become pure white so every
    // card reads as one catalogue: scale each channel so the backdrop hits 255.
    const bg = [0, 1, 2].map((c) => {
      const vals = [];
      for (const [x, y] of [
        [1, 1],
        [38, 1],
        [1, 38],
        [38, 38],
      ])
        vals.push(data[(y * info.width + x) * info.channels + c]);
      return Math.max(200, Math.min(...vals) - 2);
    });
    let trimmed = await sharp(buf, { failOn: "none" })
      .rotate()
      .flatten({ background: "#ffffff" })
      .linear(
        bg.map((v) => 255 / v),
        [0, 0, 0],
      )
      .trim({ background: "#ffffff", threshold: 14 })
      .toBuffer();
    // Some photos put a grey backdrop inside a white border: once the border is
    // trimmed, whiten the inner backdrop too.
    trimmed = await whitenBackdrop(trimmed);
    await sharp(trimmed)
      .resize(Math.round(W * 0.84), Math.round(H * 0.86), {
        fit: "inside",
        withoutEnlargement: false,
      })
      .toBuffer()
      .then((inner) =>
        sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } })
          .composite([{ input: inner, gravity: "centre" }])
          .jpeg({ quality: 84, mozjpeg: true })
          .toFile(file),
      );
  } else if (neutral && Math.min(...greys) >= 170) {
    mode = "contain";
    // A plain light backdrop that isn't even enough to whiten (a close crop):
    // show the whole photo, padded with its own backdrop colour, never cropped.
    const avg = [0, 1, 2].map((c) => Math.round(cs.reduce((n, px) => n + px[c], 0) / cs.length));
    await sharp(buf, { failOn: "none" })
      .rotate()
      .resize(W, H, { fit: "contain", background: { r: avg[0], g: avg[1], b: avg[2] } })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(file);
  } else {
    await sharp(buf, { failOn: "none" })
      .rotate()
      .resize(W, H, { fit: "cover", position: sharp.strategy.attention })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toFile(file);
  }
  return mode;
}

// ───────────── videos (Shopify product media) ─────────────
async function productVideo(feed, p) {
  if (feed.kind !== "shopify" || !p.handle) return null;
  const txt = await get(`${feed.url}/products/${p.handle}.js`);
  if (!txt) return null;
  try {
    const media = JSON.parse(txt).media ?? [];
    for (const m of media) {
      if (m.media_type !== "video") continue;
      const mp4 = (m.sources ?? [])
        .filter((s) => s.format === "mp4" && s.url)
        .sort((a, b) => Math.abs((a.height ?? 0) - 1080) - Math.abs((b.height ?? 0) - 1080))[0];
      if (mp4)
        return {
          url: mp4.url.startsWith("//") ? `https:${mp4.url}` : mp4.url,
          duration: m.duration,
        };
    }
  } catch {
    /* not JSON */
  }
  return null;
}

// ───────────── main ─────────────
const rows = parseCSV(fs.readFileSync(CSV_PATH, "utf8"));
const state = fs.existsSync(STATE_PATH)
  ? JSON.parse(fs.readFileSync(STATE_PATH, "utf8"))
  : { rows: {} };
const manifest = JSON.parse(fs.readFileSync(VIDEOS_PATH, "utf8"));
const byId = new Map(rows.map((r) => [r.id, r]));
const codeFor = (s) =>
  s.id
    .replace(/[^a-z]/gi, "")
    .slice(0, 3)
    .toUpperCase();
const report = [];

for (const supplier of suppliers) {
  const feed = supplier.feed;
  if (!feed || (ONLY && supplier.id !== ONLY)) continue;
  console.log(`\n${supplier.name}: ${feed.url}`);
  const products =
    feed.kind === "shopify" ? await shopifyProducts(feed) : await magentoProducts(feed);
  const brandWords = [...supplier.brands, supplier.name, ...(feed.dropWords ?? [])];
  /** Which of our brand names a product belongs to (null: not one we stock). */
  const brandOf = (p) => {
    const hay = `${p.vendor} ${p.title}`.toLowerCase();
    if (
      feed.vendors &&
      !feed.vendors.some((v) => p.vendor.toLowerCase().startsWith(v.toLowerCase())) &&
      !feed.titlePrefix
    )
      return null;
    if (feed.titlePrefix) {
      const tt = p.title.toLowerCase().replace(/^vip\s+(?=aristocrat|carlton|caprese)/, "");
      const b = supplier.brands.find((x) => tt.startsWith(x.toLowerCase()));
      if (b) return b;
      if (feed.vendors?.some((v) => p.vendor.toLowerCase() === v.toLowerCase()))
        return supplier.brands[0];
      return null;
    }
    return supplier.brands.find((b) => hay.includes(b.toLowerCase())) ?? supplier.brands[0];
  };

  const groups = new Map();
  let considered = 0;
  for (const p of products) {
    if (!p.available || !p.image) continue;
    const brand = brandOf(p);
    if (!brand) continue;
    const category = classify(p);
    if (!category || (feed.categories && !feed.categories.includes(category))) continue;
    considered++;
    const arr = groups.get(category) ?? [];
    arr.push({ ...p, brand, category });
    groups.set(category, arr);
  }
  const picks = [];
  for (const [category, list] of groups) {
    list.sort((a, b) => b.score - a.score);
    const seen = new Set();
    const quota = feed.per?.[category] ?? PER;
    if (quota <= 0) continue;
    for (const p of list) {
      const k = `${p.brand}|${modelKey(p, brandWords)}`;
      if (seen.has(k)) continue;
      seen.add(k);
      picks.push(p);
      if (picks.filter((x) => x.category === category).length >= quota) break;
    }
  }
  console.log(
    `  ${products.length} products, ${considered} on sale in our categories, ${picks.length} picked`,
  );
  report.push(`${supplier.name}: ${picks.length} items (${[...groups.keys()].join(", ")})`);
  if (DRY) {
    for (const p of picks)
      console.log(`   [${p.category}] ${p.brand} · ${cleanTitle(p.title, p.brand, p.category)}`);
    continue;
  }

  const idFor = (p) => `${codeFor(supplier)}-${sha(p.key).toUpperCase()}`;
  const clipFile = (p) => path.join(CAT_DIR, supplier.id, `${idFor(p).toLowerCase()}.mp4`);

  // Product videos: look through the picks first, then other products in our
  // categories (a product with a video is worth showing), until a few are found.
  if (feed.kind === "shopify" && MAX_VIDEOS > 0) {
    let found = picks.filter((p) => fs.existsSync(clipFile(p))).length;
    const pickedModels = new Set(picks.map((p) => `${p.brand}|${modelKey(p, brandWords)}`));
    const rest = [...groups.entries()]
      .filter(([cat]) => (feed.per?.[cat] ?? PER) > 0)
      .flatMap(([, list]) => list)
      .filter((p) => !picks.includes(p))
      .sort((a, b) => b.score - a.score);
    const pool = [...picks, ...rest].slice(0, VIDEO_SCAN);
    for (const p of pool) {
      if (found >= MAX_VIDEOS) break;
      const model = `${p.brand}|${modelKey(p, brandWords)}`;
      if (!picks.includes(p) && pickedModels.has(model)) continue;
      if (fs.existsSync(clipFile(p))) {
        // Already have its video (from an earlier run): keep the product.
        if (!picks.includes(p)) {
          picks.push(p);
          pickedModels.add(model);
          found++;
        }
        continue;
      }
      const v = await productVideo(feed, p);
      if (!v || (v.duration ?? 0) / 1000 > 120) continue;
      p.video = v;
      found++;
      if (!picks.includes(p)) {
        picks.push(p);
        pickedModels.add(model);
      }
    }
  }

  const imgDir = path.join(CAT_DIR, supplier.id, "img");
  fs.mkdirSync(imgDir, { recursive: true });
  const keep = new Set();
  const firstInCat = new Set();
  for (const p of picks) {
    const id = idFor(p);
    keep.add(id);
    const existing = byId.get(id);
    if (
      existing &&
      (existing.origin !== ORIGIN || (state.rows[id] && state.rows[id] !== rowHash(existing)))
    ) {
      console.log(`  ${id} edited by hand, kept`);
      continue;
    }
    const file = path.join(imgDir, `${id.toLowerCase()}.jpg`);
    if (!fs.existsSync(file) || REFRESH || REFRAME) {
      // The main photo, unless it's a close-up or lifestyle shot and one of the
      // next gallery photos is a clean studio shot of the whole bag.
      const abs = (u) => (u.startsWith("//") ? `https:${u}` : u);
      const first = await get(abs(p.image), { binary: true });
      let ok = first ? await frame(first, file, { studioOnly: true }).catch(() => false) : false;
      for (const alt of ok ? [] : (p.alternates ?? [])) {
        const buf = await get(abs(alt), { binary: true });
        if (buf && (ok = await frame(buf, file, { studioOnly: true }).catch(() => false))) break;
      }
      if (!ok && first) ok = await frame(first, file).catch(() => false);
      // A lifestyle crop is no way to see a bag: skip the product (unless its
      // video carries it).
      if (ok === "cover" && !p.video && !fs.existsSync(clipFile(p))) {
        fs.rmSync(file, { force: true });
        ok = false;
      }
      if (!ok) {
        console.log(`  ${p.title}: no clear product photo, skipped`);
        keep.delete(id);
        continue;
      }
    }
    const name = cleanTitle(p.title, p.brand, p.category);
    const colours = coloursFor(p);
    const row = {
      id,
      name,
      brand: p.brand,
      category: p.category,
      colours: colours.join("|"),
      sizes: sizesFor(p).join("|"),
      stock: "on-order",
      featured: firstInCat.has(p.category) ? "" : "yes",
      image: path.relative(path.join(root, "content"), file).split(path.sep).join("/"),
      alt: `${name}${colours[0] && !name.toLowerCase().includes(colours[0].toLowerCase()) ? `, ${colours[0].toLowerCase()}` : ""}: ${p.brand} catalogue photo`,
      source_url: p.url,
      origin: ORIGIN,
    };
    firstInCat.add(p.category);
    if (existing) Object.assign(existing, row);
    else {
      rows.push(row);
      byId.set(id, row);
    }
    state.rows[id] = rowHash(row);

    // Product video → reel.
    {
      const clipName = id.toLowerCase();
      const clipId = `${supplier.id}-${clipName}`;
      const dest = clipFile(p);
      if (p.video && !fs.existsSync(dest)) {
        const v = p.video;
        const tmp = path.join(os.tmpdir(), `${clipName}-src.mp4`);
        const buf = await get(v.url, { binary: true });
        if (buf) {
          fs.writeFileSync(tmp, buf);
          const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), "clip-"));
          try {
            // Keep a compact copy as the source (the build re-encodes it from here).
            await processClip(tmp, clipName, tmpOut);
            fs.copyFileSync(path.join(tmpOut, `${clipName}.mp4`), dest);
            console.log(`  video: ${name}`);
          } catch (e) {
            console.log(`  video for ${name} failed: ${e.message}`);
          }
          fs.rmSync(tmp, { force: true });
          fs.rmSync(tmpOut, { recursive: true, force: true });
        }
      }
      if (fs.existsSync(dest)) {
        let clip = manifest.clips.find((c) => c.id === clipId);
        if (!clip) manifest.clips.push((clip = { id: clipId }));
        Object.assign(clip, {
          caption: name.replace(new RegExp(`^${p.brand}\\s+`, "i"), ""),
          name,
          alt: `${name}: product video from ${p.brand}`,
          category: p.category,
          supplier: supplier.id,
          item: id,
        });
      }
    }
  }
  // Rows from earlier runs that are no longer picked (sold out, delisted) go,
  // unless edited by hand.
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (r.origin !== ORIGIN || !r.id.startsWith(codeFor(supplier) + "-") || keep.has(r.id))
      continue;
    if (state.rows[r.id] && state.rows[r.id] !== rowHash(r)) continue;
    rows.splice(i, 1);
    delete state.rows[r.id];
    fs.rmSync(path.join(imgDir, `${r.id.toLowerCase()}.jpg`), { force: true });
    // …and so does its product video and reel.
    fs.rmSync(path.join(CAT_DIR, supplier.id, `${r.id.toLowerCase()}.mp4`), { force: true });
    manifest.clips = manifest.clips.filter((c) => c.item !== r.id);
  }
}

if (!DRY) {
  // Branded starter rows (no photo, no model) give way once a brand has real items.
  const withReal = new Set(rows.filter((r) => r.origin === ORIGIN).map((r) => r.brand));
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (r.origin === "starter" && !r.image && r.brand !== "Hinglaj Select") {
      const sup = suppliers.find((s) => s.brands.includes(r.brand));
      if (sup && sup.brands.some((b) => withReal.has(b))) rows.splice(i, 1);
    }
  }
  fs.writeFileSync(CSV_PATH, toCSV(HEADER, rows));
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + "\n");
  fs.writeFileSync(VIDEOS_PATH, JSON.stringify(manifest, null, 2) + "\n");
}
console.log("\n" + report.join("\n"));
