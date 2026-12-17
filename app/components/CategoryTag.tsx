import { ViewTransition } from "react";
import { Link } from "react-router";
import type { Category } from "@content/categories";
import { t } from "@content/strings";
import { CategoryPhoto } from "./CategoryPhoto";

/**
 * A category as a luggage tag: name, item count, optional MOQ.
 * The tag morphs into the category page header (shared-element transition).
 */
export function CategoryTag({
  category,
  count,
  className = "",
  vtName = true,
  eager,
  level = 3,
}: {
  category: Category;
  count?: number;
  className?: string;
  index?: number;
  vtName?: boolean;
  eager?: boolean;
  /** Heading level of the tag's title: 2 where the tags sit right under the page h1. */
  level?: 2 | 3;
}) {
  const H = level === 2 ? "h2" : "h3";
  const card = (
    <div className="tag-card flex h-full flex-col px-4 pt-9 pb-4">
      <span className="tag-hole" aria-hidden="true" />
      <div className="relative my-2 aspect-[5/4] overflow-hidden rounded-xl bg-chalk-2">
        <CategoryPhoto category={category} sizes="240px" eager={eager} note={false} />
      </div>
      <H className="text-[1.35rem] leading-[1.02] font-bold">{category.name}</H>
      <p className="mt-1 line-clamp-2 text-sm leading-snug text-muted">{category.short}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
        {count !== undefined && count > 0 && (
          <span className="chip bg-ink text-chalk">{t.carousel.items(count)}</span>
        )}
        {category.moq && (
          <span className="chip bg-brass text-ink">{t.carousel.moq(category.moq)}</span>
        )}
      </div>
    </div>
  );
  return (
    <Link
      to={`/bags/${category.slug}`}
      className={`group block transition-transform duration-200 active:scale-[.97] ${className}`}
      data-tag={category.slug}
      prefetch={eager ? "viewport" : "intent"}
    >
      {vtName ? <ViewTransition name={`tag-${category.slug}`}>{card}</ViewTransition> : card}
    </Link>
  );
}
