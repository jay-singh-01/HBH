import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import type { Item } from "~/lib/catalogue-types";
import { swatch } from "~/lib/colours";
import { AddToList } from "./AddToList";
import { Picture } from "./Picture";
import { RepNote } from "./CategoryPhoto";

/** One product: a large photo on white, brand, name, sizes and colours, one Add button. */
export function ItemCard({ item, eager }: { item: Item; eager?: boolean }) {
  const cat = categoryBySlug(item.category);
  const brandPhoto = item.img && !item.img.stock;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-ink/[.08] transition-shadow hover:shadow-[0_12px_30px_-18px_rgb(16_17_20/.35)]">
      <div className="relative bg-white">
        {item.img ? (
          <>
            <Picture
              className={brandPhoto ? "p-3" : ""}
              // Brand catalogue photos are product shots on white: show the whole bag.
              fit={brandPhoto ? "contain" : "cover"}
              img={item.img}
              alt={item.alt}
              art={cat?.art ?? "backpack"}
              aspect="1 / 1"
              eager={eager}
              sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
            />
            {item.img.stock && <RepNote />}
          </>
        ) : (
          <div
            className="flex aspect-square w-full flex-col items-center justify-center bg-chalk-2 p-3 text-center"
            role="img"
            aria-label={`${item.brand} ${item.name}: ${t.item.photoSoon}`}
          >
            <span className="font-display text-lg font-bold text-ink/70">{item.brand}</span>
            <span className="mt-1 text-xs text-muted">{t.item.photoSoon}</span>
          </div>
        )}
        {item.inStock && (
          <span className="chip absolute top-2 left-2 bg-olive text-[11px] text-white">
            {t.item.inShop}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pt-1 pb-3 sm:px-4 sm:pb-4">
        <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
          {item.brand}
        </p>
        <h3 className="mt-0.5 line-clamp-2 font-sans text-[.95rem] leading-snug font-semibold tracking-normal sm:text-base">
          {item.name}
        </h3>
        {(item.colours.length > 0 || item.sizes.length > 0) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
            {item.colours.length > 0 && (
              <span
                className="flex items-center gap-1"
                aria-label={`Colours: ${item.colours.join(", ")}`}
              >
                {item.colours.slice(0, 5).map((c) => (
                  <span
                    key={c}
                    title={c}
                    className="size-3 rounded-full ring-1 ring-ink/15"
                    style={{ background: swatch(c) }}
                  />
                ))}
              </span>
            )}
            {item.sizes.length > 0 && <span>{item.sizes.join(" · ")}</span>}
          </div>
        )}
        <div className="mt-auto pt-3">
          <AddToList
            compact
            item={{ id: item.id, name: item.name, brand: item.brand, category: item.category }}
          />
        </div>
      </div>
    </article>
  );
}
