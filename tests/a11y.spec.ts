import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/credits",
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

for (const route of routes) {
  test(`a11y: ${route} has no serious axe violations`, async ({ page }) => {
    await page.goto(`${route}?nosplash&tier=c`);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(
      serious.map(
        (v) => `${v.id}: ${v.nodes.length} × ${v.nodes[0]?.target.join(" ")} (${v.help})`,
      ),
    ).toEqual([]);
  });
}
