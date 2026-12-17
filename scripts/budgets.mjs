/**
 * Performance budgets (brief §8), checked against the production build.
 * Fails (exit 1) if any budget is exceeded. Run after `npm run build`.
 *  - initial-route JS ≤ 180 KB gzipped (every route)
 *  - hero photograph ≤ 120 KB (the largest AVIF a desktop loads)
 *  - initial fonts ≤ 160 KB
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const client = path.resolve(import.meta.dirname, "../build/client");
const KB = 1024;
const gz = (buf) => zlib.gzipSync(buf, { level: 9 }).length;
const pages = [
  "/",
  "/bags",
  "/bags/school-bags",
  "/brands",
  "/brands/skybags",
  "/wholesale",
  "/bulk-order",
  "/visit",
  "/order-list",
  "/about",
];
let failed = false;
const report = (label, value, limit) => {
  const ok = value <= limit;
  if (!ok) failed = true;
  console.log(
    `${ok ? "✓" : "✗"} ${label.padEnd(44)} ${(value / KB).toFixed(1).padStart(7)} KB  (budget ${limit / KB} KB)`,
  );
};

for (const p of pages) {
  const file = path.join(client, p === "/" ? "index.html" : `${p}/index.html`);
  const html = fs.readFileSync(file, "utf8");
  const js = new Set(
    [...html.matchAll(/<link rel="modulepreload" href="([^"]+)"/g)].map((m) => m[1]),
  );
  for (const m of html.matchAll(/import\s*(?:\(\s*)?"(\/assets\/[^"]+\.js)"/g)) js.add(m[1]);
  let total = 0;
  for (const src of js) total += gz(fs.readFileSync(path.join(client, src)));
  report(`initial JS ${p}`, total, 180 * KB);
}

// Hero photograph: the 1440 AVIF of the photo the hero names (the LCP image).
const home = fs.readFileSync(path.join(client, "index.html"), "utf8");
const heroSrc = home.match(/id="hero"[\s\S]*?(\/img\/[^" ,]+-1440\.avif)/)?.[1];
// No hero photograph found counts as over budget, so a broken hero cannot pass.
const heroBytes = heroSrc ? fs.statSync(path.join(client, heroSrc)).size : Infinity;
report(`hero photograph ${heroSrc ?? "(none found)"}`, heroBytes, 120 * KB);

// Fonts that can load on first view: the latin display + UI faces and the script subsets.
const fonts = fs
  .readdirSync(path.join(client, "assets"))
  .filter((f) => /(fraunces-latin-wght|anek-latin-latin-wght|subset).*\.woff2$/.test(f));
const fontBytes = fonts.reduce((s, f) => s + fs.statSync(path.join(client, "assets", f)).size, 0);
// 160 KB: the display serif needs its upright and italic faces on first view.
report(`initial fonts (${fonts.length} files)`, fontBytes, 160 * KB);

process.exit(failed ? 1 : 0);
