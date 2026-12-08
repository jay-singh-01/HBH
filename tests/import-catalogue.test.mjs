// node --test tests/import-catalogue.test.mjs
// Re-running the catalogue import must never overwrite rows edited by hand.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { parseCSV, toCSV } from "../app/lib/csv.ts";

const script = path.resolve(import.meta.dirname, "../scripts/import-catalogue.mjs");
const run = (dir, csv) =>
  execFileSync(process.execPath, [script, "--offline", `--dir=${dir}`, `--csv=${csv}`], {
    encoding: "utf8",
  });

async function bagImage(file, colour) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="#fff"/><rect x="200" y="180" width="400" height="520" rx="90" fill="${colour}"/><rect x="280" y="420" width="240" height="180" rx="30" fill="#222"/></svg>`;
  await sharp(Buffer.from(svg)).jpeg().toFile(file);
}

test("import adds rows, skips duplicates and keeps hand edits", async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "hb-import-"));
  const dir = path.join(tmp, "catalogues");
  const sup = path.join(dir, "skybags");
  fs.mkdirSync(sup, { recursive: true });
  const csv = path.join(tmp, "catalogue.csv");
  const header = [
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
  fs.writeFileSync(
    csv,
    toCSV(header, [
      {
        id: "MAN-001",
        name: "Manual row",
        brand: "Hinglaj Select",
        category: "wallets",
        origin: "manual",
      },
    ]),
  );
  await bagImage(path.join(sup, "school-backpack-30L.jpg"), "#2d5fb3");

  run(dir, csv);
  let rows = parseCSV(fs.readFileSync(csv, "utf8"));
  const imported = rows.filter((r) => r.origin === "import");
  assert.equal(imported.length, 1);
  assert.equal(imported[0].category, "school-bags");
  assert.match(imported[0].sizes, /30 L/);
  assert.equal(imported[0].colours, "Blue");
  assert.equal(imported[0].stock, "on-order");

  // Hand-edit the imported row, add a duplicate image, and re-run.
  imported[0].name = "Edited by hand";
  imported[0].stock = "in-stock";
  fs.writeFileSync(csv, toCSV(header, rows));
  fs.copyFileSync(path.join(sup, "school-backpack-30L.jpg"), path.join(sup, "copy-of-same.jpg"));
  run(dir, csv);
  rows = parseCSV(fs.readFileSync(csv, "utf8"));
  assert.equal(
    rows.filter((r) => r.origin === "import").length,
    1,
    "duplicate image must not add a row",
  );
  const again = rows.find((r) => r.id === imported[0].id);
  assert.equal(again.name, "Edited by hand");
  assert.equal(again.stock, "in-stock");
  assert.equal(rows.find((r) => r.id === "MAN-001").name, "Manual row");
});
