import { Link } from "react-router";
import type { Route } from "./+types/wholesale";
import { steps, tradeTerms } from "@content/wholesale";
import { t } from "@content/strings";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { priceListMessage } from "~/lib/messages";
import { PageHeader } from "~/components/PageHeader";
import { AskButton } from "~/components/AskButton";
import { JsonLd } from "~/components/JsonLd";
import { Todo } from "~/components/Todo";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Bag wholesale in Hubli: how buying works | Hinglaj Bags",
    description:
      "Visit, WhatsApp your list, get today's wholesale rates, then pay and collect or get it delivered. Bag wholesale for shops across North Karnataka.",
    path: "/wholesale",
  });

export default function Wholesale() {
  const terms = tradeTerms.filter((x) => x.body);
  const todo = tradeTerms.filter((x) => !x.body);
  return (
    <main id="main">
      <JsonLd data={breadcrumbJsonLd([{ name: "Wholesale", path: "/wholesale" }])} />
      <PageHeader
        kicker="Wholesale"
        title="How buying wholesale works"
        sub={
          <>
            <p>
              For shopkeepers and resellers from Hubballi-Dharwad and every North Karnataka town.
            </p>
            <p lang="hi" className="mt-2 text-xl text-tag-dark">
              {t.script.traderLineHi}
            </p>
          </>
        }
        crumbs={[{ name: "Wholesale", path: "/wholesale" }]}
        script={t.script.traderLineHi.split(" ")[0]}
        scriptLang="hi"
      >
        <div className="mt-7 flex flex-wrap gap-3">
          <AskButton
            message={priceListMessage()}
            className="btn btn-primary"
            labels={{ whatsapp: t.actions.getPriceList }}
            hint
          />
          <Link to="/bulk-order" className="btn btn-ghost">
            {t.nav.bulkOrder}
          </Link>
        </div>
      </PageHeader>
      <section className="py-10 md:py-12">
        <ol className="wrap grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="relative overflow-hidden rounded-2xl bg-white p-5 ring-1 ring-ink/[.08]"
            >
              <span
                className="grid size-9 place-items-center rounded-full bg-ink text-sm font-bold text-white"
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <h2 className="mt-4 text-xl">{s.title}</h2>
              <p className="mt-2 text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>
      {(terms.length > 0 || import.meta.env.DEV) && (
        <section className="py-12">
          <div className="wrap max-w-3xl">
            <h2 className="text-4xl">Trade terms</h2>
            <dl className="mt-6 divide-y divide-dashed divide-ink/20">
              {terms.map((x) => (
                <div key={x.id} className="py-4">
                  <dt className="text-lg font-semibold">{x.title}</dt>
                  <dd className="mt-1 text-muted">{x.body}</dd>
                </div>
              ))}
            </dl>
            {todo.map((x) => (
              <div key={x.id}>
                <Todo>{x.title} (content/wholesale.ts)</Todo>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
