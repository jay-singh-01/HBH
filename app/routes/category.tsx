import { ViewTransition } from "react";
import { data, Link } from "react-router";
import type { Route } from "./+types/category";
import { categories, categoryBySlug } from "@content/categories";
import { site } from "@content/site";
import { t } from "@content/strings";
import { itemsInCategory } from "~/lib/catalogue.server";
import { breadcrumbJsonLd, meta as seo } from "~/lib/seo";
import { categoryMessage } from "~/lib/messages";
import { CategoryPhoto } from "~/components/CategoryPhoto";
import { CatalogueGrid } from "~/components/CatalogueGrid";
import { AskButton } from "~/components/AskButton";
import { AddToList } from "~/components/AddToList";
import { ShareButton } from "~/components/ShareButton";
import { Reels } from "~/scenes/Reels";
import { JsonLd } from "~/components/JsonLd";

export function loader({ params }: Route.LoaderArgs) {
  const category = categoryBySlug(params.category);
  if (!category) throw data("Not found", { status: 404 });
  return { slug: category.slug, items: itemsInCategory(category.slug) };
}

export const meta: Route.MetaFunction = ({ loaderData }) => {
  const c = loaderData && categoryBySlug(loaderData.slug);
  if (!c) return [{ title: "Not found | Hinglaj Bags" }];
  return seo({
    // Long names use the short form, so Google shows the whole title.
    title: `${c.name.length > 30 ? c.name.split(",")[0] : c.name} wholesale in Hubballi | Hinglaj Bags`,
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
      <header className="tex-ink relative overflow-hidden pt-28 pb-10 text-chalk md:pt-36">
        <div className="wrap grid items-end gap-8 md:grid-cols-[1.2fr_1fr]">
          <div>
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-dark">
              <Link to="/" className="tap hover:underline">
                Home
              </Link>{" "}
              <span className="text-brass">⟶</span>{" "}
              <Link to="/bags" className="tap hover:underline">
                Bags
              </Link>{" "}
              <span className="text-brass">⟶</span>{" "}
              <span aria-current="page" className="text-chalk">
                {c.name}
              </span>
            </nav>
            <p className="kicker mb-4 font-mono text-brass">HBX ⟶ {c.code}</p>
            <h1 className="text-[clamp(2.75rem,11vw,6rem)]">{c.name}</h1>
            <p className="mt-5 max-w-xl text-lg text-chalk/80">{c.story}</p>
            {c.slug === "corporate-bags" && site.logoPrintingOffered && (
              <p className="chip mt-4 bg-brass text-ink">{t.category.logoPrinting}</p>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              <AskButton message={categoryMessage(c.name)} hint />
              <AddToList item={{ id: c.slug, name: c.name, category: c.slug }} tone="dark" />
              <ShareButton
                title={`${c.name} | Hinglaj Bags, Hubballi`}
                className="btn btn-sm btn-ghost"
              />
            </div>
          </div>
          <ViewTransition name={`tag-${c.slug}`}>
            <div className="tag-card mx-auto w-full max-w-[220px] rotate-2 px-4 pt-9 pb-4 md:max-w-[340px]">
              <span className="tag-hole" aria-hidden="true" />
              <div className="flex items-center justify-between font-mono text-[11px] font-semibold tracking-widest text-muted">
                <span>HBX</span>
                <span
                  aria-hidden="true"
                  className="mx-2 h-0 flex-1 border-t border-dashed border-ink/25"
                />
                <span>{c.code}</span>
              </div>
              <div className="relative mt-3 aspect-[5/4] overflow-hidden rounded-xl bg-chalk-2">
                <CategoryPhoto category={c} sizes="(min-width: 768px) 300px, 190px" eager />
              </div>
              <p className="mt-3 text-center font-display text-xl font-bold">
                {t.carousel.items(loaderData.items.length)}
              </p>
            </div>
          </ViewTransition>
        </div>
      </header>

      <section className="tex-canvas py-10" aria-labelledby="size-guide">
        <div className="wrap">
          <h2 id="size-guide" className="text-3xl">
            {c.sizeGuideTitle}
          </h2>
          <dl className="mt-5 grid gap-px overflow-hidden rounded-2xl bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2 lg:grid-cols-4">
            {c.sizeGuide.map((r) => (
              <div key={r.label} className="bg-chalk p-4">
                <dt className="font-display text-lg font-bold">{r.label}</dt>
                <dd className="text-muted">{r.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted">
            General guidance. Ask us and we'll help you pick.
          </p>
        </div>
      </section>

      <section className="py-10" aria-labelledby="catalogue">
        <div className="wrap">
          <h2 id="catalogue" className="mb-6 text-3xl">
            Catalogue
          </h2>
          <CatalogueGrid items={loaderData.items} />
        </div>
      </section>

      <Reels category={c.slug} />

      <section className="pb-14">
        <div className="wrap">
          <Link
            to={`/bags/${next.slug}`}
            className="group flex items-center justify-between gap-4 rounded-3xl bg-ink p-6 text-chalk"
          >
            <span>
              <span className="text-sm text-muted-dark">Next on the belt</span>
              <span className="block font-display text-3xl font-bold">{next.name}</span>
            </span>
            <span className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-chalk-2">
              <CategoryPhoto category={next} sizes="80px" note={false} />
            </span>
          </Link>
        </div>
      </section>
    </main>
  );
}
