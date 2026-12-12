import { data } from "react-router";
import type { Route } from "./+types/brand";
import { suppliers } from "@content/suppliers";
import { categories } from "@content/categories";
import { itemsForSupplier } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { JsonLd } from "~/components/JsonLd";
import { PageTitle } from "~/components/PageTitle";
import { ItemGrid } from "~/components/ItemCard";
import { ContactButtons } from "~/components/ContactButtons";

export function loader({ params }: Route.LoaderArgs) {
  const s = suppliers.find((x) => x.id === params.brand && !x.house);
  if (!s) throw data("Not found", { status: 404 });
  return { id: s.id, items: itemsForSupplier(s.id) };
}

export const meta: Route.MetaFunction = ({ loaderData }) => {
  const s = loaderData && suppliers.find((x) => x.id === loaderData.id);
  if (!s) return [{ title: "Page not found | Hinglaj Bags" }];
  return seo({
    title: `${s.name} bags in Hubballi | Hinglaj Bags`,
    description: `${s.brands.join(", ")} bags at Hinglaj Bags, Durgad Bail, Hubballi. ${s.story}`,
    path: `/brands/${s.id}`,
  });
};

export default function Brand({ loaderData }: Route.ComponentProps) {
  const s = suppliers.find((x) => x.id === loaderData.id)!;
  const groups = categories
    .map((c) => ({ c, items: loaderData.items.filter((i) => i.category === c.slug) }))
    .filter((g) => g.items.length);
  return (
    <main id="main" className="wrap">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Brands", path: "/brands" },
          { name: s.name, path: `/brands/${s.id}` },
        ])}
      />
      <PageTitle crumbs={[{ to: "/brands", label: "Brands" }]} title={s.brands.join(", ")}>
        {s.story}
      </PageTitle>
      {groups.map((g, n) => (
        <section key={g.c.slug} className="mb-10">
          <h2 className="mb-4 text-xl">{g.c.name}</h2>
          <ItemGrid items={g.items} eagerFirst={n === 0 ? 2 : 0} />
        </section>
      ))}
      <p className="text-sm text-muted">
        Photos and product names from the {s.name} catalogue. Ask us which models are at the shop.
      </p>
      <div className="mt-6">
        <ContactButtons />
      </div>
    </main>
  );
}
