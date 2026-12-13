import { defineConfig, devices } from "@playwright/test";
import fs from "node:fs";

// Uses the system Chrome where available (cloud VM: CHROME_PATH), else Playwright's Chromium.
const executablePath = [
  process.env.CHROME_PATH,
  "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
].find((p) => p && fs.existsSync(p));

// PORT lets the tests run beside another local server on 4173.
const port = Number(process.env.PORT ?? 4173);

export default defineConfig({
  testDir: "tests",
  testMatch: /.*\.spec\.ts/,
  timeout: 30_000,
  fullyParallel: true,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "off",
    launchOptions: executablePath ? { executablePath, args: ["--no-sandbox"] } : {},
  },
  projects: [
    {
      name: "mobile",
      use: {
        ...devices["Pixel 7"],
        launchOptions: executablePath ? { executablePath, args: ["--no-sandbox"] } : {},
      },
    },
  ],
  webServer: {
    command: `node scripts/serve.mjs ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
