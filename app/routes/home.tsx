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
import { tintFor } from "~/lib/tints";

/** Runs at build time (prerender): the catalogue never ships to the browser. */
export function loader() {
  const hero = popularItems(3, ["trolley-bags", "college-backpacks", "ladies-handbags"]).map(
    (i) => ({ id: i.id, img: i.img!, alt: i.alt }),
  );
  const heroIds = new Set(hero.map((h) => h.id));
  const pool = popularItems(40).filter((i) => !heroIds.has(i.id));
  return {
    counts: categoryCounts(),
    covers: categoryCovers(),
    hero,
    popular: pool.slice(0, 8),
    wall: pool.slice(8, 22).map((i) => ({
      id: i.id,
      img: i.img!,
      alt: i.alt,
      name: i.name,
      brand: i.brand,
      category: i.category,
    })),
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
  const { counts, covers, hero, popular, wall, total } = loaderData;
  return (
    <main id="main">
      <JsonLd data={storeJsonLd()} />

      {/* Hero: what the shop is, where it is, and real bags. */}
      <section className="bg-white">
        <div className="wrap grid items-center gap-7 pt-7 pb-10 md:grid-cols-[1fr_1.05fr] md:gap-14 md:py-16">
          <div>
            <p className="kicker enter-chip text-tag-dark">{t.home.kicker}</p>
            <h1 className="enter mt-3 text-[clamp(2.6rem,11vw,4.6rem)] leading-[.98] tracking-[-0.035em]">
              {t.home.title}
            </h1>
            <p className="enter-fade mt-4 max-w-md text-[1.08rem] text-muted [--d:80ms]">
              {t.home.sub}
            </p>
            <div className="enter-fade mt-6 flex flex-wrap gap-3 [--d:130ms] [--y:6px]">
              <Link to="/bags" className="btn btn-dark press rounded-full px-6">
                {t.home.browse}
                <ArrowIcon size={18} />
              </Link>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener"
                className="btn btn-ghost press rounded-full px-6"
              >
                <DirectionsIcon size={20} />
                {t.actions.directions}
              </a>
            </div>
            <p className="mt-5 hidden text-sm text-muted md:block">{fullAddress}</p>
          </div>

          {/* Three real bags arranged on a warm panel; the photos' white drops out. */}
          <div
            className="relative isolate aspect-[1/1] overflow-hidden rounded-[2rem] md:aspect-[5/6]"
            style={{ background: "linear-gradient(160deg,#F1E7D8 0%,#E6D7C2 100%)" }}
            role="img"
            aria-label={t.home.heroPhotos}
          >
            <span
              aria-hidden="true"
              className="absolute -top-[18%] -right-[18%] size-[70%] rounded-full bg-white/35"
            />
            {hero[0] && (
              <Picture
                img={hero[0].img}
                alt=""
                art="trolley"
                fit="contain"
                eager
                className="enter-bag absolute bottom-[5%] left-[1%] h-[86%] w-[58%] mix-blend-multiply [--d:110ms]"
                sizes="(min-width: 768px) 300px, 52vw"
              />
            )}
            {hero[1] && (
              <Picture
                img={hero[1].img}
                alt=""
                art="backpack"
                fit="contain"
                eager
                className="enter-bag absolute top-[11%] right-[0%] h-[56%] w-[50%] mix-blend-multiply [--d:190ms]"
                sizes="(min-width: 768px) 260px, 46vw"
              />
            )}
            {hero[2] && (
              <Picture
                img={hero[2].img}
                alt=""
                art="handbag"
                fit="contain"
                eager
                className="enter-bag absolute right-[5%] bottom-[6%] h-[42%] w-[42%] mix-blend-multiply [--d:240ms]"
                sizes="(min-width: 768px) 220px, 38vw"
              />
            )}
            <div className="enter-chip absolute top-4 left-4 rounded-full bg-white shadow-sm [--d:320ms]">
              <OpenBadge tone="light" />
            </div>
            <span className="enter-chip absolute bottom-4 left-4 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-white [--d:320ms]">
              {t.home.heroTag(total, brandNames.length)}
            </span>
          </div>
        </div>
      </section>

      {/* Brands we stock, in plain type. */}
      <section aria-labelledby="brands-title" className="bg-ink py-6 text-white">
        <div className="wrap flex items-center justify-between gap-4">
          <h2
            id="brands-title"
            className="font-sans text-xs font-semibold tracking-[.16em] text-white/60 uppercase"
          >
            {t.home.brandsTitle}
          </h2>
          <Link
            to="/brands"
            className="text-sm font-semibold whitespace-nowrap text-white underline-offset-4 hover:underline"
          >
            {t.home.allBrands} →
          </Link>
        </div>
        <ul className="wrap mt-3 flex flex-wrap gap-x-6 gap-y-1 md:justify-center md:gap-x-10 md:gap-y-2">
          {brandNames.map((b) => (
            <li
              key={b}
              className="font-display text-[1.35rem] font-bold tracking-tight whitespace-nowrap text-white/90 md:text-3xl"
            >
              {b}
            </li>
          ))}
        </ul>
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
                className="flex aspect-[4/5] h-full flex-col justify-between rounded-3xl bg-tag-dark p-4 text-white sm:p-5"
              >
                <span className="font-display text-[1.7rem] leading-[1.05] font-bold sm:text-3xl">
                  {t.home.allBags}
                </span>
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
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

      {/* The one scroll moment: a wall of bags that glides sideways as it passes. */}
      <section aria-labelledby="wall-title" className="overflow-x-clip py-12 md:py-20">
        <div className="wrap">
          <SectionHead id="wall-title" title={t.home.wallTitle} sub={t.home.wallSub} />
        </div>
        <div className="wall mt-7">
          <ul className="wall-track flex w-max gap-3 px-5 sm:gap-4 md:px-10">
            {wall.map((w) => (
              <li key={w.id} className="w-[44vw] max-w-[15rem] sm:w-[15rem]">
                <Link to={`/bags/${w.category}`} className="lift group block">
                  <span
                    className="relative isolate block overflow-hidden rounded-2xl"
                    style={{ background: tintFor(w.category) }}
                  >
                    <Picture
                      img={w.img}
                      alt={w.alt}
                      art="backpack"
                      fit="contain"
                      aspect="4 / 5"
                      className="p-[12%] mix-blend-multiply transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.04]"
                      sizes="240px"
                    />
                  </span>
                  <span className="mt-2.5 block text-[11px] font-bold tracking-wider text-muted uppercase">
                    {w.brand}
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-[.95rem] font-semibold">
                    {w.name}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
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
