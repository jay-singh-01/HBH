/**
 * Performance budgets (brief §8), checked against the production build.
 * Fails (exit 1) if any budget is exceeded. Run after `npm run build`.
 *  - initial-route JS ≤ 180 KB gzipped (every route)
 *  - hero illustration ≤ 120 KB
 *  - initial fonts ≤ 120 KB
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

// Hero illustration: the inline hero SVG in the home page HTML.
const home = fs.readFileSync(path.join(client, "index.html"), "utf8");
const hero = home.match(/<svg[^>]*class="hb [^"]*"[\s\S]*?<\/svg>/)?.[0] ?? "";
report("hero illustration (inline SVG, gz)", gz(Buffer.from(hero)), 120 * KB);

// Fonts that can load on first view: the latin display + UI faces and the script subsets.
const fonts = fs
  .readdirSync(path.join(client, "assets"))
  .filter((f) => /(bricolage-grotesque-latin-wght|anek-latin-latin-wght|subset).*\.woff2$/.test(f));
const fontBytes = fonts.reduce((s, f) => s + fs.statSync(path.join(client, "assets", f)).size, 0);
report(`initial fonts (${fonts.length} files)`, fontBytes, 120 * KB);

process.exit(failed ? 1 : 0);
