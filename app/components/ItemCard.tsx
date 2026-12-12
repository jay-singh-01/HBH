import { useState } from "react";
import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import type { Item } from "~/lib/catalogue-types";
import { swatch } from "~/lib/colours";
import { tintFor } from "~/lib/tints";
import { AddToList } from "./AddToList";
import { Picture } from "./Picture";
import { RepNote } from "./CategoryPhoto";
import { QuickView } from "./QuickView";

/**
 * One product: the bag on a soft colour panel (the photo's white background
 * blends away), brand, name, sizes and colours, one Add button.
 */
export function ItemCard({ item, eager }: { item: Item; eager?: boolean }) {
  const cat = categoryBySlug(item.category);
  const brandPhoto = item.img && !item.img.stock;
  const [open, setOpen] = useState(false);
  return (
    <article className="group flex h-full flex-col">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${t.item.quickView}: ${item.name}`}
        aria-haspopup="dialog"
        className="lift relative isolate block w-full overflow-hidden rounded-2xl bg-chalk-2 text-left"
        style={brandPhoto ? { background: tintFor(item.category) } : undefined}
      >
        {item.img ? (
          <>
            <Picture
              className={
                brandPhoto
                  ? "p-[11%] mix-blend-multiply transition-transform duration-500 ease-[var(--ease-snap)] group-hover:scale-[1.06]"
                  : ""
              }
              // Brand catalogue photos are product shots on white: show the whole bag.
              fit={brandPhoto ? "contain" : "cover"}
              img={item.img}
              alt={item.alt}
              art={cat?.art ?? "backpack"}
              aspect="4 / 5"
              eager={eager}
              sizes="(min-width: 1024px) 270px, (min-width: 640px) 33vw, 50vw"
            />
            {item.img.stock && <RepNote />}
          </>
        ) : (
          <div
            className="flex aspect-[4/5] w-full flex-col items-center justify-center p-3 text-center"
            role="img"
            aria-label={`${item.brand} ${item.name}: ${t.item.photoSoon}`}
          >
            <span className="font-display text-lg font-bold text-ink/70">{item.brand}</span>
            <span className="mt-1 text-xs text-muted">{t.item.photoSoon}</span>
          </div>
        )}
        <span className="absolute top-2.5 left-2.5 rounded-full bg-white/85 px-2 py-0.5 text-[10.5px] font-bold tracking-wider text-ink uppercase backdrop-blur-sm">
          {item.brand}
        </span>
        {item.inStock && (
          <span className="chip absolute top-2.5 right-2.5 bg-olive text-[11px] text-white">
            {t.item.inShop}
          </span>
        )}
      </button>
      <div className="flex flex-1 flex-col px-0.5 pt-3">
        <h3 className="line-clamp-2 font-sans text-[.97rem] leading-snug font-semibold tracking-normal sm:text-base">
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
      {/* Mounted only when opened: 30 hidden dialogs would slow every grid page. */}
      {open && <QuickView item={item} open onClose={() => setOpen(false)} />}
    </article>
  );
}
