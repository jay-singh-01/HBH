/**
 * Playwright screenshots of every route (and home scenes) at 390×844 and 360×800.
 * Usage: node scripts/shoot.mjs [baseUrl] [outDir] [--routes=/,/bags] [--tier=a]
 */
import { chromium } from "playwright-core";
import fs from "node:fs";

const base = process.argv[2] ?? "http://localhost:4173";
const out = process.argv[3] ?? "screenshots";
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=")[1];
const routes = (
  arg("routes") ??
  "/,/bags,/bags/school-bags,/brands,/brands/skybags,/wholesale,/bulk-order,/visit,/order-list,/about,/offline,/nope"
).split(",");
const tier = arg("tier") ?? "a";
const sizes = (arg("sizes") ?? "390x844,360x800").split(",").map((s) => s.split("x").map(Number));
fs.mkdirSync(out, { recursive: true });

const executablePath =
  process.env.CHROME_PATH || "/opt/pw-browsers/chromium-1243/chrome-linux/chrome";
const browser = await chromium.launch({
  executablePath: fs.existsSync(executablePath) ? executablePath : undefined,
  args: ["--no-sandbox"],
});
const errors = [];
for (const [w, h] of sizes) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`${w} ${page.url()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`${w} ${page.url()}: ${e.message}`));
  for (const r of routes) {
    const sep = r.includes("?") ? "&" : "?";
    await page.goto(`${base}${r}${sep}nosplash&tier=${tier}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const name = r === "/" ? "home" : r.replace(/\//g, "_").replace(/^_/, "");
    if (r === "/" && !arg("noscroll")) {
      const H = await page.evaluate(() => document.documentElement.scrollHeight);
      let i = 0;
      for (let y = 0; y < H; y += Math.round(h * 0.9)) {
        await page.evaluate((y) => window.scrollTo(0, y), y);
        await page.waitForTimeout(450);
        await page.screenshot({ path: `${out}/${w}-home-${String(i++).padStart(2, "0")}.png` });
      }
    } else {
      await page.screenshot({ path: `${out}/${w}-${name}.png`, fullPage: true });
    }
  }
  await ctx.close();
}
await browser.close();
if (errors.length) console.log("CONSOLE ERRORS:\n" + errors.join("\n"));
else console.log("no console errors");
