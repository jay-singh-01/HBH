import type { Route } from "./+types/order-list";
import { t } from "@content/strings";
import { meta as seo } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";
import { OrderListPanel } from "~/components/OrderListPanel";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Your order list | Hinglaj Bags",
    description: "Items and quantities saved on this phone, ready to send on WhatsApp.",
    path: "/order-list",
    noindex: true,
  });

export default function OrderListPage() {
  return (
    <main id="main">
      <PageHeader
        kicker={t.nav.orderList}
        title={t.orderList.title}
        crumbs={[{ name: t.nav.orderList, path: "/order-list" }]}
      />
      <section className="tex-canvas py-8">
        <div className="wrap max-w-2xl">
          <OrderListPanel />
        </div>
      </section>
    </main>
  );
}
