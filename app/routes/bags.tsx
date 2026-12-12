import type { Route } from "./+types/bags";
import { categories } from "@content/categories";
import { categoryEntries } from "~/lib/covers.server";
import { meta as seo } from "~/lib/seo";
import { PageTitle } from "~/components/PageTitle";
import { CategoryList } from "~/components/CategoryList";

export function loader() {
  return { cats: categoryEntries() };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "All bags | Hinglaj Bags, Hubballi",
    description:
      "School bags, backpacks, office bags, trolley bags, duffels, handbags, wallets, kids' bags, sports bags and travel accessories at Hinglaj Bags, Durgad Bail, Hubballi.",
    path: "/bags",
  });

export default function Bags({ loaderData }: Route.ComponentProps) {
  const entries = loaderData.cats.map((e) => ({
    ...e,
    category: categories.find((c) => c.slug === e.slug)!,
  }));
  return (
    <main id="main" className="wrap">
      <PageTitle title="All bags">
        Pick a category to see the items, their sizes and colours. The shop carries more than what
        is shown here, including unbranded bags, so ask if you don&apos;t see what you need.
      </PageTitle>
      <CategoryList entries={entries} />
    </main>
  );
}
