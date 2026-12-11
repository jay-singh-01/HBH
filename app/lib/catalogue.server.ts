/**
 * Catalogue access for loaders. Loaders run at build time (prerender), so the
 * CSV is parsed once and never shipped to the browser.
 */
import csvText from "@content/catalogue.csv?raw";
import { categories } from "@content/categories";
import { suppliers, type Supplier } from "@content/suppliers";
import itemImages from "../generated/item-images.json";
import { parseCSV } from "./csv";
import type { ImageInfo } from "./images";
import type { Item, ItemLite } from "./catalogue-types";
export type { Item, ItemLite };

const list = (s: string) =>
  s
    .split("|")
    .map((x) => x.trim())
    .filter(Boolean);

const house = suppliers.find((s) => s.house)!;
export function supplierForBrand(brand: string): Supplier {
  const b = brand.trim().toLowerCase();
  return suppliers.find((s) => s.brands.some((x) => x.toLowerCase() === b)) ?? house;
}

const images = itemImages as Record<string, ImageInfo>;

const rank = (i: Item) => (i.img ? (i.img.stock ? 2 : 4) : 0) + (i.featured ? 1 : 0);

let cache: Item[] | null = null;
export function allItems(): Item[] {
  if (cache) return cache;
  const validCats = new Set(categories.map((c) => c.slug));
  cache = parseCSV(csvText)
    .filter((r) => r.id && r.name && validCats.has(r.category ?? ""))
    .map((r) => {
      // Unknown or empty brands are shown under the house label (truthfulness rule).
      const supplier = supplierForBrand(r.brand || house.name);
      const brand = supplier.house ? house.name : r.brand!;
      return {
        id: r.id!,
        name: r.name!,
        brand,
        supplier: supplier.id,
        category: r.category!,
        colours: list(r.colours ?? ""),
        sizes: list(r.sizes ?? ""),
        inStock: (r.stock ?? "").toLowerCase() === "in-stock",
        featured: (r.featured ?? "").toLowerCase() === "yes",
        alt: r.alt || `${brand} ${r.name}`,
        img: images[r.id!],
      } satisfies Item;
    })
    // Real photos first (the brand's own, then representative), then the rest;
    // featured items lead within each group. The sort is stable, so the CSV
    // order holds among equals.
    .sort((a, b) => rank(b) - rank(a));
  return cache;
}

/**
 * Keep the photo tiers (brand photo, representative, none) in order, but
 * deal brands out in turn within each tier, so a grid never opens with a
 * run of one brand.
 */
function mixBrands(items: Item[]): Item[] {
  const out: Item[] = [];
  for (const tier of [...new Set(items.map(rank))]) {
    const groups = new Map<string, Item[]>();
    for (const i of items.filter((x) => rank(x) === tier))
      groups.set(i.brand, [...(groups.get(i.brand) ?? []), i]);
    const queues = [...groups.values()];
    while (queues.some((q) => q.length))
      for (const q of queues) {
        const next = q.shift();
        if (next) out.push(next);
      }
  }
  return out;
}

export const itemsInCategory = (slug: string) =>
  mixBrands(allItems().filter((i) => i.category === slug));
export const itemsForSupplier = (id: string) => allItems().filter((i) => i.supplier === id);

export type Photo = { img: ImageInfo; alt: string };
const photoOf = (i: Item): Photo => ({ img: i.img!, alt: i.alt });
const hasBrandPhoto = (i: Item) => !!i.img && !i.img.stock;

/** A real product photo for each category (the brand's own shot), if there is one. */
export function categoryCovers(): Record<string, Photo | null> {
  return Object.fromEntries(
    categories.map((c) => {
      const pick = itemsInCategory(c.slug).find(hasBrandPhoto);
      return [c.slug, pick ? photoOf(pick) : null];
    }),
  );
}

/**
 * A spread of products for the home page: categories in turn, a different
 * brand each time where possible, brand photos only.
 */
export function popularItems(n = 8, order = categories.map((c) => c.slug)): Item[] {
  const pools = order.map((slug) => itemsInCategory(slug).filter(hasBrandPhoto));
  const out: Item[] = [];
  const used = new Set<string>();
  for (let round = 0; out.length < n && pools.some((p) => p.length); round++)
    for (const pool of pools) {
      if (out.length >= n) break;
      // Avoid any brand already shown, then at least the previous one.
      const shown = new Set(out.map((i) => i.brand));
      let idx = pool.findIndex((i) => !used.has(i.id) && !shown.has(i.brand));
      if (idx < 0) idx = pool.findIndex((i) => !used.has(i.id) && i.brand !== out.at(-1)?.brand);
      const pick = idx >= 0 ? pool.splice(idx, 1)[0] : pool.shift();
      if (pick && !used.has(pick.id)) {
        used.add(pick.id);
        out.push(pick);
      }
    }
  return out;
}

export function categoryCounts() {
  const counts: Record<string, number> = {};
  for (const i of allItems()) counts[i.category] = (counts[i.category] ?? 0) + 1;
  return counts;
}

export function itemsLite(perCategory = 12): ItemLite[] {
  const byCat: Record<string, ItemLite[]> = {};
  const sorted = [...allItems()].sort((a, b) => Number(b.featured) - Number(a.featured));
  for (const i of sorted) {
    const arr = (byCat[i.category] ??= []);
    if (arr.length < perCategory)
      arr.push({
        id: i.id,
        name: i.name,
        brand: i.brand,
        category: i.category,
        house: i.supplier === house.id,
        featured: i.featured,
        img: i.img,
      });
  }
  return Object.values(byCat).flat();
}

/**
 * A few of a brand's own catalogue photos, from different categories (featured
 * first), for brand cards. Stock (representative) photos are never used here.
 */
export function brandShowcase(id: string, n = 3): { img: ImageInfo; alt: string }[] {
  const items = itemsForSupplier(id)
    .filter((i) => i.img && !i.img.stock)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
  const out: Item[] = [];
  const cats = new Set<string>();
  for (const i of items)
    if (!cats.has(i.category)) {
      cats.add(i.category);
      out.push(i);
      if (out.length === n) break;
    }
  for (const i of items) {
    if (out.length >= n) break;
    if (!out.includes(i)) out.push(i);
  }
  return out.map((i) => ({ img: i.img!, alt: i.alt }));
}
