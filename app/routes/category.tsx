import { data, Link } from "react-router";
import type { Route } from "./+types/category";
import { categories, categoryBySlug } from "@content/categories";
import { site } from "@content/site";
import { t } from "@content/strings";
import { itemsInCategory } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { categoryMessage } from "~/lib/messages";
import { CatalogueGrid } from "~/components/CatalogueGrid";
import { AskButton } from "~/components/AskButton";
import { ShareButton } from "~/components/ShareButton";
import { Reels } from "~/scenes/Reels";
import { JsonLd } from "~/components/JsonLd";
import { Breadcrumbs } from "~/components/PageHeader";

export function loader({ params }: Route.LoaderArgs) {
  const category = categoryBySlug(params.category);
  if (!category) throw data("Not found", { status: 404 });
  return { slug: category.slug, items: itemsInCategory(category.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData }) => {
  const c = loaderData && categoryBySlug(loaderData.slug);
  if (!c) return [{ title: "Not found | Hinglaj Bags" }];
  return seo({
    title: `${c.name} wholesale in Hubballi | Hinglaj Bags`,
    description: `${c.story.split(". ")[0]}. Bulk and retail at Hinglaj Bags, Durgad Bail, Hubballi.`,
    path: `/bags/${c.slug}`,
    image: `/og/bags-${c.slug}.jpg`,
  });
};

export default function CategoryPage({ loaderData }: Route.ComponentProps) {
  const c = categoryBySlug(loaderData.slug)!;
  const idx = categories.indexOf(c);
  const next = categories[(idx + 1) % categories.length]!;
  return (
    <main id="main">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Bags", path: "/bags" },
          { name: c.name, path: `/bags/${c.slug}` },
        ])}
      />
      <header className="border-b border-ink/[.07] bg-white pt-6 pb-6 md:pt-10">
        <div className="wrap">
          <Breadcrumbs
            crumbs={[
              { name: "Bags", path: "/bags" },
              { name: c.name, path: `/bags/${c.slug}` },
            ]}
          />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="text-[clamp(2rem,7vw,3.25rem)]">{c.name}</h1>
              <p className="mt-3 text-[1.05rem] text-muted">{c.story}</p>
              {c.slug === "corporate-bags" && site.logoPrintingOffered && (
                <p className="chip mt-3 bg-brass text-ink">{t.category.logoPrinting}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <AskButton message={categoryMessage(c.name)} className="btn btn-sm btn-wa" hint />
              <ShareButton
                title={`${c.name} | Hinglaj Bags, Hubballi`}
                className="btn btn-sm btn-ghost"
              />
            </div>
          </div>
        </div>
      </header>

      <section className="py-6 md:py-8" aria-labelledby="catalogue">
        <div className="wrap">
          <h2 id="catalogue" className="sr-only">
            Products
          </h2>
          <CatalogueGrid items={loaderData.items} />
          <p className="mt-4 text-sm text-muted">{t.item.colourNote}</p>
        </div>
      </section>

      <section className="border-t border-ink/[.07] bg-white py-10" aria-labelledby="size-guide">
        <div className="wrap">
          <h2 id="size-guide" className="text-2xl">
            {c.sizeGuideTitle}
          </h2>
          <dl className="mt-4 grid gap-px overflow-hidden rounded-xl bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2 lg:grid-cols-4">
            {c.sizeGuide.map((r) => (
              <div key={r.label} className="bg-white p-4">
                <dt className="font-semibold">{r.label}</dt>
                <dd className="text-sm text-muted">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted">
            General guidance. Ask us and we'll help you pick.
          </p>
        </div>
      </section>

      <Reels category={c.slug} />

      <section className="py-10">
        <div className="wrap">
          <Link
            to={`/bags/${next.slug}`}
            className="group flex items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-ink/[.08]"
          >
            <span>
              <span className="text-sm text-muted">Next category</span>
              <span className="block font-display text-2xl font-bold">{next.name}</span>
            </span>
            <span aria-hidden="true" className="text-2xl text-muted">
              →
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
