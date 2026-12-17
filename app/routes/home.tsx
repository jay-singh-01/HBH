import type { Route } from "./+types/home";
import { suppliers } from "@content/suppliers";
import { store } from "@content/store";
import { t } from "@content/strings";
import { allItems, brandShowcase, categoryCounts, itemsLite } from "~/lib/catalogue.server";
import { meta as seo, storeJsonLd } from "~/lib/seo";
import { seasonFor } from "~/lib/season";
import { JsonLd } from "~/components/JsonLd";
import { BrandCard, BrandMarquee } from "~/components/Brands";
import { StoreCard } from "~/components/StoreCard";
import { Hero, Unpacked } from "~/scenes/Hero";
import { Manifesto } from "~/scenes/Manifesto";
import { Carousel } from "~/scenes/Carousel";
import { StitchByStitch } from "~/scenes/StitchByStitch";
import { Reels } from "~/scenes/Reels";
import { BulkSection } from "~/scenes/BulkSection";
import { QuizSection } from "~/scenes/QuizSection";
import { SeasonEdit } from "~/scenes/SeasonEdit";

/** Runs at build time (prerender): the catalogue never ships to the browser. */
export function loader() {
  const supplierCounts: Record<string, number> = {};
  for (const i of allItems()) supplierCounts[i.supplier] = (supplierCounts[i.supplier] ?? 0) + 1;
  const season = seasonFor();
  return {
    counts: categoryCounts(),
    supplierCounts,
    brandPhotos: Object.fromEntries(suppliers.map((s) => [s.id, brandShowcase(s.id)])),
    items: itemsLite(),
    season: season.id,
    heroLine: season.heroLine,
    // Two real catalogue photos per brand, interleaved, for the hero constellation.
    heroShots: [0, 1].flatMap((n) =>
      suppliers.map((s) => brandShowcase(s.id, 2)[n]).filter((x) => x !== undefined),
    ),
  };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title: "Hinglaj Bags | Bag wholesale and retail in Durgad Bail, Hubballi",
    description:
      "Bag wholesale and retail in Durgad Bail, Hubballi (Hubli). School bags, college backpacks, trolley bags, handbags, wallets and more for shops, schools and families across North Karnataka. Rates on WhatsApp.",
    path: "/",
  });

export default function Home({ loaderData }: Route.ComponentProps) {
  const { counts, supplierCounts, brandPhotos, items, season, heroLine, heroShots } = loaderData;
  return (
    <main id="main" className="home relative">
      <JsonLd data={storeJsonLd()} />
      {/* One continuous stitch line ties the scenes together. */}
      <div
        aria-hidden="true"
        className="home-stitch pointer-events-none absolute top-0 bottom-0 left-[10px] z-20 w-0 border-l border-dashed border-brass/25 md:left-[18px]"
      />
      <Hero heroLine={heroLine} shots={heroShots} />
      <Manifesto />
      <Unpacked counts={counts} />
      <Carousel counts={counts} />
      <div
        aria-hidden="true"
        className="h-px bg-gradient-to-r from-transparent via-brass/60 to-transparent"
      />
      <StitchByStitch />
      <section aria-labelledby="brands-title" className="cv-auto bg-chalk-2 pt-20">
        <div className="wrap">
          <p className="kicker text-tag-deep">{t.brands.kicker}</p>
          <h2 id="brands-title" className="mt-3 text-[clamp(2.4rem,9.5vw,5rem)]">
            {t.brands.title}
          </h2>
          <p className="mt-3 max-w-lg text-lg text-muted">{t.brands.sub}</p>
        </div>
        <div className="mt-10">
          <BrandMarquee />
        </div>
        <ul
          className="scroller-x gap-3 px-5 py-12 md:px-10 lg:grid lg:grid-cols-4 lg:px-[max(2.5rem,calc((100vw-72rem)/2+2.5rem))]"
          aria-label="Brand catalogues"
        >
          {suppliers.map((s) => (
            <li key={s.id} className="w-[17rem] lg:w-auto">
              <BrandCard
                supplier={s}
                count={supplierCounts[s.id] ?? 0}
                photos={brandPhotos[s.id]}
              />
            </li>
          ))}
        </ul>
      </section>
      <Reels />
      <BulkSection items={items} />
      <QuizSection items={items} />
      <SeasonEdit buildSeason={season} />
      <section aria-labelledby="visit-title" className="tex-canvas cv-auto py-20">
        <div className="wrap">
          <p className="kicker text-tag-dark">
            {t.visit.kicker} · <span lang="kn">{store.greeting}</span>
          </p>
          <h2 id="visit-title" className="mt-3 mb-10 text-[clamp(2.4rem,9.5vw,5rem)]">
            {t.visit.title}
          </h2>
          <StoreCard />
        </div>
      </section>
    </main>
  );
}
