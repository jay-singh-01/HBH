import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { categories, categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import { priceListMessage } from "~/lib/messages";
import type { ImageInfo } from "~/lib/images";
import { useScene } from "~/motion/useScene";
import { getTier } from "~/motion/tier";
import { AskButton } from "~/components/AskButton";
import { CategoryPhoto } from "~/components/CategoryPhoto";
import { Picture } from "~/components/Picture";
import { ArrowIcon, PinIcon } from "~/components/Icons";

/** The five departments shown under the hero. */
const BURST = ["college-backpacks", "trolley-bags", "ladies-handbags", "wallets", "duffel-bags"];

export interface HeroShot {
  img: ImageInfo;
  alt: string;
}

/**
 * Where each floating photo sits around the headline (desktop), as
 * [left %, top %, width rem, depth, tilt deg]. Depth drives cursor parallax
 * and how far each card flies apart on scroll.
 */
const ORBIT: [number, number, number, number, number][] = [
  [4, 16, 11, 0.9, -8],
  [70, 8, 13, 0.6, 6],
  [82, 52, 10, 1.1, -5],
  [58, 66, 12, 0.75, 9],
  [10, 64, 9.5, 1.25, 7],
  [36, 4, 8, 1.4, -4],
  [30, 74, 8.5, 1.5, -10],
];

/**
 * S1 "The maison". Real content is in the HTML from the first byte; the
 * entrance is CSS (plays under the splash), the scroll choreography is
 * layered on by hero.motion.ts (tier A pins, tier B scrubs, tier C static).
 */
export function Hero({ heroLine, shots = [] }: { heroLine?: string; shots?: HeroShot[] }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, () => import("./hero.motion"));
  useParallax(ref);
  const photos = shots.slice(0, ORBIT.length);
  return (
    <section
      ref={ref}
      id="hero"
      aria-labelledby="hero-title"
      className="hero-maison relative isolate overflow-hidden bg-ink text-chalk"
    >
      <div aria-hidden="true" className="aurora -z-10">
        <span />
        <span />
        <span />
      </div>
      <div aria-hidden="true" className="hero-grid -z-10" />

      {/* Giant wordmark drifting behind everything. */}
      <p
        aria-hidden="true"
        className="hero-wordmark pointer-events-none absolute bottom-[-0.12em] left-0 -z-10 font-display text-[clamp(8rem,34vw,30rem)] leading-none whitespace-nowrap italic"
      >
        Hinglaj&nbsp;Hinglaj&nbsp;Hinglaj
      </p>

      {/* Floating photo constellation. */}
      <ul aria-hidden="true" className="hero-orbit pointer-events-none absolute inset-0 -z-[5]">
        {photos.map((p, i) => {
          const [x, y, w, depth, tilt] = ORBIT[i]!;
          return (
            <li
              key={p.img.base}
              className="orbit-card absolute"
              style={
                {
                  left: `${x}%`,
                  top: `${y}%`,
                  width: `${w}rem`,
                  "--depth": depth,
                  "--tilt": `${tilt}deg`,
                  "--i": i,
                } as React.CSSProperties
              }
            >
              <div className="orbit-float">
                <div className="orbit-inner overflow-hidden rounded-[1.4rem] bg-ink-3 ring-1 ring-brass/30">
                  <Picture
                    img={p.img}
                    alt=""
                    art="backpack"
                    aspect="4 / 5"
                    sizes="14rem"
                    eager={i < 3}
                  />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hero-pin wrap relative flex min-h-[100svh] flex-col items-center justify-center pt-[max(6rem,calc(env(safe-area-inset-top)+5rem))] pb-16 text-center">
        <p className="kicker hero-rise text-brass" style={{ ["--d" as string]: "0ms" }}>
          {t.hero.kicker}
        </p>
        <h1 id="hero-title" className="hero-title mt-6 w-full">
          {t.hero.headline.map((line, i) => (
            <span
              key={line}
              className={
                i === 0
                  ? "hero-line block text-[clamp(3.1rem,11vw,8.5rem)] leading-[.9]"
                  : i === 1
                    ? "hero-line text-gold block pb-[.08em] text-[clamp(2.6rem,10vw,7.75rem)] leading-[.95] italic"
                    : "hero-line mt-5 block font-sans text-[clamp(.95rem,2.6vw,1.2rem)] font-semibold tracking-[.32em] text-chalk/70 uppercase"
              }
              style={{ ["--d" as string]: `${120 + i * 140}ms` }}
            >
              {line}
            </span>
          ))}
        </h1>
        <p
          className="hero-rise mt-7 max-w-xl text-lg text-chalk/75"
          style={{ ["--d" as string]: "560ms" }}
        >
          {heroLine ? `${heroLine} ${t.hero.sub}` : t.hero.sub}
        </p>
        <div
          className="hero-rise mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
          style={{ ["--d" as string]: "700ms" }}
        >
          <HeroCtas />
        </div>
        <p
          lang="hi"
          className="hero-rise mt-4 text-[.95rem] text-chalk/55"
          style={{ ["--d" as string]: "820ms" }}
        >
          {t.script.traderLineHi}
        </p>
        <div aria-hidden="true" className="scroll-cue mt-12 hidden md:block">
          <span>{t.hero.scrollHint}</span>
          <i />
        </div>
      </div>
    </section>
  );
}

function HeroCtas() {
  return (
    <>
      <AskButton
        message={priceListMessage()}
        className="btn btn-primary magnetic text-[1.08rem]"
        labels={{
          whatsapp: t.actions.getPriceList,
          call: "Call for today's rates",
          directions: "Directions to the shop",
        }}
      />
      <Link to="/visit" className="btn btn-ghost magnetic text-chalk">
        <PinIcon size={20} />
        {t.actions.visitShop}
      </Link>
    </>
  );
}

/** Cursor parallax for the photo constellation (fine pointers, tiers A/B). */
function useParallax(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || getTier() === "c" || !matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;
    let raf = 0;
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0;
    const tick = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      el.style.setProperty("--mx", cx.toFixed(4));
      el.style.setProperty("--my", cy.toFixed(4));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      el.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/** The five departments, as tall editorial cards that tilt toward the cursor. */
export function Unpacked({ counts }: { counts: Record<string, number> }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, () => import("./unpacked.motion"), { near: true });
  return (
    <section
      ref={ref}
      aria-labelledby="unpacked-title"
      className="relative bg-ink pt-24 pb-24 text-chalk"
    >
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="kicker text-brass">{t.hero.unpacked}</p>
            <h2 id="unpacked-title" className="mt-4 text-[clamp(2.6rem,8vw,5.5rem)]">
              The <em className="text-gold">whole</em> market,
              <br />
              in one lane.
            </h2>
          </div>
          <Link to="/bags" className="btn btn-ghost magnetic text-chalk">
            All {categories.length} categories <ArrowIcon size={20} />
          </Link>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">
          {BURST.map((slug, i) => {
            const c = categoryBySlug(slug)!;
            return (
              <li key={slug} className={`burst-tile ${i % 2 ? "lg:translate-y-16" : ""}`}>
                <Link
                  to={`/bags/${slug}`}
                  className="tilt-card group relative block overflow-hidden rounded-[1.6rem] bg-ink-3 ring-1 ring-chalk/10"
                >
                  <span className="block aspect-[3/4] overflow-hidden">
                    <span className="block h-full transition-transform duration-[1200ms] ease-[var(--ease-snap)] group-hover:scale-[1.08]">
                      <CategoryPhoto
                        category={c}
                        sizes="(min-width: 1024px) 20vw, 45vw"
                        note={false}
                      />
                    </span>
                  </span>
                  <span className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 p-4">
                    <span className="block font-mono text-[11px] tracking-[.3em] text-brass">
                      {String(i + 1).padStart(2, "0")} · {c.code}
                    </span>
                    <span className="mt-1 block font-display text-[1.45rem] leading-tight italic">
                      {c.name.split(" &")[0]}
                    </span>
                    <span className="mt-1 flex items-center justify-between text-sm text-chalk/70">
                      {counts[slug] ? t.carousel.items(counts[slug]) : c.short}
                      <span className="grid size-8 place-items-center rounded-full bg-brass text-ink transition-transform duration-500 group-hover:rotate-[-45deg]">
                        <ArrowIcon size={16} />
                      </span>
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-24 text-xs text-chalk/50 lg:mt-28">{t.item.repPhotos}</p>
      </div>
    </section>
  );
}
