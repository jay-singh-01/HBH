import type { Route } from "./+types/brands";
import { suppliers } from "@content/suppliers";
import { t } from "@content/strings";
import { allItems, brandShowcase } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";
import { BrandMarquee, BrandCard } from "~/components/Brands";
import { JsonLd } from "~/components/JsonLd";

export function loader() {
  const counts: Record<string, number> = {};
  for (const i of allItems()) counts[i.supplier] = (counts[i.supplier] ?? 0) + 1;
  const photos = Object.fromEntries(suppliers.map((s) => [s.id, brandShowcase(s.id)]));
  return { counts, photos };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Bag brands we stock | Hinglaj Bags, Hubballi",
    description:
      "VIP, Skybags, Safari, American Tourister, Wildcraft, Lavie and our own Hinglaj Select range, under one roof in Durgad Bail, Hubballi.",
    path: "/brands",
  });

export default function Brands({ loaderData }: Route.ComponentProps) {
  return (
    <main id="main">
      <JsonLd data={breadcrumbJsonLd([{ name: "Brands", path: "/brands" }])} />
      <PageHeader
        kicker={t.brands.kicker}
        title={t.brands.title}
        sub={t.brands.sub}
        crumbs={[{ name: "Brands", path: "/brands" }]}
      />
      <BrandMarquee />
      <section className="tex-canvas py-12">
        <ul className="wrap grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {suppliers.map((s) => (
            <li key={s.id}>
              <BrandCard
                supplier={s}
                count={loaderData.counts[s.id] ?? 0}
                photos={loaderData.photos[s.id]}
              />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
