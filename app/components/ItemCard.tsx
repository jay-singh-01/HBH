import { useState } from "react";
import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import type { Item } from "~/lib/catalogue-types";
import { swatch } from "~/lib/colours";
import { itemMessage } from "~/lib/messages";
import { AddToList } from "./AddToList";
import { AskButton } from "./AskButton";
import { Picture } from "./Picture";
import { RepNote } from "./CategoryPhoto";
import { QuickView } from "./QuickView";

/** One catalogue item: picture, caption, chips, quantity + add, ask. */
export function ItemCard({ item }: { item: Item }) {
  const cat = categoryBySlug(item.category);
  const [open, setOpen] = useState(false);
  return (
    <article
      id={item.id}
      className="item-card grid grid-cols-[minmax(0,36%)_minmax(0,1fr)] overflow-hidden rounded-[22px] bg-white shadow-[0_1px_0_rgb(16_17_20/.06),0_12px_30px_-18px_rgb(16_17_20/.35)] ring-1 ring-ink/5 sm:flex sm:flex-col"
    >
      <div className="relative min-w-0">
        {item.img ? (
          <>
            <Picture
              className={`h-full w-full sm:h-auto ${item.img.stock ? "" : "bg-white p-1.5 sm:p-0"}`}
              // Brand catalogue photos are product shots on white: show the whole bag.
              fit={item.img.stock ? "cover" : "contain"}
              img={item.img}
              alt={item.alt}
              art={cat?.art ?? "backpack"}
              aspect="4 / 3"
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 40vw"
            />
            {item.img.stock && <RepNote />}
          </>
        ) : (
          // No photo yet (e.g. a brand row awaiting its catalogue images): a clean
          // type tile, never another product's photo.
          <div
            className="tex-canvas flex h-full min-h-32 w-full flex-col justify-end bg-chalk-2 p-3 sm:aspect-[4/3] sm:p-4"
            role="img"
            aria-label={`${item.brand} ${item.name}: ${t.item.photoSoon}`}
          >
            <span className="font-display text-lg leading-none font-bold tracking-tight text-ink/80 sm:text-2xl">
              {item.brand}
            </span>
            <span className="mt-1 text-[11px] text-muted sm:text-xs">{t.item.photoSoon}</span>
          </div>
        )}
        <span
          className={`chip absolute top-2 left-2 text-[11px] sm:top-3 sm:left-3 sm:text-[13px] ${item.inStock ? "bg-olive text-chalk" : "bg-chalk/95 text-ink"}`}
        >
          {item.inStock ? t.item.inShop : t.item.toOrder}
        </span>
        {cat?.moq && (
          <span className="chip absolute top-3 right-3 bg-brass text-ink">
            {t.carousel.moq(cat.moq)}
          </span>
        )}
        {item.img && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-label={`${t.item.quickView}: ${item.name}`}
            className="group/qv absolute inset-0 flex items-end justify-end p-2 sm:p-3"
          >
            <span className="chip bg-ink/80 text-[11px] text-chalk backdrop-blur-sm transition-transform group-hover/qv:scale-105 sm:text-[12px]">
              {t.item.quickView}
            </span>
          </button>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 p-3.5 sm:gap-3 sm:p-4">
        <div>
          <p className="font-mono text-[11px] tracking-widest text-muted uppercase">
            ref {item.id}
          </p>
          <h3 className="mt-1 font-sans text-[1.15rem] leading-tight font-semibold tracking-normal">
            {item.name}
          </h3>
          <p className="mt-1 text-sm text-muted">{t.item.caption(item.brand)}</p>
        </div>
        {(item.colours.length > 0 || item.sizes.length > 0) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
            {item.colours.length > 0 && (
              <span
                className="flex items-center gap-1"
                aria-label={`Colours: ${item.colours.join(", ")}`}
              >
                {item.colours.map((c) => (
                  <span
                    key={c}
                    title={c}
                    className="size-4 rounded-full ring-1 ring-ink/15"
                    style={{ background: swatch(c) }}
                  />
                ))}
              </span>
            )}
            {item.sizes.length > 0 && <span className="text-muted">{item.sizes.join(" · ")}</span>}
          </div>
        )}
        <div className="mt-auto space-y-2 pt-1">
          <AddToList
            item={{ id: item.id, name: item.name, brand: item.brand, category: item.category }}
          />
          <AskButton
            message={itemMessage(item)}
            className="inline-flex min-h-11 items-center gap-2 text-[.95rem] font-semibold text-ink underline decoration-dashed underline-offset-4"
          />
        </div>
      </div>
      {/* Mounted only when opened, so a grid of 30 cards stays light. */}
      {open && <QuickView item={item} onClose={() => setOpen(false)} />}
    </article>
  );
}
