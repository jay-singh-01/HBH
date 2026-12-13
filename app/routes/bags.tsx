import type { Route } from "./+types/bags";
import { categories } from "@content/categories";
import { t } from "@content/strings";
import { allItems, categoryCounts } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";
import { CategoryTag } from "~/components/CategoryTag";
import { JsonLd } from "~/components/JsonLd";
import { BagSearch } from "~/components/BagSearch";

export function loader() {
  return {
    counts: categoryCounts(),
    // A slim index for the search box: no photos, so it stays small.
    search: allItems().map((i) => ({
      id: i.id,
      name: i.name,
      brand: i.brand,
      category: i.category,
      colours: i.colours,
    })),
  };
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
        kicker={t.carousel.kicker}
        title="Every bag in the market"
        sub="Eleven categories, branded and our own Hinglaj Select range. Tap a tag to see the range, then add quantities to your order list."
        crumbs={[{ name: "Bags", path: "/bags" }]}
        script={t.script.bagKn}
      />
      <section className="tex-canvas pt-8">
        <div className="wrap">
          <BagSearch rows={loaderData.search} />
        </div>
      </section>
      <section className="tex-canvas py-12">
        <ul className="wrap grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <CategoryTag
                level={2}
                category={c}
                count={loaderData.counts[c.slug]}
                index={i}
                className="h-full"
              />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
