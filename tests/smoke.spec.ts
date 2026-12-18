import { expect, test, type Page } from "@playwright/test";
import { categories } from "../content/categories";
import { suppliers } from "../content/suppliers";
import { store } from "../content/store";

const routes = [
  "/",
  "/bags",
  ...categories.map((c) => `/bags/${c.slug}`),
  "/brands",
  ...suppliers.map((s) => `/brands/${s.id}`),
  "/wholesale",
  "/bulk-order",
  "/visit",
  "/order-list",
  "/about",
  "/credits",
  "/offline",
];

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Transition was (aborted|skipped)/.test(m.text()))
      errors.push(m.text());
  });
  return errors;
}

const directions = `https://www.google.com/maps/dir/?api=1&destination=${store.geo.lat}%2C${store.geo.lng}&destination_place_id=${store.placeId}`;

for (const route of routes) {
  test(`renders ${route} with no console errors`, async ({ page }) => {
    const errors = watchErrors(page);
    const res = await page.goto(`${route}?nosplash`);
    expect(res?.status()).toBe(200);
    await expect(page.locator("main h1, main [id$='-title']").first()).toBeVisible();
    expect(await page.title()).toMatch(/Hinglaj Bags/);
    await page.waitForLoadState("networkidle");
    // Scroll to the end so lazy sections mount, then check nothing is wider
    // than the phone (which would make mobile browsers zoom the page out).
    for (
      let y = 0;
      y < 30 && (await page.evaluate(() => innerHeight + scrollY < document.body.scrollHeight - 2));
      y++
    ) {
      await page.evaluate(() => scrollBy(0, innerHeight * 0.9));
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(300);
    const { vw, sw } = await page.evaluate(() => ({
      vw: innerWidth,
      sw: document.documentElement.scrollWidth,
    }));
    expect(sw, "page wider than the screen").toBeLessThanOrEqual(412);
    expect(vw).toBe(412);
    expect(errors).toEqual([]);
  });
}

test("full motion: every home scene runs and the belt places its tags", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/?nosplash&tier=a");
  await page.waitForLoadState("networkidle");
  for (let y = 0; y < 40; y++) {
    await page.evaluate(() => scrollBy(0, innerHeight * 0.5));
    await page.waitForTimeout(40);
  }
  await expect(page.locator("#carousel")).toHaveClass(/belt-on/);
  // On the belt each tag is moved onto the oval by an inline transform.
  const placed = await page.$$eval(
    "#carousel .belt-item:not(.belt-all)",
    (els) => els.filter((e) => (e as HTMLElement).style.transform.includes("translate3d")).length,
  );
  expect(placed).toBe(categories.length);
  expect(errors).toEqual([]);
});

test("prerendered HTML contains real content (no JS needed)", async ({ request }) => {
  const html = await (await request.get("/bags/school-bags")).text();
  expect(html).toContain("School bags");
  expect(html).toContain("Pick the size by class");
  expect(html).toContain('rel="canonical"');
});

test("CTA links are built from content/store.ts", async ({ page }) => {
  await page.goto("/visit?nosplash");
  await expect(
    page.locator(`a[href="${directions}"]`).filter({ visible: true }).first(),
  ).toBeVisible();
  await expect(
    page.locator('a[href*="query_place_id=' + store.placeId + '"]').first(),
  ).toBeAttached();
  if (!store.phone) await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  if (!store.whatsapp) await expect(page.locator('a[href^="https://wa.me/"]')).toHaveCount(0);
});

