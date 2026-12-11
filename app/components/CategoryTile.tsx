import { Link } from "react-router";
import type { Category } from "@content/categories";
import { t } from "@content/strings";
import type { ImageInfo } from "~/lib/images";
import { CategoryPhoto } from "./CategoryPhoto";
import { Picture } from "./Picture";

/** A category: a real product photo on white, the name and how many products. */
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
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-ink/[.08] transition-shadow hover:shadow-[0_12px_30px_-18px_rgb(16_17_20/.35)]"
    >
      <div className="relative aspect-[4/3] bg-white">
        {cover ? (
          <Picture
            img={cover.img}
            alt=""
            art={c.art}
            fit="contain"
            eager={eager}
            className="absolute inset-0 h-full w-full p-4 transition-transform duration-300 group-hover:scale-[1.04]"
            sizes="(min-width: 1024px) 270px, 50vw"
          />
        ) : (
          <CategoryPhoto category={c} sizes="(min-width: 1024px) 270px, 50vw" />
        )}
      </div>
      <div className="flex flex-1 items-end justify-between gap-2 border-t border-ink/[.06] px-3 py-3 sm:px-4">
        <span>
          <H className="font-sans text-[.98rem] leading-snug font-semibold tracking-normal sm:text-[1.05rem]">
            {c.name}
          </H>
          {count !== undefined && (
            <span className="text-xs text-muted">{t.carousel.items(count)}</span>
          )}
        </span>
        <span
          aria-hidden="true"
          className="text-muted transition-transform group-hover:translate-x-0.5"
        >
          →
        </span>
      </div>
    </Link>
  );
}
