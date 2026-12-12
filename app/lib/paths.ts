import { categories } from "../../content/categories";
import { suppliers } from "../../content/suppliers";

/** Every page path (shared by prerender, sitemap and the service worker). */
export const pagePaths = [
  "/",
  "/bags",
  ...categories.map((c) => `/bags/${c.slug}`),
  "/brands",
  ...suppliers.map((s) => `/brands/${s.id}`),
  "/wholesale",
  "/bulk-order",
  "/visit",
  "/about",
  "/credits",
];
export const privatePaths = ["/order-list", "/offline"];
export const ogPaths = [
  "/og/default.jpg",
  ...categories.map((c) => `/og/bags-${c.slug}.jpg`),
  ...suppliers.map((s) => `/og/brands-${s.id}.jpg`),
];
