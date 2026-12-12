import type { Config } from "@react-router/dev/config";
import { pagePaths } from "./app/lib/paths";

export default {
  appDirectory: "app",
  ssr: false,
  // Every page becomes static HTML, plus the sitemap and robots.txt (resource routes).
  prerender: [...pagePaths, "/sitemap.xml", "/robots.txt"],
} satisfies Config;
