import { Link } from "react-router";
import { bulkPresets } from "@content/bulk";
import { t } from "@content/strings";
import type { ItemLite } from "~/lib/catalogue-types";
import { LazyMount } from "~/components/LazyMount";

const loadBulk = () => import("~/components/BulkBuilder").then((m) => m.BulkBuilder);

/** S6: the trader's tool, lazy-loaded as it nears the viewport. */
export function BulkSection({ items }: { items: ItemLite[] }) {
  const teaser = (
    <div className="space-y-4">
      <p className="font-display text-lg text-muted italic">{t.bulk.presets}</p>
      <ul className="scroller-x -mx-5 gap-3 px-5" tabIndex={0} aria-label={t.bulk.presets}>
        {bulkPresets.map((p) => (
          <li key={p.id} className="tag-card w-56 px-4 pt-8 pb-4">
            <span className="tag-hole" aria-hidden="true" />
            <span className="block font-display text-xl leading-tight font-bold">{p.name}</span>
            <span className="mt-1 block text-sm text-muted">{p.blurb}</span>
          </li>
        ))}
      </ul>
      <Link to="/bulk-order" className="btn btn-dark">
        {t.bulk.title}
      </Link>
    </div>
  );
  return (
    <section id="bulk" aria-labelledby="bulk-title" className="tex-canvas relative py-20">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,42rem)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="kicker text-tag-dark">{t.bulk.kicker}</p>
          <h2 id="bulk-title" className="mt-3 text-[clamp(2.4rem,7vw,5rem)]">
            {t.bulk.title}
          </h2>
          <p className="mt-4 max-w-md text-lg text-muted">{t.bulk.sub}</p>
        </div>
        <div className="min-w-0">
          <LazyMount placeholder={teaser} load={loadBulk} props={{ items }} />
        </div>
      </div>
    </section>
  );
}
