import type { Route } from "./+types/visit";
import { t } from "@content/strings";
import { store } from "@content/store";
import { breadcrumbJsonLd, meta as seo, storeJsonLd } from "~/lib/seo";
import { PageHeader } from "~/components/PageHeader";
import { StoreCard } from "~/components/StoreCard";
import { JsonLd } from "~/components/JsonLd";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Visit Hinglaj Bags | Belgaum Galli, Durgad Bail, Hubballi",
    description:
      "Directions, opening hours (9 AM – 9 PM, closed Wednesdays), quieter times and delivery. Bag wholesale shop in Durgad Bail, Hubballi 580028.",
    path: "/visit",
  });

export default function Visit() {
  return (
    <main id="main">
      <JsonLd data={storeJsonLd()} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Visit", path: "/visit" }])} />
      <PageHeader
        kicker={t.visit.kicker}
        title={t.visit.title}
        sub="In the middle of Hubballi's busiest market streets. Come and see the whole range in person."
        crumbs={[{ name: "Visit", path: "/visit" }]}
        script={store.greeting}
      />
      <section className="tex-canvas py-10 md:py-14">
        <div className="wrap">
          <StoreCard level={2} />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                h: "Come early",
                p: `${store.quieterTimes} are calmer, with more time to compare bags.`,
              },
              {
                h: "Bring your list",
                p: "Build an order list on this site and show it at the counter, or send it on WhatsApp first.",
              },
              {
                h: "Coming from another town?",
                p: "Send your list before you travel and we'll have it ready to check and pack.",
              },
            ].map((b) => (
              <div key={b.h} className="rounded-2xl bg-white p-5 ring-1 ring-ink/10">
                <h2 className="text-2xl">{b.h}</h2>
                <p className="mt-2 text-muted">{b.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
