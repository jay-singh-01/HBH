/**
 * 1200×630 link-preview images (Open Graph), rendered with sharp at build time
 * (prerender). Built for WhatsApp first: a JPEG of about 100–200 KB, the shop's
 * name and the page title on the left (the part WhatsApp always shows), and
 * real photos on the right: a category photo with real catalogue products, a
 * brand's own catalogue products, or a mix for the home page.
 *
 * Text uses the site's fonts: static TTF instances are made from the
 * Fontsource files and handed to librsvg via a private fontconfig.
 */
import fs from "node:fs";
import path from "node:path";
import subsetFont from "subset-font";

const root = process.cwd();
const fontDir = path.join(root, ".cache/og-fonts");
let ready: Promise<typeof import("sharp").default> | null = null;

async function setup() {
  fs.mkdirSync(fontDir, { recursive: true });
  const ascii =
    Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join("") + "’·—–&";
  const make = async (pkg: string, file: string, out: string, wght: number) => {
    const p = path.join(fontDir, out);
    if (fs.existsSync(p)) return;
    const src = fs.readFileSync(path.join(root, "node_modules", pkg, "files", file));
    fs.writeFileSync(
      p,
      await subsetFont(src, ascii, { targetFormat: "truetype", variationAxes: { wght } }),
    );
  };
  await make(
    "@fontsource-variable/bricolage-grotesque",
    "bricolage-grotesque-latin-wght-normal.woff2",
    "Bricolage-800.ttf",
    800,
  );
  await make(
    "@fontsource-variable/anek-latin",
    "anek-latin-latin-wght-normal.woff2",
    "Anek-600.ttf",
    600,
  );
  const conf = path.join(fontDir, "fonts.conf");
  fs.writeFileSync(
    conf,
    `<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd"><fontconfig><dir>${fontDir}</dir><cachedir>${fontDir}/cache</cachedir></fontconfig>`,
  );
  process.env.FONTCONFIG_FILE = conf;
  return (await import("sharp")).default;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Wrap a title into at most `max` lines of ~maxChars. */
function wrap(text: string, maxChars: number, max = 3) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > maxChars && line) {
      lines.push(line);
      line = w;
    } else line = (line + " " + w).trim();
  }
  if (line) lines.push(line);
  if (lines.length > max) {
    const kept = lines.slice(0, max);
    kept[max - 1] = kept[max - 1]!.replace(/\s*\S*$/, "") + "…";
    return kept;
  }
  return lines;
}

export interface OgSpec {
  kicker: string;
  title: string;
  sub: string;
  /**
   * The picture side. `cover`: one photo filling the right half (labelled
   * "Representative photo" when `representative`), optionally with up to three
   * product tiles over it. `grid`: up to four product photos on white tiles.
   */
  layout: "cover" | "grid";
  cover?: string;
  representative?: boolean;
  products?: string[];
  /** Small line under the tiles, e.g. "Product photos: Safari catalogue". */
  credit?: string;
  /** The green pill (only when it's true, e.g. a WhatsApp number is set). */
  cta?: string;
  /** Shown instead of the pill when there is no `cta`. */
  note?: string;
}

const W = 1200;
const H = 630;
const SPLIT = 560;

async function rounded(
  sharp: typeof import("sharp").default,
  buf: Buffer,
  w: number,
  h: number,
  r: number,
) {
  const mask = Buffer.from(
    `<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}"/></svg>`,
  );
  return sharp(buf)
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
}

/** A product photo centred on a white rounded tile. */
async function tile(sharp: typeof import("sharp").default, file: string, size: number) {
  const pad = Math.round(size * 0.08);
  const inner = await sharp(file)
    .flatten({ background: "#ffffff" })
    .trim({ background: "#ffffff", threshold: 12 })
    .resize(size - pad * 2, size - pad * 2, { fit: "contain", background: "#ffffff" })
    .flatten({ background: "#ffffff" })
    .toBuffer();
  const base = await sharp({
    create: { width: size, height: size, channels: 3, background: "#ffffff" },
  })
    .composite([{ input: inner, left: pad, top: pad }])
    .png()
    .toBuffer();
  return rounded(sharp, base, size, size, 22);
}

