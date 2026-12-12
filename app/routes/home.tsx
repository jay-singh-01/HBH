import { Link } from "react-router";
import type { Route } from "./+types/home";
import { categories } from "@content/categories";
import { steps } from "@content/wholesale";
import { popularItems } from "~/lib/catalogue.server";
import { categoryEntries } from "~/lib/covers.server";
import { slotImage } from "~/lib/images";
import { meta as seo, storeJsonLd, fullAddress, closedNote } from "~/lib/seo";
import { JsonLd } from "~/components/JsonLd";
import { ContactButtons } from "~/components/ContactButtons";
import { OpenNow } from "~/components/OpenNow";
import { CategoryList } from "~/components/CategoryList";
import { ItemGrid } from "~/components/ItemCard";
import { Picture } from "~/components/Picture";

/** Runs at build time: the catalogue CSV never ships to the browser. */
export function loader() {
  return {
    cats: categoryEntries(),
    popular: popularItems(8),
    shopfront: slotImage("shopfront") ?? null,
  };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Hinglaj Bags | Bag wholesale and retail in Durgad Bail, Hubballi",
    description:
      "School bags, college backpacks, office bags, trolley bags, handbags, wallets and travel bags. Wholesale for shops and schools, retail for families. Belgaum Galli, Durgad Bail, Hubballi.",
    path: "/",
  });

export default function Home({ loaderData }: Route.ComponentProps) {
  const { cats, popular, shopfront } = loaderData;
  const entries = cats.map((e) => ({ ...e, category: categories.find((c) => c.slug === e.slug)! }));
  return (
    <main id="main">
      <JsonLd data={storeJsonLd()} />

      <section className="border-b border-line">
        <div
          className={`wrap py-8 sm:py-12 ${shopfront ? "grid gap-8 md:grid-cols-2 md:items-center" : ""}`}
        >
          <div className="max-w-2xl">
            <h1 className="text-[1.9rem] sm:text-[2.6rem]">
              Bags for shops, schools and families, in Durgad Bail, Hubballi
            </h1>
            <p className="mt-4 text-lg text-muted">
              School bags, college backpacks, office bags, trolley bags, handbags, wallets and
              travel bags. Shopkeepers and schools buy from us in bulk. Families and students come
              in for one.
            </p>
            <p className="mt-5 text-[.95rem]">
              {fullAddress}
              <br />9 AM to 9 PM, {closedNote.toLowerCase()}. <OpenNow />
            </p>
            <div className="mt-5">
              <ContactButtons />
            </div>
          </div>
          {shopfront && (
            <div className="overflow-hidden rounded border border-line">
              <Picture
                img={shopfront}
                alt="The Hinglaj Bags shop in Durgad Bail"
                fit="cover"
                eager
                sizes="(min-width: 768px) 560px, 100vw"
              />
            </div>
          )}
        </div>
      </section>

      <section className="wrap py-10" aria-labelledby="cats">
        <h2 id="cats" className="text-2xl">
          What we sell
        </h2>
        <div className="mt-5">
          <CategoryList entries={entries} />
        </div>
      </section>

      <section className="wrap py-10" aria-labelledby="items">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="items" className="text-2xl">
            A few of the bags
          </h2>
          <Link to="/bags" className="link shrink-0 text-sm">
            See all bags
          </Link>
        </div>
        <p className="mt-1 text-sm text-muted">Photos from the brands&apos; own catalogues.</p>
        <div className="mt-5">
          <ItemGrid items={popular} eagerFirst={2} />
        </div>
      </section>

      <section className="wrap py-10" aria-labelledby="trade">
        <div className="rounded border border-line p-5 sm:p-8">
          <h2 id="trade" className="text-2xl">
            Buying for a shop or a school?
          </h2>
          <ol className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title}>
                <p className="font-semibold">
                  {i + 1}. {s.title}
                </p>
                <p className="mt-1 text-sm text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5">
            <Link to="/wholesale" className="link">
              More about buying wholesale
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
