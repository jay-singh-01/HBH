/**
 * 1200×630 Open Graph images, rendered with sharp at build time (prerender).
 * Text uses the site's display font: a static TTF instance is made from the
 * Fontsource file and handed to librsvg via a private fontconfig.
 */
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import subsetFont from "subset-font";
import type { BagArt as Kind } from "@content/categories";
import { BagArt } from "~/components/BagArt";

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

/** Wrap a title into at most 3 lines of ~maxChars. */
function wrap(text: string, maxChars: number) {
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
  return lines.slice(0, 3);
}

export async function ogImage({
  kicker,
  title,
  sub,
  art,
  code,
}: {
  kicker: string;
  title: string;
  sub: string;
  art: Kind;
  code: string;
}) {
  ready ??= setup();
  const sharp = await ready;
  const bag = renderToStaticMarkup(createElement(BagArt, { kind: art }))
    .replace(/^<svg[^>]*>/, "")
    .replace(/<\/svg>$/, "");
  const lines = wrap(title, 16);
  const size = lines.length > 2 ? 84 : 100;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><radialGradient id="g" cx=".2" cy="0" r="1"><stop offset="0" stop-color="#24406B" stop-opacity=".55"/><stop offset="1" stop-color="#101114" stop-opacity="0"/></radialGradient></defs>
  <rect width="1200" height="630" fill="#101114"/><rect width="1200" height="630" fill="url(#g)"/>
  <path d="M0 610 H1200" stroke="#D4A537" stroke-width="4" stroke-dasharray="18 12"/>
  <g transform="translate(760 70) rotate(4 190 245)">
    <path d="M44 0 H336 L380 44 V490 H0 V44 Z" fill="#F4F1EA"/>
    <circle cx="190" cy="36" r="16" fill="#101114" stroke="#D4A537" stroke-width="6"/>
    <text x="40" y="96" font-family="Anek Latin" font-weight="600" font-size="22" letter-spacing="5" fill="#5d5a53">HBX</text>
    <text x="340" y="96" text-anchor="end" font-family="Anek Latin" font-weight="600" font-size="22" letter-spacing="5" fill="#5d5a53">${esc(code)}</text>
    <path d="M110 89 H270" stroke="#5d5a53" stroke-width="2" stroke-dasharray="6 6"/>
    <rect x="30" y="120" width="320" height="320" rx="24" fill="#E9E4D8"/>
    <svg x="40" y="130" width="300" height="300" viewBox="0 0 200 200">${bag}</svg>
  </g>
  <text x="80" y="120" font-family="Anek Latin" font-weight="600" font-size="28" letter-spacing="5" fill="#D4A537">${esc(kicker.toUpperCase())}</text>
  ${lines.map((l, i) => `<text x="76" y="${230 + i * size * 0.98}" font-family="Bricolage Grotesque" font-weight="800" font-size="${size}" letter-spacing="-3" fill="#F4F1EA">${esc(l)}</text>`).join("")}
  <text x="80" y="540" font-family="Anek Latin" font-weight="600" font-size="30" fill="#a9a49a">${esc(sub)}</text>
  </svg>`;
  return sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true, quality: 90 })
    .toBuffer();
}
