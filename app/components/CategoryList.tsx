import { Link } from "react-router";
import type { Category } from "@content/categories";
import type { ImageInfo } from "~/lib/images";
import { Picture } from "./Picture";

export interface CategoryEntry {
  category: Category;
  count: number;
  cover: { img: ImageInfo; alt: string } | null;
}

/** Categories as photo tiles with a plain name and item count. */
export function CategoryList({ entries }: { entries: CategoryEntry[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
      {entries.map(({ category: c, count, cover }) => (
        <li key={c.slug}>
          <Link to={`/bags/${c.slug}`} className="group block">
            <div className="aspect-[4/3] overflow-hidden rounded border border-line bg-white p-2">
              {cover ? (
                <Picture
                  img={cover.img}
                  alt={cover.alt}
                  fit={cover.img.stock ? "cover" : "contain"}
                />
              ) : (
                <div className="h-full bg-soft" />
              )}
            </div>
            <h3 className="mt-2 font-semibold group-hover:underline">{c.name}</h3>
            <p className="text-sm text-muted">
              {count > 0
                ? `${count} ${count === 1 ? "item" : "items"} on the site`
                : "Ask at the shop"}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
