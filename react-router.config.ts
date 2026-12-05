import type { Config } from "@react-router/dev/config";
import { categories } from "./content/categories";
import { suppliers } from "./content/suppliers";

const staticPaths = [
  "/",
  "/bags",
  "/brands",
  "/wholesale",
  "/bulk-order",
  "/visit",
  "/order-list",
  "/about",
  "/offline",
];

export default {
  appDirectory: "app",
  ssr: false,
  // Every route, including every category and brand page, becomes static HTML.
  prerender: [
    ...staticPaths,
    ...categories.map((c) => `/bags/${c.slug}`),
    ...suppliers.map((s) => `/brands/${s.id}`),
  ],
} satisfies Config;
