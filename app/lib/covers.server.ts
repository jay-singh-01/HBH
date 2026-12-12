import { categories } from "@content/categories";
import { categoryCounts, categoryCovers } from "./catalogue.server";
import { stockPhoto } from "./images";

/** Every category with its item count and a cover photo (a brand product shot, else a stock photo). */
export function categoryEntries() {
  const counts = categoryCounts();
  const covers = categoryCovers();
  return categories.map((c) => ({
    slug: c.slug,
    count: counts[c.slug] ?? 0,
    cover: covers[c.slug] ?? stockPhoto(c.photo) ?? null,
  }));
}
