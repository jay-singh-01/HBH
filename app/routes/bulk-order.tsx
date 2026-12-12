import type { Route } from "./+types/bulk-order";
import { t } from "@content/strings";
import { itemsLite } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";
import { BulkBuilder } from "~/components/BulkBuilder";
import { JsonLd } from "~/components/JsonLd";

export function loader() {
  return { items: itemsLite() };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Bulk-order builder | Hinglaj Bags, Hubballi",
    description:
      "Build a bulk bag order for your shop, school, company or event and send it on WhatsApp in one clean, itemised message.",
    path: "/bulk-order",
  });

export default function BulkOrder({ loaderData }: Route.ComponentProps) {
  return (
    <main id="main">
      <JsonLd data={breadcrumbJsonLd([{ name: "Bulk order", path: "/bulk-order" }])} />
      <PageHeader
        kicker={t.bulk.kicker}
        title={t.bulk.title}
        sub={t.bulk.sub}
        crumbs={[{ name: "Bulk order", path: "/bulk-order" }]}
      />
      <section className="tex-canvas py-10">
        <div className="wrap max-w-3xl">
          <BulkBuilder items={loaderData.items} />
        </div>
      </section>
    </main>
  );
}