test("unknown paths show the 404 page", async ({ page }) => {
  await page.goto("/no-such-bag?nosplash");
  await expect(page.getByRole("heading", { name: /isn't on the belt/ })).toBeVisible();
});

test("shopkeeper journey: three items with quantities → order list → message", async ({ page }) => {
  await page.goto("/bags/school-bags?nosplash&tier=c");
  const cards = page.locator("article");
  for (let i = 0; i < 3; i++) {
    const card = cards.nth(i);
    for (let k = 0; k < i + 1; k++)
      await card.getByRole("button", { name: /Increase quantity/ }).click();
    await card.getByRole("button", { name: /Add to order list/ }).click();
  }
  await expect(page.getByRole("button", { name: /Order list, 3 items/ })).toBeVisible();
  await page.reload();
  await page.goto("/order-list?nosplash");
  await page.locator("main summary", { hasText: "Message preview" }).click();
  const pre = page.locator("main pre");
  // Each line names the item, its brand and its reference, then the quantity.
  await expect(pre).toContainText(/1\. .+ \(.+, ref [A-Z]{3}-[0-9A-Z]+\) × 2/);
  await expect(pre).toContainText("× 3");
  await expect(pre).toContainText("× 4");
  await expect(pre).toContainText("Total: 9 pcs");
  // Without a WhatsApp number the send button falls back to Call, then Directions.
  const send = page.locator("[data-ask]").first();
  const kind = store.whatsapp ? "whatsapp" : store.phone ? "call" : "directions";
  await expect(send).toHaveAttribute("data-ask", kind);
  if (kind === "whatsapp") {
    const href = await send.getAttribute("href");
    expect(decodeURIComponent(href!.split("text=")[1]!)).toContain("Total: 9 pcs");
  }
});

test("bulk builder: preset → itemised message, draft survives reload", async ({ page }) => {
  await page.goto("/bulk-order?nosplash");
  await page.getByRole("button", { name: /School order/ }).click();
  await page.getByLabel("Shop or organisation name").fill("Sri Gadag School");
  await page.getByLabel("Town").fill("Gadag");
  const pre = page.locator("form pre");
  await expect(pre).toContainText("1. School bags × 100");
  await expect(pre).toContainText("Note: School colour, sizes by class");
  await expect(pre).toContainText("Town: Gadag");
  await page.waitForTimeout(300);
  await page.reload();
  await expect(page.locator("form pre")).toContainText("Shop / organisation: Sri Gadag School");
});

test("quiz works offline and suggests three bags", async ({ page, context }) => {
  await page.goto("/?nosplash&tier=c");
  await page.waitForLoadState("networkidle");
  // Scroll like a person would, so the lazy sections above mount before the quiz.
  await page.locator("#bulk").scrollIntoViewIfNeeded();
  await expect(page.locator("#bulk form")).toBeVisible();
  const quiz = page.locator("section[aria-labelledby='quiz-title']");
  await quiz.scrollIntoViewIfNeeded();
  await expect(quiz).toBeVisible();
  // Everything after this point runs without a network.
  await context.setOffline(true);
  await quiz.getByRole("button", { name: "Travel" }).click();
  await quiz.getByRole("button", { name: /Large/ }).click();
  await quiz.getByRole("button", { name: /4,000 and above/ }).click();
  await expect(quiz.locator("li")).toHaveCount(3);
  await context.setOffline(false);
});

test("reduced motion: no splash, content complete", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("#sp")).toBeHidden();
  await expect(page.locator("html")).toHaveAttribute("data-tier", "c");
  await expect(page.locator(".belt-item")).toHaveCount(categories.length + 1);
  await ctx.close();
});

test("service worker serves the offline page", async ({ page, context }) => {
  await page.goto("/?nosplash");
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.goto("/wholesale");
  await expect(page.locator("main")).toBeVisible();
  await page.goto("/brands/lavie").catch(() => {});
  await expect(page.locator("body")).toContainText(/offline|Lavie/i);
  await context.setOffline(false);
});

test("share falls back to copying the link", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/bags/trolley-bags?nosplash");
  await page.evaluate(() => Object.defineProperty(navigator, "share", { value: undefined }));
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("button", { name: "Link copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
    /\/bags\/trolley-bags$/,
  );
});

test("reels show real photos (or clips), each labelled and actionable", async ({ page }) => {
  await page.goto("/?nosplash&tier=c");
  const reels = page.locator("section[aria-labelledby='reels-title']");
  await reels.scrollIntoViewIfNeeded();
  const cards = reels.locator("article");
  await expect(cards.first()).toBeVisible();
  const n = await cards.count();
  expect(n).toBeGreaterThanOrEqual(6);
  expect(n).toBeLessThanOrEqual(10);
  for (const card of await cards.all()) {
    await expect(card.locator("img, video")).toHaveCount(1);
    await expect(card.getByRole("button", { name: /Add to order list/ })).toBeVisible();
  }
  await cards
    .first()
    .getByRole("button", { name: /Watch full-screen/ })
    .click();
  await expect(page.locator("dialog[open] section")).toHaveCount(n);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("branded items show their brand's catalogue photo, never a stock photo", async ({ page }) => {
  await page.goto("/brands/safari?nosplash&tier=c");
  const cards = page.locator("main article");
  await expect(cards.first()).toBeVisible();
  // The first cards carry real catalogue photos, without the "Representative photo" label.
  for (const card of (await cards.all()).slice(0, 4)) {
    await expect(card.locator("img")).toHaveCount(1);
    await expect(card.getByText("Representative photo")).toHaveCount(0);
  }
});

test("link previews are WhatsApp-friendly JPEGs with real photos", async ({ page, request }) => {
  await page.goto("/bags/trolley-bags?nosplash");
  const og = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(og).toMatch(/\/og\/bags-trolley-bags\.jpg$/);
  await expect(page.locator('meta[property="og:image:type"]')).toHaveAttribute(
    "content",
    "image/jpeg",
  );
  const res = await request.get(new URL(og!).pathname);
  expect(res.ok()).toBe(true);
  const body = await res.body();
  expect(body.subarray(0, 3).toString("hex")).toBe("ffd8ff");
  expect(body.length).toBeLessThan(300 * 1024);
});
