import type { Config } from "@react-router/dev/config";
import { ogPaths, pagePaths, privatePaths } from "./app/lib/paths";

export default {
  appDirectory: "app",
  ssr: false,
  // Every route becomes static HTML, including every category and brand page,
  // plus the sitemap, robots.txt and Open Graph images (resource routes).
  prerender: [...pagePaths, ...privatePaths, "/sitemap.xml", "/robots.txt", ...ogPaths],
} satisfies Config;
