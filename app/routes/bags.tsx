import type { Route } from "./+types/bags";
import { categories } from "@content/categories";
import { categoryCounts, categoryCovers } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";
import { CategoryTile } from "~/components/CategoryTile";
import { JsonLd } from "~/components/JsonLd";

export function loader() {
  return { counts: categoryCounts(), covers: categoryCovers() };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "All bag categories | Hinglaj Bags, Hubballi",
    description:
      "School bags, college backpacks, office bags, trolleys, duffels, handbags, wallets, kids' and sports bags. Bag wholesale in Durgad Bail, Hubballi.",
    path: "/bags",
  });

export default function Bags({ loaderData }: Route.ComponentProps) {
  return (
    <main id="main">
      <JsonLd data={breadcrumbJsonLd([{ name: "Bags", path: "/bags" }])} />
      <PageHeader
        title="All bags"
        sub="Eleven categories of branded bags and our own Hinglaj Select range. Open one to see the products, then add what you need to your order list."
        crumbs={[{ name: "Bags", path: "/bags" }]}
      />
      <section className="py-8 md:py-12">
        <ul className="wrap grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <CategoryTile
                level={2}
                category={c}
                count={loaderData.counts[c.slug]}
                cover={loaderData.covers[c.slug]}
                eager={i < 4}
              />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
