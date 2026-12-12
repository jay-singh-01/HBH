/**
 * App icons (incl. maskable), favicon, and iOS launch screens, from SVG.
 * Output is committed to public/. Re-run after changing the mark: node scripts/icons.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const pub = path.resolve(import.meta.dirname, "../public");
fs.mkdirSync(path.join(pub, "icons"), { recursive: true });
fs.mkdirSync(path.join(pub, "splash"), { recursive: true });

/** The mark: a luggage tag with a zip pull, on leather. `pad` shrinks it for maskable safe zones. */
const mark = (size, { pad = 0.14, round = true, bg = "#3a2414" } = {}) => {
  const s = size;
  const inner = s * (1 - pad * 2);
  const o = s * pad;
  const u = inner / 100;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs><radialGradient id="g" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#6a4220"/><stop offset="1" stop-color="${bg}"/></radialGradient></defs>
  <rect width="${s}" height="${s}" rx="${round ? s * 0.22 : 0}" fill="url(#g)"/>
  <g transform="translate(${o} ${o})">
    <path d="M${22 * u} ${8 * u} H${78 * u} L${92 * u} ${22 * u} V${92 * u} H${8 * u} V${22 * u} Z" fill="#FF5B24"/>
    <path d="M${16 * u} ${28 * u} V${84 * u} H${84 * u} V${28 * u}" fill="none" stroke="#101114" stroke-opacity=".35" stroke-width="${2.2 * u}" stroke-dasharray="${4 * u} ${3 * u}"/>
    <circle cx="${50 * u}" cy="${21 * u}" r="${6.5 * u}" fill="#101114" stroke="#D4A537" stroke-width="${3 * u}"/>
    <text x="${50 * u}" y="${66 * u}" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="${32 * u}" fill="#101114" letter-spacing="${-1 * u}">HB</text>
    <text x="${50 * u}" y="${80 * u}" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="${8.5 * u}" fill="#101114" letter-spacing="${2.4 * u}">HBX</text>
  </g></svg>`;
};

const png = (svg, file) =>
  sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(path.join(pub, file));

fs.writeFileSync(path.join(pub, "favicon.svg"), mark(64, { pad: 0.06 }));
await png(mark(192), "icons/icon-192.png");
await png(mark(512), "icons/icon-512.png");
await png(mark(512, { pad: 0.22, round: false }), "icons/maskable-512.png");
await png(mark(180, { pad: 0.12, round: false }), "icons/apple-touch-icon.png");

// iOS launch screens (portrait): leather, the mark, and a brass zip down the middle.
const screens = [
  [430, 932, 3],
  [393, 852, 3],
  [390, 844, 3],
  [428, 926, 3],
  [375, 812, 3],
  [414, 896, 2],
  [375, 667, 2],
  [402, 874, 3],
  [440, 956, 3],
];
for (const [w, h, r] of screens) {
  const W = w * r;
  const H = h * r;
  const m = 120 * r;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><radialGradient id="g" cx=".3" cy=".1" r="1"><stop offset="0" stop-color="#5a3a1f"/><stop offset="1" stop-color="#2a190d"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <rect x="${W / 2 - 5 * r}" y="0" width="${10 * r}" height="${H}" fill="#16110c"/>
    <path d="M${W / 2} 0 V${H}" stroke="#D4A537" stroke-width="${7 * r}" stroke-dasharray="${6 * r} ${6 * r}"/>
    <g transform="translate(${W / 2 - m / 2} ${H / 2 - m / 2})">${mark(m, { pad: 0.1 })
      .replace(/^<svg[^>]*>/, "")
      .replace(/<\/svg>$/, "")}</g>
  </svg>`;
  await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true })
    .toFile(path.join(pub, `splash/iphone-${W}x${H}.png`));
}
console.log("icons: done");
