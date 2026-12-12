import { Link } from "react-router";
import type { Route } from "./+types/home";
import { categories } from "@content/categories";
import { suppliers } from "@content/suppliers";
import { t } from "@content/strings";
import { categoryCounts, categoryCovers, popularItems } from "~/lib/catalogue.server";
import { meta as seo, storeJsonLd, fullAddress } from "~/lib/seo";
import { directionsUrl } from "~/lib/links";
import { JsonLd } from "~/components/JsonLd";
import { StoreCard, OpenBadge } from "~/components/StoreCard";
import { CategoryTile } from "~/components/CategoryTile";
import { ItemCard } from "~/components/ItemCard";
import { Picture } from "~/components/Picture";
import { ArrowIcon, DirectionsIcon } from "~/components/Icons";
import { Reels } from "~/scenes/Reels";

/** Runs at build time (prerender): the catalogue never ships to the browser. */
export function loader() {
  const hero = popularItems(6, [
    "trolley-bags",
    "college-backpacks",
    "ladies-handbags",
    "school-bags",
    "duffel-bags",
    "office-bags",
  ]).map((i) => ({ id: i.id, img: i.img!, alt: i.alt }));
  const heroIds = new Set(hero.map((h) => h.id));
  return {
    counts: categoryCounts(),
    covers: categoryCovers(),
    hero,
    popular: popularItems(16)
      .filter((i) => !heroIds.has(i.id))
      .slice(0, 8),
    total: Object.values(categoryCounts()).reduce((a, b) => a + b, 0),
  };
}

export const meta: Route.MetaFunction = () =>
  seo({
    title:
      "Hinglaj Bags | Bag wholesaler in Durgad Bail, Hubballi: school bags, trolleys, handbags",
    description:
      "Bag wholesale and retail in Durgad Bail, Hubballi (Hubli). School bags, college backpacks, trolley bags, handbags, wallets and more for shops, schools and families across North Karnataka. Rates on WhatsApp.",
    path: "/",
  });

const brandNames = suppliers.flatMap((s) => (s.house ? [] : s.brands));

export default function Home({ loaderData }: Route.ComponentProps) {
  const { counts, covers, hero, popular, total } = loaderData;
  return (
    <main id="main">
      <JsonLd data={storeJsonLd()} />

      {/* Hero: what the shop is, where it is, and real bags. */}
      <section className="border-b border-ink/[.07] bg-white">
        <div className="wrap grid items-center gap-8 py-8 md:grid-cols-[1.05fr_1fr] md:gap-12 md:py-14">
          <div>
            <p className="kicker text-tag-dark">{t.home.kicker}</p>
            <h1 className="mt-3 text-[clamp(2.1rem,8.5vw,3.6rem)]">{t.home.title}</h1>
            <p className="mt-4 max-w-xl text-[1.05rem] text-muted">{t.home.sub}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/bags" className="btn btn-dark">
                {t.home.browse}
                <ArrowIcon size={18} />
              </Link>
              <a href={directionsUrl} target="_blank" rel="noopener" className="btn btn-ghost">
                <DirectionsIcon size={20} />
                {t.actions.directions}
              </a>
            </div>
            <div className="mt-6 flex flex-col gap-2 text-sm text-muted sm:flex-row sm:items-center sm:gap-3">
              <OpenBadge tone="light" />
              <span>{fullAddress}</span>
            </div>
          </div>
          <ul className="grid grid-cols-3 gap-2 sm:gap-3" aria-label={t.home.heroPhotos}>
            {hero.map((h, i) => (
              <li key={h.id} className="overflow-hidden rounded-xl bg-white ring-1 ring-ink/[.08]">
                <Picture
                  img={h.img}
                  alt={h.alt}
                  art="backpack"
                  fit="contain"
                  aspect="1 / 1"
                  eager={i < 3}
                  className="p-2"
                  sizes="(min-width: 768px) 170px, 31vw"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Brands we stock, in plain type. */}
      <section aria-labelledby="brands-title" className="border-b border-ink/[.07] bg-chalk">
        <div className="wrap flex flex-col gap-3 py-5 md:flex-row md:items-center md:gap-8">
          <h2
            id="brands-title"
            className="shrink-0 font-sans text-xs font-semibold tracking-[.14em] text-muted uppercase"
          >
            {t.home.brandsTitle}
          </h2>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {brandNames.map((b) => (
              <li key={b} className="font-display text-lg font-bold tracking-tight text-ink/75">
                {b}
              </li>
            ))}
          </ul>
          <Link
            to="/brands"
            className="text-sm font-semibold whitespace-nowrap text-tag-dark underline-offset-4 hover:underline md:ml-auto"
          >
            {t.home.allBrands} →
          </Link>
        </div>
      </section>

      {/* Shop by category. */}
      <section aria-labelledby="cats-title" className="py-12 md:py-16">
        <div className="wrap">
          <SectionHead id="cats-title" title={t.home.catsTitle} sub={t.home.catsSub(total)} />
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((c) => (
              <li key={c.slug}>
                <CategoryTile category={c} count={counts[c.slug]} cover={covers[c.slug]} />
              </li>
            ))}
            <li>
              <Link
                to="/bags"
                className="flex h-full min-h-40 flex-col justify-between rounded-2xl bg-ink p-4 text-white"
              >
                <span className="font-display text-2xl font-bold">{t.home.allBags}</span>
                <span className="flex items-center gap-2 text-sm text-white/75">
                  {t.carousel.items(total)} <ArrowIcon size={16} />
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* Popular products. */}
      <section aria-labelledby="popular-title" className="bg-white py-12 md:py-16">
        <div className="wrap">
          <SectionHead
            id="popular-title"
            title={t.home.popularTitle}
            sub={t.home.popularSub}
            link={{ to: "/bags", label: t.home.allBags }}
          />
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {popular.map((i) => (
              <li key={i.id}>
                <ItemCard item={i} />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">{t.item.colourNote}</p>
        </div>
      </section>

      <Reels />

      {/* Wholesale, briefly. */}
      <section aria-labelledby="trade-title" className="py-12 md:py-16">
        <div className="wrap">
          <div className="grid gap-6 rounded-2xl bg-ink p-6 text-white md:grid-cols-[1.4fr_1fr] md:items-center md:p-10">
            <div>
              <h2 id="trade-title" className="text-[clamp(1.7rem,6vw,2.5rem)]">
                {t.home.tradeTitle}
              </h2>
              <p className="mt-3 max-w-xl text-white/75">{t.home.tradeSub}</p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <Link to="/bulk-order" className="btn bg-white text-ink">
                {t.home.tradeBulk}
              </Link>
              <Link to="/wholesale" className="btn btn-ghost text-white">
                {t.home.tradeInfo}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="visit-title" className="pb-14 md:pb-20">
        <div className="wrap">
          <SectionHead id="visit-title" title={t.visit.title} />
          <div className="mt-6">
            <StoreCard />
          </div>
        </div>
      </section>
    </main>
  );
}

function SectionHead({
  id,
  title,
  sub,
  link,
}: {
  id: string;
  title: string;
  sub?: string;
  link?: { to: string; label: string };
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 id={id} className="text-[clamp(1.6rem,5.5vw,2.4rem)]">
          {title}
        </h2>
        {sub && <p className="mt-2 text-muted">{sub}</p>}
      </div>
      {link && (
        <Link
          to={link.to}
          className="hidden shrink-0 text-sm font-semibold text-tag-dark underline-offset-4 hover:underline sm:block"
        >
          {link.label} →
        </Link>
      )}
    </div>
  );
}
