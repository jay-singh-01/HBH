import { useRef } from "react";
import { Link } from "react-router";
import { categories } from "@content/categories";
import { t } from "@content/strings";
import { useScene } from "~/motion/useScene";
import { CategoryTag } from "~/components/CategoryTag";

/**
 * S2 "The baggage carousel". Base markup is a native swipeable row of luggage
 * tags (tier C and no-JS get exactly this). Tiers A/B put the same tags on a
 * curved belt: a pinned scene driven by MotionPath and scrubbed by scroll.
 */
export function Carousel({ counts }: { counts: Record<string, number> }) {
  const ref = useRef<HTMLElement>(null);
  useScene(ref, () => import("./carousel.motion"), { near: true });
  return (
    <section
      ref={ref}
      id="carousel"
      aria-labelledby="carousel-title"
      className="carousel tex-ink relative overflow-hidden text-chalk"
    >
      <div className="carousel-pin relative flex min-h-[100svh] flex-col pt-16 pb-10">
        <div className="wrap relative z-10">
          <p className="kicker text-brass">{t.carousel.kicker}</p>
          <h2 id="carousel-title" className="mt-3 max-w-xl text-[clamp(2.4rem,9.5vw,5rem)]">
            {t.carousel.title}
          </h2>
          <p className="carousel-hint mt-3 flex items-center gap-2 text-sm text-chalk/60">
            <span className="inline-block h-0 w-8 border-t-2 border-dashed border-current" />
            <span className="hint-swipe">{t.carousel.swipe}</span>
            <span className="hint-scroll hidden">{t.carousel.scroll}</span>
          </p>
        </div>
        <div className="carousel-stage relative mt-6 min-h-[24rem] flex-1">
          <svg
            className="belt pointer-events-none absolute inset-0 hidden h-full w-full"
            aria-hidden="true"
          >
            <path className="belt-island" fill="#16171b" />
            <path className="belt-rim" fill="none" stroke="#3a3d46" strokeLinecap="round" />
            <path className="belt-path" fill="none" stroke="#25272e" strokeLinecap="round" />
            <path className="belt-slats" fill="none" stroke="#3b3e48" strokeDasharray="3 19" />
            <path
              className="belt-edge"
              fill="none"
              stroke="#D4A537"
              strokeOpacity=".5"
              strokeWidth="1.5"
              strokeDasharray="6 6"
            />
            <text
              className="belt-label"
              textAnchor="middle"
              fill="rgba(244,241,234,.08)"
              fontFamily="var(--font-display)"
              fontWeight="800"
            >
              HBX
            </text>
          </svg>
          <ul
            className="carousel-list scroller-x h-full items-start gap-3 px-5 pt-2 pb-6"
            aria-label="Categories"
          >
            {categories.map((c, i) => (
              <li key={c.slug} className="belt-item w-[8.75rem]">
                <CategoryTag category={c} count={counts[c.slug]} className="h-full" eager={i < 3} />
              </li>
            ))}
            <li className="belt-item belt-all flex w-[8.75rem] items-stretch">
              <Link
                to="/bags"
                className="flex w-full flex-col justify-end rounded-[14px] border-2 border-dashed border-chalk/30 p-4 font-display text-xl font-bold"
              >
                {t.actions.viewAll} ⟶
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