export async function ogImage(spec: OgSpec) {
  ready ??= setup();
  const sharp = await ready;
  const exists = (f?: string) => !!f && fs.existsSync(f);
  const products = (spec.products ?? []).filter(exists);
  const layers: import("sharp").OverlayOptions[] = [];
  const right = W - SPLIT;

  if (spec.layout === "cover" && exists(spec.cover)) {
    const photo = await sharp(spec.cover!)
      .resize(right, H, { fit: "cover", position: sharp.strategy.attention })
      .toBuffer();
    layers.push({ input: photo, left: SPLIT, top: 0 });
    // Darken the bottom so tiles and the label read on any photo.
    layers.push({
      input: Buffer.from(
        `<svg width="${right}" height="${H}"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stop-color="#101114" stop-opacity="0"/><stop offset="1" stop-color="#101114" stop-opacity=".78"/></linearGradient></defs><rect width="${right}" height="${H}" fill="url(#s)"/></svg>`,
      ),
      left: SPLIT,
      top: 0,
    });
    const shown = products.slice(0, 3);
    const size = 156;
    const gap = 16;
    const x0 = W - 40 - shown.length * size - (shown.length - 1) * gap;
    for (const [i, f] of shown.entries())
      layers.push({
        input: await tile(sharp, f, size),
        left: x0 + i * (size + gap),
        top: H - 40 - size - (spec.representative ? 26 : 0),
      });
  } else {
    // Grid of up to four product photos on the warm canvas colour.
    layers.push({
      input: { create: { width: right, height: H, channels: 3, background: "#E9E4D8" } },
      left: SPLIT,
      top: 0,
    });
    const shown = products.slice(0, 4);
    const size = shown.length <= 1 ? 420 : 258;
    const gap = 22;
    const cols = shown.length <= 1 ? 1 : 2;
    const rows = Math.ceil(shown.length / cols);
    const gw = cols * size + (cols - 1) * gap;
    const gh = rows * size + (rows - 1) * gap;
    const x0 = SPLIT + Math.round((right - gw) / 2);
    const y0 = Math.round((H - gh) / 2) - (spec.credit ? 10 : 0);
    for (const [i, f] of shown.entries())
      layers.push({
        input: await tile(sharp, f, size),
        left: x0 + (i % cols) * (size + gap),
        top: y0 + Math.floor(i / cols) * (size + gap),
      });
  }

  let lines = wrap(spec.title, 13, 3);
  let size = lines.length > 2 ? 76 : lines.length > 1 ? 88 : 100;
  if (lines.at(-1)!.endsWith("…")) {
    lines = wrap(spec.title, 16, 4);
    size = 62;
  }
  const titleTop = 215;
  const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><radialGradient id="g" cx=".1" cy="0" r="1"><stop offset="0" stop-color="#24406B" stop-opacity=".6"/><stop offset="1" stop-color="#101114" stop-opacity="0"/></radialGradient></defs>
  <rect width="${SPLIT}" height="${H}" fill="#101114"/><rect width="${SPLIT}" height="${H}" fill="url(#g)"/>
  <path d="M${SPLIT - 2} 0 V${H}" stroke="#D4A537" stroke-width="4" stroke-dasharray="18 12"/>
  <rect x="64" y="64" width="54" height="54" rx="14" fill="#D4A537"/>
  <text x="91" y="101" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="26" fill="#101114">HB</text>
  <text x="134" y="88" font-family="Bricolage Grotesque" font-weight="800" font-size="27" fill="#F4F1EA">Hinglaj Bags</text>
  <text x="134" y="114" font-family="Anek Latin" font-weight="600" font-size="19" letter-spacing="2" fill="#a9a49a">DURGAD BAIL · HUBBALLI</text>
  <text x="66" y="${titleTop - 40}" font-family="Anek Latin" font-weight="600" font-size="24" letter-spacing="4" fill="#D4A537">${esc(spec.kicker.toUpperCase())}</text>
  ${lines.map((l, i) => `<text x="62" y="${titleTop + 40 + i * size * 0.96}" font-family="Bricolage Grotesque" font-weight="800" font-size="${size}" letter-spacing="-2.5" fill="#F4F1EA">${esc(l)}</text>`).join("")}
  <text x="66" y="${titleTop + 40 + (lines.length - 1) * size * 0.96 + 62}" font-family="Anek Latin" font-weight="600" font-size="27" fill="#cfc9bd">${esc(spec.sub)}</text>
  ${spec.cta ? `<rect x="64" y="${H - 104}" width="${spec.cta.length * 12.4 + 56}" height="58" rx="29" fill="#25D366"/><text x="${64 + (spec.cta.length * 12.4 + 56) / 2}" y="${H - 66}" text-anchor="middle" font-family="Anek Latin" font-weight="600" font-size="25" fill="#0b2e16">${esc(spec.cta)}</text>` : `<text x="66" y="${H - 66}" font-family="Anek Latin" font-weight="600" font-size="25" fill="#D4A537">${esc(spec.note ?? "")}</text>`}
  ${spec.layout === "cover" && spec.representative ? `<text x="${W - 40}" y="${H - 26}" text-anchor="end" font-family="Anek Latin" font-weight="600" font-size="17" fill="#F4F1EA" fill-opacity=".85">Representative photo${products.length ? " · product tiles from brand catalogues" : ""}</text>` : ""}
  ${spec.credit ? `<text x="${SPLIT + right / 2}" y="${H - 30}" text-anchor="middle" font-family="Anek Latin" font-weight="600" font-size="18" fill="#5d5a53">${esc(spec.credit)}</text>` : ""}
  </svg>`;

  return sharp({ create: { width: W, height: H, channels: 3, background: "#101114" } })
    .composite([...layers, { input: Buffer.from(text), left: 0, top: 0 }])
    .jpeg({ quality: 80, mozjpeg: true, chromaSubsampling: "4:2:0" })
    .toBuffer();
}
