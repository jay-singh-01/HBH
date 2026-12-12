import { categories } from "../../content/categories";
import { suppliers } from "../../content/suppliers";

/** Every page path (used by prerender and the sitemap). */
export const pagePaths = [
  "/",
  "/bags",
  ...categories.map((c) => `/bags/${c.slug}`),
  "/brands",
  ...suppliers.filter((s) => !s.house).map((s) => `/brands/${s.id}`),
  "/wholesale",
  "/visit",
];
