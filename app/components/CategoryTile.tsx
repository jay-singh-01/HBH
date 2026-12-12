import { Link } from "react-router";
import type { Category } from "@content/categories";
import { t } from "@content/strings";
import type { ImageInfo } from "~/lib/images";
import { tintFor } from "~/lib/tints";
import { CategoryPhoto } from "./CategoryPhoto";
import { Picture } from "./Picture";

/** A category: its name and count over a real product photo on a soft colour panel. */
export function CategoryTile({
  category: c,
  count,
  cover,
  level = 3,
  eager,
}: {
  category: Category;
  count?: number;
  cover?: { img: ImageInfo; alt: string } | null;
  level?: 2 | 3;
  eager?: boolean;
}) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <Link
      to={`/bags/${c.slug}`}
      className="lift group relative isolate flex aspect-[4/5] flex-col overflow-hidden rounded-3xl"
      style={{ background: cover ? tintFor(c.slug) : "var(--color-chalk-2)" }}
    >
      <div className="relative min-h-0 flex-1">
        {cover ? (
          <Picture
            img={cover.img}
            alt=""
            art={c.art}
            fit="contain"
            eager={eager}
            className="absolute inset-0 h-full w-full px-[12%] pt-[14%] pb-[4%] mix-blend-multiply transition-transform duration-500 ease-[var(--ease-snap)] group-hover:scale-[1.06]"
            sizes="(min-width: 1024px) 270px, 50vw"
          />
        ) : (
          <CategoryPhoto category={c} sizes="(min-width: 1024px) 270px, 50vw" />
        )}
      </div>
      <div className="flex items-end justify-between gap-2 px-3.5 pt-1 pb-3.5 sm:px-5 sm:pb-5">
        <span className="min-w-0">
          <H className="font-display text-[1.05rem] leading-[1.1] font-bold tracking-tight sm:text-[1.3rem]">
            {c.name}
          </H>
          {count !== undefined && (
            <span className="mt-1 block text-xs font-medium text-ink/60">
              {t.carousel.items(count)}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-white/80 text-sm transition-transform group-hover:translate-x-0.5"
        >
          →
        </span>
      </div>
    </Link>
  );
}
