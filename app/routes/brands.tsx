import { Link } from "react-router";
import type { Route } from "./+types/brands";
import { suppliers } from "@content/suppliers";
import { categories } from "@content/categories";
import { allItems } from "~/lib/catalogue.server";
import { meta as seo } from "~/lib/seo";
import { PageTitle } from "~/components/PageTitle";

export function loader() {
  const items = allItems();
  return {
    brands: suppliers
      .filter((s) => !s.house)
      .map((s) => {
        const mine = items.filter((i) => i.supplier === s.id);
        const cats = categories
          .filter((c) => mine.some((i) => i.category === c.slug))
          .map((c) => c.name);
        return { id: s.id, count: mine.length, cats };
      }),
  };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Brands | Hinglaj Bags, Hubballi",
    description: "Bag brands at Hinglaj Bags in Durgad Bail, Hubballi, alongside unbranded bags.",
    path: "/brands",
  });

export default function Brands({ loaderData }: Route.ComponentProps) {
  return (
    <main id="main" className="wrap">
      <PageTitle title="Brands">
        Branded bags we sell, alongside unbranded bags. Ask us which models are in the shop.
      </PageTitle>
      <ul className="divide-y divide-line border-y border-line">
        {loaderData.brands.map((b) => {
          const s = suppliers.find((x) => x.id === b.id)!;
          return (
            <li key={b.id} className="py-4">
              <Link to={`/brands/${b.id}`} className="text-lg font-semibold hover:underline">
                {s.brands.join(", ")}
              </Link>
              <p className="mt-0.5 text-sm text-muted">{s.story}</p>
              {b.count > 0 && (
                <p className="mt-1 text-sm">
                  {b.count} items on the site: {b.cats.join(", ").toLowerCase()}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
