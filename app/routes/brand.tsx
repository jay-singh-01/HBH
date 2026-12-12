import { data } from "react-router";
import type { Route } from "./+types/brand";
import { supplierById } from "@content/suppliers";
import { site } from "@content/site";
import { t } from "@content/strings";
import { itemsForSupplier } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { ShareButton } from "~/components/ShareButton";
import { PageHeader } from "~/components/PageHeader";
import { CatalogueGrid } from "~/components/CatalogueGrid";
import { JsonLd } from "~/components/JsonLd";

export function loader({ params }: Route.LoaderArgs) {
  const s = supplierById(params.brand);
  if (!s) throw data("Not found", { status: 404 });
  const items = itemsForSupplier(s.id);
  return { id: s.id, items };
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
      >
        <div className="mt-6 flex flex-wrap gap-2">
          {authorised && <span className="chip bg-brass text-ink">{t.brands.authorised}</span>}
          {s.brands.length > 1 &&
            s.brands.map((b) => (
              <span key={b} className="chip bg-ink/[.06]">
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
      <section className="py-6 md:py-8">
        <div className="wrap">
          <h2 className="sr-only">{t.brands.catalogue}</h2>
          <CatalogueGrid
            items={loaderData.items}
            facets={s.brands.length > 1 ? ["category", "brand", "size"] : ["category", "size"]}
          />
          <p className="mt-4 text-sm text-muted">{t.item.colourNote}</p>
        </div>
      </section>
    </main>
  );
}
