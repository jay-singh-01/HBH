import { Link } from "react-router";
import { categories, categoryBySlug } from "@content/categories";
import { store } from "@content/store";
import { t } from "@content/strings";
import { priceListMessage } from "~/lib/messages";
import { stockPhoto } from "~/lib/images";
import { askLink } from "~/lib/links";
import { AskButton } from "~/components/AskButton";
import { CategoryPhoto } from "~/components/CategoryPhoto";
import { Picture } from "~/components/Picture";
import { ArrowIcon, PinIcon } from "~/components/Icons";

/** The five departments shown under the statement. */
const BURST = ["school-bags", "college-backpacks", "trolley-bags", "ladies-handbags", "wallets"];

const HERO_PHOTO = stockPhoto("duffel-1");

/**
 * S1. One photograph, full bleed, and the headline set large on the left.
 * It enters once on load (CSS, timed to the splash) and then holds still.
 */
export function Hero({ heroLine }: { heroLine?: string }) {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="hero-majestic relative isolate overflow-hidden bg-maroon-2 text-chalk"
    >
      <div className="hero-photo absolute inset-0 -z-10">
        {HERO_PHOTO && (
          <Picture
            img={HERO_PHOTO.img}
            alt={HERO_PHOTO.alt}
            art="duffel"
            sizes="100vw"
            eager
            className="h-full w-full [&_img]:object-[70%_50%]"
          />
        )}
      </div>
      {/* Shade under the words only: the bag itself stays in full colour. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(26_7_11/.92)_0%,rgb(26_7_11/.7)_38%,rgb(26_7_11/0)_68%),linear-gradient(0deg,rgb(26_7_11/.75)_0%,rgb(26_7_11/0)_40%)]"
      />

      <div className="wrap flex min-h-[100svh] flex-col justify-end pt-[max(7rem,calc(env(safe-area-inset-top)+6rem))] pb-12 md:pb-16">
        <p className="kicker hero-rise text-brass" style={{ ["--d" as string]: "0ms" }}>
          {store.address.street}, {store.address.city}
        </p>
        <h1 id="hero-title" className="mt-5 max-w-5xl">
          {t.hero.headline.map((line, i) => (
            <span
              key={line}
              className={
                i === 0
                  ? "hero-rise block text-[clamp(3.4rem,10.5vw,8.75rem)] leading-[.9]"
                  : i === 1
                    ? "hero-rise block pb-[.06em] text-[clamp(3.4rem,10.5vw,8.75rem)] leading-[.95] text-brass italic"
                    : "sr-only"
              }
              style={{ ["--d" as string]: `${120 + i * 130}ms` }}
            >
              {line}
            </span>
          ))}
        </h1>
        <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,32rem)_auto] md:items-end md:justify-between">
          <p className="hero-rise text-lg text-chalk/80" style={{ ["--d" as string]: "420ms" }}>
            {heroLine ? `${heroLine} ${t.hero.sub}` : t.hero.sub}
          </p>
          <div
            className="hero-rise flex flex-col gap-3 sm:flex-row"
            style={{ ["--d" as string]: "540ms" }}
          >
            <AskButton
              message={priceListMessage()}
              className="btn btn-primary text-[1.08rem]"
              labels={{
                whatsapp: t.actions.getPriceList,
                call: "Call for today's rates",
                directions: "Directions to the shop",
              }}
            />
            {/* Until a WhatsApp or phone number is set, the main button already
                gives directions, so the second one opens the catalogue instead. */}
            {askLink(priceListMessage()).kind === "directions" ? (
              <Link to="/bags" className="btn btn-ghost text-chalk">
                See all bags <ArrowIcon size={20} />
              </Link>
            ) : (
              <Link to="/visit" className="btn btn-ghost text-chalk">
                <PinIcon size={20} />
                {t.actions.visitShop}
              </Link>
            )}
          </div>
        </div>
        <p className="mt-10 flex items-center justify-between gap-4 border-t border-chalk/15 pt-4 text-sm text-chalk/60">
          <span lang="hi">{t.script.traderLineHi}</span>
          {HERO_PHOTO && <span>{t.item.repPhoto}</span>}
        </p>
      </div>
    </section>
  );
}

/** The five departments as photo cards in one even row. */
export function Unpacked({ counts }: { counts: Record<string, number> }) {
  return (
    <section aria-labelledby="unpacked-title" className="bg-chalk py-24 text-ink md:py-32">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker text-tag-dark">{t.hero.unpacked}</p>
            <h2 id="unpacked-title" className="mt-4 text-[clamp(2.6rem,7vw,5.25rem)]">
              Five departments
              <br />
              <em className="text-maroon">under one roof.</em>
            </h2>
          </div>
          <Link
            to="/bags"
            className="link-draw flex min-h-11 items-center gap-2 text-lg font-semibold"
          >
            All {categories.length} categories <ArrowIcon size={18} />
          </Link>
        </div>
        <ul className="dept-grid mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-5">
          {BURST.map((slug) => {
            const c = categoryBySlug(slug)!;
            return (
              <li key={slug}>
                <Link to={`/bags/${slug}`} className="card-lift group block">
                  <span className="photo-zoom relative block aspect-[3/4] overflow-hidden bg-chalk-2">
                    <CategoryPhoto
                      category={c}
                      sizes="(min-width: 1024px) 20vw, 45vw"
                      note={false}
                    />
                  </span>
                  <span className="mt-4 block font-display text-[1.5rem] leading-tight">
                    {c.name.split(" &")[0]}
                  </span>
                  <span className="mt-1 flex items-center gap-2 text-[.95rem] text-muted">
                    {counts[slug] ? t.carousel.items(counts[slug]) : c.short}
                    <ArrowIcon
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-10 text-sm text-muted">{t.item.repPhotos}</p>
      </div>
    </section>
  );
}
