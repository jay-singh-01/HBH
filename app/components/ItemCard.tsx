import type { Item } from "~/lib/catalogue-types";
import { whatsappUrl } from "~/lib/links";
import { itemMessage } from "~/lib/messages";
import { Picture } from "./Picture";

/** "Caprese Zoe School Backpack" under the brand line reads as "Zoe School Backpack". */
const shortName = (i: Item) =>
  i.name.toLowerCase().startsWith(`${i.brand.toLowerCase()} `)
    ? i.name.slice(i.brand.length + 1)
    : i.name;

/** One product: photo, brand, name, colours and sizes, and its code for ordering. */
export function ItemCard({ item, eager }: { item: Item; eager?: boolean }) {
  const ask = whatsappUrl(itemMessage(item));
  return (
    <article className="flex h-full flex-col">
      <div className="aspect-[4/3] overflow-hidden rounded border border-line bg-white p-2">
        {item.img ? (
          <Picture img={item.img} alt={item.alt} eager={eager} />
        ) : (
          <div className="grid h-full place-items-center text-sm text-muted">No photo yet</div>
        )}
      </div>
      <p className="mt-2 text-xs font-semibold tracking-wide text-muted uppercase">{item.brand}</p>
      <h3 className="mt-0.5 text-[.95rem] leading-snug font-semibold">{shortName(item)}</h3>
      {(item.colours.length > 0 || item.sizes.length > 0) && (
        <p className="mt-1 text-sm text-muted">
          {[item.colours.join(", "), item.sizes.join(", ")].filter(Boolean).join(" · ")}
        </p>
      )}
      <p className="mt-auto pt-2 text-sm">
        Code <span className="font-mono font-semibold">{item.id}</span>
        {ask && (
          <>
            {" · "}
            <a href={ask} target="_blank" rel="noopener" className="link">
              Ask the rate
            </a>
          </>
        )}
      </p>
    </article>
  );
}

export function ItemGrid({ items, eagerFirst = 0 }: { items: Item[]; eagerFirst?: number }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((i, n) => (
        <li key={i.id}>
          <ItemCard item={i} eager={n < eagerFirst} />
        </li>
      ))}
    </ul>
  );
}
