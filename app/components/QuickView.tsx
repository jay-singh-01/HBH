import { Link } from "react-router";
import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import type { Item } from "~/lib/catalogue-types";
import { swatch } from "~/lib/colours";
import { itemMessage } from "~/lib/messages";
import { tintFor } from "~/lib/tints";
import { AddToList } from "./AddToList";
import { AskButton } from "./AskButton";
import { Picture } from "./Picture";
import { RepNote } from "./CategoryPhoto";
import { Sheet } from "./Sheet";

/** A product up close: big photo, colours and sizes by name, quantity + add, ask. */
export function QuickView({
  item,
  open,
  onClose,
}: {
  item: Item;
  open: boolean;
  onClose: () => void;
}) {
  const cat = categoryBySlug(item.category);
  const brandPhoto = item.img && !item.img.stock;
  return (
    <Sheet open={open} onClose={onClose} title={item.brand}>
      <div className="grid gap-5 pb-2 sm:grid-cols-[1.1fr_1fr] sm:items-start">
        <div
          className="relative isolate overflow-hidden rounded-2xl bg-chalk-2"
          style={brandPhoto ? { background: tintFor(item.category) } : undefined}
        >
          {item.img && open && (
            <Picture
              img={item.img}
              alt={item.alt}
              art={cat?.art ?? "backpack"}
              fit={brandPhoto ? "contain" : "cover"}
              aspect="1 / 1"
              eager
              className={brandPhoto ? "p-[8%] mix-blend-multiply" : ""}
              sizes="(min-width: 640px) 360px, 90vw"
            />
          )}
          {item.img?.stock && <RepNote />}
        </div>
        <div>
          <h3 className="font-display text-2xl leading-tight font-bold tracking-tight">
            {item.name}
          </h3>
          {cat && (
            <Link
              to={`/bags/${cat.slug}`}
              onClick={onClose}
              className="mt-1 inline-block text-sm text-muted underline underline-offset-4"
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
          <p className="mt-4 text-sm text-muted">{t.item.colourNote}</p>
          <div className="mt-5 space-y-3">
            <AddToList
              item={{ id: item.id, name: item.name, brand: item.brand, category: item.category }}
            />
            <AskButton message={itemMessage(item)} className="btn btn-wa press w-full" />
          </div>
          <p className="mt-4 font-mono text-[11px] tracking-wider text-muted">ref {item.id}</p>
        </div>
      </div>
    </Sheet>
  );
}
