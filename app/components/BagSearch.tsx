import { useDeferredValue, useId, useMemo, useState } from "react";
import { Link } from "react-router";
import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import { priceListMessage } from "~/lib/messages";
import { AskButton } from "./AskButton";

export interface SearchRow {
  id: string;
  name: string;
  brand: string;
  category: string;
  colours: string[];
}

/** Lowercase, no accents, no punctuation: "Lavie Mono-Cécile" → "lavie mono cecile". */
const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Search every product by name, brand, category or colour. Every word typed
 * must match (in any order); results link to the product on its category page.
 */
export function BagSearch({ rows }: { rows: SearchRow[] }) {
  const id = useId();
  const [q, setQ] = useState("");
  const deferred = useDeferredValue(q);
  const index = useMemo(
    () =>
      rows.map((r) => ({
        r,
        text: norm(
          `${r.name} ${r.brand} ${categoryBySlug(r.category)?.name ?? ""} ${r.colours.join(" ")}`,
        ),
      })),
    [rows],
  );
  const words = norm(deferred).split(" ").filter(Boolean);
  const hits = words.length
    ? index.filter((x) => words.every((w) => x.text.includes(w))).map((x) => x.r)
    : [];

  return (
    <div role="search" className="rounded-[22px] bg-white p-4 ring-1 ring-ink/10 sm:p-5">
      <label htmlFor={id} className="font-display text-2xl font-bold">
        {t.search.label}
      </label>
      <input
        id={id}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value.slice(0, 80))}
        placeholder={t.search.placeholder(rows.length)}
        autoComplete="off"
        enterKeyHint="search"
        className="mt-3 h-12 w-full rounded-xl bg-chalk px-4 text-[1.05rem] ring-1 ring-ink/15 outline-none placeholder:text-muted focus:ring-2 focus:ring-ink"
      />
      <div aria-live="polite" className="mt-3">
        {words.length > 0 &&
          (hits.length ? (
            <>
              <p className="text-sm text-muted">{t.search.count(hits.length)}</p>
              <ul className="mt-2 divide-y divide-dashed divide-ink/15">
                {hits.slice(0, 12).map((h) => (
                  <li key={h.id}>
                    <Link
                      to={`/bags/${h.category}#${h.id}`}
                      className="flex min-h-12 items-center justify-between gap-3 py-2.5"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{h.name}</span>
                        <span className="block truncate text-sm text-muted">
                          {h.brand} · {categoryBySlug(h.category)?.name}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-muted">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              {hits.length > 12 && <p className="mt-2 text-sm text-muted">{t.search.more}</p>}
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-muted">{t.search.none(deferred.trim())}</p>
              <AskButton message={priceListMessage()} className="btn btn-sm btn-wa" />
            </div>
          ))}
      </div>
    </div>
  );
}
