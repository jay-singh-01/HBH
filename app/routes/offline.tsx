import { Link } from "react-router";
import type { Route } from "./+types/offline";
import { t } from "@content/strings";
import { meta as seo, fullAddress } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Offline | Hinglaj Bags",
    description: "You're offline.",
    path: "/offline",
    noindex: true,
  });

export default function Offline() {
  return (
    <main id="main">
      <PageHeader title={t.offline.title} sub={t.offline.body} />
      <section className="tex-canvas py-10">
        <div className="wrap space-y-4">
          <p className="text-lg">{fullAddress}</p>
          <p className="text-muted">{t.visit.hoursSummary}</p>
          <Link to="/order-list" className="btn btn-dark">
            {t.nav.orderList}
          </Link>
        </div>
      </section>
    </main>
  );
}
