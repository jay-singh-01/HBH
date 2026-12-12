import { useMemo, useState } from "react";
import { t } from "@content/strings";
import type { Item } from "~/lib/catalogue-types";
import { swatch } from "~/lib/colours";
import { ItemCard } from "./ItemCard";

type Facet = "brand" | "colour" | "size";

/** Catalogue grid filterable by brand, colour and size. */
export function CatalogueGrid({
  items,
  facets = ["brand", "colour", "size"],
}: {
  items: Item[];
  facets?: Facet[];
}) {
  const [sel, setSel] = useState<Record<Facet, string | null>>({
    brand: null,
    colour: null,
    size: null,
  });
  const options = useMemo(() => {
    const uniq = (xs: string[]) => [...new Set(xs)].sort((a, b) => a.localeCompare(b));
    return {
      brand: uniq(items.map((i) => i.brand)),
      colour: uniq(items.flatMap((i) => i.colours)),
      size: uniq(items.flatMap((i) => i.sizes)),
    } satisfies Record<Facet, string[]>;
  }, [items]);
  const shown = items.filter(
    (i) =>
      (!sel.brand || i.brand === sel.brand) &&
      (!sel.colour || i.colours.includes(sel.colour)) &&
      (!sel.size || i.sizes.includes(sel.size)),
  );
  const label: Record<Facet, string> = {
    brand: t.item.brand,
    colour: t.item.colour,
    size: t.item.size,
  };
  const active = Object.values(sel).some(Boolean);

  return (
    <div>
      <div className="space-y-3" role="group" aria-label={t.item.filters}>
        {facets
          .filter((f) => options[f].length > 1)
          .map((f) => (
            <div key={f} className="flex items-center gap-3">
              <span className="w-16 shrink-0 text-sm font-semibold text-muted">{label[f]}</span>
              <div className="scroller-x -mr-5 gap-2 pr-5">
                {[null, ...options[f]].map((o) => {
                  const on = sel[f] === o;
                  return (
                    <button
                      key={o ?? "all"}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSel((s) => ({ ...s, [f]: o }))}
                      className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-[.95rem] font-medium whitespace-nowrap ring-1 transition-colors ${on ? "bg-ink text-chalk ring-ink" : "bg-white ring-ink/15 hover:ring-ink/40"}`}
                    >
                      {f === "colour" && o && (
                        <span
                          className="size-3.5 rounded-full ring-1 ring-ink/20"
                          style={{ background: swatch(o) }}
                        />
                      )}
                      {o ?? t.item.all}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
      </div>
      <p className="mt-5 text-sm text-muted" aria-live="polite">
        {shown.length} of {items.length}
        {active && (
          <button
            type="button"
            className="ml-3 underline underline-offset-4"
            onClick={() => setSel({ brand: null, colour: null, size: null })}
          >
            {t.item.reset}
          </button>
        )}
      </p>
      {shown.length ? (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((i) => (
            <li key={i.id} className="flex">
              <div className="w-full">
                <ItemCard item={i} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-xl border border-dashed border-ink/25 p-6 text-center text-muted">
          {t.item.none}
        </p>
      )}
    </div>
  );
}
