/**
 * Subsets the Kannada and Devanagari fonts to only the characters the site
 * uses (scanned from content/ and app/), so each script accent costs a few KB
 * instead of 100–250 KB. Runs before every build; re-run after adding text.
 */
import fs from "node:fs";
import path from "node:path";
import subsetFont from "subset-font";

const root = path.resolve(import.meta.dirname, "..");
const scan = ["content", "app"];
const exts = new Set([".ts", ".tsx", ".json", ".csv", ".md"]);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (exts.has(path.extname(e.name))) out.push(p);
  }
  return out;
}

const text = scan
  .flatMap((d) => walk(path.join(root, d)))
  .map((f) => fs.readFileSync(f, "utf8"))
  .join("");
const pick = (re) => [...new Set(text.match(re) ?? [])].join("");
// Joiners (ZWJ/ZWNJ) are needed for correct conjunct shaping.
const kannada = pick(/[ಀ-೿]/g) + "‌‍";
const devanagari = pick(/[ऀ-ॿ]/g) + "‌‍";

const jobs = [
  {
    src: "@fontsource-variable/anek-kannada/files/anek-kannada-kannada-wght-normal.woff2",
    out: "anek-kannada-subset.woff2",
    chars: kannada,
  },
  {
    src: "@fontsource-variable/anek-devanagari/files/anek-devanagari-devanagari-wght-normal.woff2",
    out: "anek-devanagari-subset.woff2",
    chars: devanagari,
  },
];

for (const job of jobs) {
  const input = fs.readFileSync(path.join(root, "node_modules", job.src));
  const output = await subsetFont(input, job.chars, {
    targetFormat: "woff2",
    variationAxes: { wght: { min: 400, max: 800 } },
  });
  fs.writeFileSync(path.join(root, "app/styles/fonts", job.out), output);
  console.log(
    `fonts: ${job.out} ${(output.length / 1024).toFixed(1)} KB (${job.chars.length} chars)`,
  );
}
