import type { Route } from "./+types/wholesale";
import { steps, tradeTerms } from "@content/wholesale";
import { store } from "@content/store";
import { meta as seo } from "~/lib/seo";
import { PageTitle } from "~/components/PageTitle";
import { ContactButtons } from "~/components/ContactButtons";

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Buying wholesale | Hinglaj Bags, Hubballi",
    description:
      "How shopkeepers, schools and companies buy bags in bulk from Hinglaj Bags, Durgad Bail, Hubballi.",
    path: "/wholesale",
  });

export default function Wholesale() {
  const terms = tradeTerms.filter((t) => t.body.trim());
  return (
    <main id="main" className="wrap">
      <PageTitle title="Buying wholesale">
        Shopkeepers, schools, coaching centres and companies buy bags from us in bulk. There is no
        online cart: you send us your list, and we give you today&apos;s rates.
      </PageTitle>

      <ol className="max-w-2xl space-y-5">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-ink font-semibold">
              {i + 1}
            </span>
            <div>
              <h2 className="text-lg">{s.title}</h2>
              <p className="mt-0.5 text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-10 max-w-2xl">
        <h2 className="text-xl">What to put in your message</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-muted">
          <li>The item codes from this site, or a photo of the bag you want</li>
          <li>How many of each, and any colours or sizes</li>
          <li>Your name, shop or school, and town</li>
          <li>When you need it, and whether you will collect or need delivery</li>
        </ul>
        <p className="mt-4 text-muted">{store.deliveryNote}</p>
      </section>

      {terms.length > 0 && (
        <section className="mt-10 max-w-2xl">
          <h2 className="text-xl">Terms</h2>
          <dl className="mt-3 divide-y divide-line border-y border-line">
            {terms.map((t) => (
              <div key={t.id} className="py-3">
                <dt className="font-semibold">{t.title}</dt>
                <dd className="mt-0.5 text-muted">{t.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="mt-10">
        <ContactButtons />
      </div>
    </main>
  );
}
