import { data, Link } from "react-router";
import type { Route } from "./+types/brand";
import { supplierById } from "@content/suppliers";
import { categoryBySlug } from "@content/categories";
import { site } from "@content/site";
import { t } from "@content/strings";
import { itemsForSupplier } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { ShareButton } from "~/components/ShareButton";
import { PageHeader } from "~/components/PageHeader";
import { CatalogueGrid } from "~/components/CatalogueGrid";
import { BagArt } from "~/components/BagArt";
import { JsonLd } from "~/components/JsonLd";

export function loader({ params }: Route.LoaderArgs) {
  const s = supplierById(params.brand);
  if (!s) throw data("Not found", { status: 404 });
  const items = itemsForSupplier(s.id);
  const cats = [...new Set(items.map((i) => i.category))];
  return { id: s.id, items, cats };
}

export const meta: Route.MetaFunction = ({ loaderData }) => {
  const s = loaderData && supplierById(loaderData.id);
  if (!s) return [{ title: "Not found | Hinglaj Bags" }];
  return seo({
    title: `${s.name} bags in Hubballi | Hinglaj Bags`,
    description: `${s.knownFor}. ${s.house ? "Our own range" : `${s.brands.join(", ")}`} at Hinglaj Bags, Durgad Bail, Hubballi. Rates on WhatsApp.`,
    path: `/brands/${s.id}`,
    image: `/og/brands-${s.id}.jpg`,
  });
};

export default function BrandPage({ loaderData }: Route.ComponentProps) {
  const s = supplierById(loaderData.id)!;
  const authorised = site.authorisedDealerFor.includes(s.id);
  return (
    <main id="main">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Brands", path: "/brands" },
          { name: s.name, path: `/brands/${s.id}` },
        ])}
      />
      <PageHeader
        kicker={s.house ? t.brands.house : s.company}
        title={s.name}
        sub={<p>{s.story}</p>}
        crumbs={[
          { name: "Brands", path: "/brands" },
          { name: s.name, path: `/brands/${s.id}` },
        ]}
        tone={s.house ? "leather" : "ink"}
      >
        <div className="mt-6 flex flex-wrap gap-2">
          {authorised && <span className="chip bg-brass text-ink">{t.brands.authorised}</span>}
          {s.brands.length > 1 &&
            s.brands.map((b) => (
              <span key={b} className="chip bg-chalk/10">
                {b}
              </span>
            ))}
        </div>
        <div className="mt-5">
          <ShareButton
            title={`${s.name} at Hinglaj Bags, Hubballi`}
            className="btn btn-sm btn-ghost"
          />
        </div>
      </PageHeader>
      {loaderData.cats.length > 0 && (
        <section className="tex-canvas py-8">
          <div className="wrap">
            <h2 className="mb-4 text-2xl">{t.brands.covers}</h2>
            <ul className="scroller-x -mx-5 gap-2 px-5">
              {loaderData.cats.map((slug) => {
                const c = categoryBySlug(slug)!;
                return (
                  <li key={slug}>
                    <Link
                      to={`/bags/${slug}`}
                      className="flex min-h-11 items-center gap-2 rounded-full bg-white py-1 pr-4 pl-1 font-medium ring-1 ring-ink/10"
                    >
                      <BagArt kind={c.art} className="size-9" flat />
                      {c.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
      <section className="py-10">
        <div className="wrap">
          <h2 className="mb-6 text-3xl">{t.brands.catalogue}</h2>
          <CatalogueGrid
            items={loaderData.items}
            facets={s.brands.length > 1 ? ["brand", "colour", "size"] : ["colour", "size"]}
          />
        </div>
      </section>
    </main>
  );
}
