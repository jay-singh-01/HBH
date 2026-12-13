/**
 * Catalogue access for loaders. Loaders run at build time (prerender), so the
 * CSV is parsed once and never shipped to the browser.
 */
import csvText from "@content/catalogue.csv?raw";
import { categories } from "@content/categories";
import { suppliers, type Supplier } from "@content/suppliers";
import itemImages from "../generated/item-images.json";
import { parseCSV } from "./csv";
import { stockPhoto, type ImageInfo } from "./images";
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
  const rows = parseCSV(csvText);
  const photographed = new Set(rows.filter((r) => images[r.id ?? ""]).map((r) => r.category));
  cache = rows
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
    // A product without its own photo is left out where its category has
    // photographed products; in a category with none, it borrows the
    // category photo, which is labelled as representative. No empty tiles.
    .flatMap((i) => {
      if (i.img) return [i];
      if (photographed.has(i.category)) return [];
      const cover = stockPhoto(categories.find((c) => c.slug === i.category)?.photo);
      return [cover ? { ...i, img: cover.img } : i];
    })
    // Real photos first (the brand's own, then representative), then the rest;
    // featured items lead within each group. The sort is stable, so the CSV
    // order holds among equals.
    .sort((a, b) => rank(b) - rank(a));
  return cache;
}

export const itemsInCategory = (slug: string) => allItems().filter((i) => i.category === slug);
export const itemsForSupplier = (id: string) => allItems().filter((i) => i.supplier === id);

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
