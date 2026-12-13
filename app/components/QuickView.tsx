import { Link } from "react-router";
import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import type { Item } from "~/lib/catalogue-types";
import { swatch } from "~/lib/colours";
import { itemMessage } from "~/lib/messages";
import { AddToList } from "./AddToList";
import { AskButton } from "./AskButton";
import { Picture } from "./Picture";
import { RepNote } from "./CategoryPhoto";
import { Sheet } from "./Sheet";

/** A product up close: big photo, colours and sizes by name, quantity + add, ask. */
export function QuickView({ item, onClose }: { item: Item; onClose: () => void }) {
  const cat = categoryBySlug(item.category);
  const brandPhoto = item.img && !item.img.stock;
  return (
    <Sheet open onClose={onClose} title={item.brand}>
      <div className="grid gap-5 pb-2 sm:grid-cols-[1.1fr_1fr] sm:items-start">
        <div className="relative overflow-hidden rounded-2xl bg-white ring-1 ring-ink/5">
          {item.img && (
            <Picture
              img={item.img}
              alt={item.alt}
              art={cat?.art ?? "backpack"}
              fit={brandPhoto ? "contain" : "cover"}
              aspect="1 / 1"
              eager
              className={brandPhoto ? "p-4" : ""}
              sizes="(min-width: 640px) 360px, 90vw"
            />
          )}
          {item.img?.stock && <RepNote />}
        </div>
        <div>
          <p className="font-mono text-[11px] tracking-widest text-muted uppercase">
            ref {item.id}
          </p>
          <h3 className="mt-1 font-sans text-2xl leading-tight font-semibold tracking-normal">
            {item.name}
          </h3>
          {cat && (
            <Link
              to={`/bags/${cat.slug}`}
              onClick={onClose}
              className="tap mt-1 inline-block text-sm text-muted underline underline-offset-4"
            >
              {cat.name}
            </Link>
          )}
          {item.colours.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold">{t.item.colour}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {item.colours.map((c) => (
                  <li
                    key={c}
                    className="flex items-center gap-1.5 rounded-full bg-ink/[.05] py-1 pr-3 pl-1.5 text-sm"
                  >
                    <span
                      className="size-4 rounded-full ring-1 ring-ink/15"
                      style={{ background: swatch(c) }}
                    />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {item.sizes.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-semibold">{t.item.size}</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {item.sizes.map((s) => (
                  <li key={s} className="rounded-full bg-ink/[.05] px-3 py-1 text-sm">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-4 text-sm text-muted">{t.item.caption(item.brand)}</p>
          <div className="mt-5 space-y-3">
            <AddToList
              item={{ id: item.id, name: item.name, brand: item.brand, category: item.category }}
            />
            <AskButton message={itemMessage(item)} className="btn btn-wa w-full" />
          </div>
        </div>
      </div>
    </Sheet>
  );
}
