import { useMemo, useState } from "react";
import { t } from "@content/strings";
import type { Item } from "~/lib/catalogue-types";
import { swatch } from "~/lib/colours";
import { categoryBySlug } from "@content/categories";
import { ItemCard } from "./ItemCard";

type Facet = "category" | "brand" | "colour" | "size";

/** Catalogue grid filterable by brand, colour and size. */
export function CatalogueGrid({
  items,
  facets = ["brand", "size"],
}: {
  items: Item[];
  facets?: Facet[];
}) {
  const [sel, setSel] = useState<Record<Facet, string | null>>({
    category: null,
    brand: null,
    colour: null,
    size: null,
  });
  const options = useMemo(() => {
    const uniq = (xs: string[]) => [...new Set(xs)].sort((a, b) => a.localeCompare(b));
    return {
      category: [...new Set(items.map((i) => i.category))],
      brand: uniq(items.map((i) => i.brand)),
      colour: uniq(items.flatMap((i) => i.colours)),
      size: uniq(items.flatMap((i) => i.sizes)),
    } satisfies Record<Facet, string[]>;
  }, [items]);
  const shown = items.filter(
    (i) =>
      (!sel.category || i.category === sel.category) &&
      (!sel.brand || i.brand === sel.brand) &&
      (!sel.colour || i.colours.includes(sel.colour)) &&
      (!sel.size || i.sizes.includes(sel.size)),
  );
  const label: Record<Facet, string> = {
    category: "Type",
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
              <span className="w-14 shrink-0 text-sm font-semibold text-muted">{label[f]}</span>
              <div className="scroller-x -mr-5 gap-2 pr-5">
                {[null, ...options[f]].map((o) => {
                  const on = sel[f] === o;
                  return (
                    <button
                      key={o ?? "all"}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSel((s) => ({ ...s, [f]: o }))}
                      className={`flex min-h-11 items-center gap-2 rounded-lg px-3.5 text-[.95rem] font-medium whitespace-nowrap ring-1 transition-colors ${on ? "bg-ink text-white ring-ink" : "bg-white ring-ink/15 hover:ring-ink/40"}`}
                    >
                      {f === "colour" && o && (
                        <span
                          className="size-3.5 rounded-full ring-1 ring-ink/20"
                          style={{ background: swatch(o) }}
                        />
                      )}
                      {o === null
                        ? t.item.all
                        : f === "category"
                          ? (categoryBySlug(o)?.name ?? o)
                          : o}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
      </div>
      <p className="mt-4 text-sm text-muted" aria-live="polite">
        {shown.length} {shown.length === 1 ? "product" : "products"}
        {active ? ` of ${items.length}` : ""}
        {active && (
          <button
            type="button"
            className="ml-3 underline underline-offset-4"
            onClick={() => setSel({ category: null, brand: null, colour: null, size: null })}
          >
            {t.item.reset}
          </button>
        )}
      </p>
      {shown.length ? (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {shown.map((i, n) => (
            <li key={i.id}>
              <ItemCard item={i} eager={n < 2} />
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
