import { useState } from "react";
import { data, Link } from "react-router";
import type { Route } from "./+types/category";
import { categories, categoryBySlug } from "@content/categories";
import { itemsInCategory } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { categoryMessage } from "~/lib/messages";
import { JsonLd } from "~/components/JsonLd";
import { PageTitle } from "~/components/PageTitle";
import { ItemGrid } from "~/components/ItemCard";
import { ContactButtons } from "~/components/ContactButtons";

export function loader({ params }: Route.LoaderArgs) {
  const category = categoryBySlug(params.category);
  if (!category) throw data("Not found", { status: 404 });
  return { slug: category.slug, items: itemsInCategory(category.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData }) => {
  const c = loaderData && categoryBySlug(loaderData.slug);
  if (!c) return [{ title: "Page not found | Hinglaj Bags" }];
  return seo({
    title: `${c.name}, wholesale and retail in Hubballi | Hinglaj Bags`,
    description: `${c.story} Hinglaj Bags, Durgad Bail, Hubballi.`,
    path: `/bags/${c.slug}`,
  });
};

export default function CategoryPage({ loaderData }: Route.ComponentProps) {
  const c = categoryBySlug(loaderData.slug)!;
  const { items } = loaderData;
  const brands = [...new Set(items.map((i) => i.brand))].sort();
  const [brand, setBrand] = useState<string | null>(null);
  const shown = brand ? items.filter((i) => i.brand === brand) : items;
  const idx = categories.indexOf(c);
  const next = categories[(idx + 1) % categories.length]!;

  return (
    <main id="main" className="wrap">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Bags", path: "/bags" },
          { name: c.name, path: `/bags/${c.slug}` },
        ])}
      />
      <PageTitle crumbs={[{ to: "/bags", label: "Bags" }]} title={c.name}>
        {c.story}
      </PageTitle>

      {c.sizeGuide.length > 0 && (
        <details className="mb-8 max-w-xl rounded border border-line px-4 py-3">
          <summary className="cursor-pointer font-semibold">{c.sizeGuideTitle}</summary>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {c.sizeGuide.map((r) => (
                <tr key={r.label} className="border-t border-line">
                  <th scope="row" className="py-1.5 pr-4 text-left font-medium">
                    {r.label}
                  </th>
                  <td className="py-1.5 text-muted">{r.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}

      {items.length > 0 ? (
        <>
          {brands.length > 1 && (
            <div
              className="mb-6 flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter by brand"
            >
              <span className="mr-1 text-sm text-muted">Brand:</span>
              {[null, ...brands].map((b) => (
                <button
                  key={b ?? "all"}
                  type="button"
                  onClick={() => setBrand(b)}
                  aria-pressed={brand === b}
                  className={`min-h-9 rounded border px-3 text-sm ${
                    brand === b
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-white hover:border-ink"
                  }`}
                >
                  {b ?? `All (${items.length})`}
                </button>
              ))}
            </div>
          )}
          <ItemGrid items={shown} eagerFirst={2} />
          <p className="mt-6 text-sm text-muted">
            Photos from the brands&apos; own catalogues. Colours and models at the shop may differ,
            so mention the item code when you ask.
          </p>
        </>
      ) : (
        <p className="max-w-xl rounded border border-line bg-soft p-4">
          We don&apos;t have photos of these on the site yet. They are at the shop: come in, or get
          in touch for photos and rates.
        </p>
      )}

      <section className="mt-10 border-t border-line pt-6">
        <h2 className="text-lg">Want rates for {c.name.toLowerCase()}?</h2>
        <p className="mt-1 mb-4 text-sm text-muted">
          Rates change with stock and quantity, so we give them when you ask.
        </p>
        <ContactButtons message={categoryMessage(c.name)} />
        <p className="mt-8 text-sm">
          Next:{" "}
          <Link to={`/bags/${next.slug}`} className="link">
            {next.name}
          </Link>
        </p>
      </section>
    </main>
  );
}
