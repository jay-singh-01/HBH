import { Link } from "react-router";
import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import { useSeason } from "~/lib/season";
import { CategoryPhoto } from "~/components/CategoryPhoto";
import { ArrowIcon } from "~/components/Icons";

/** S8: config-driven season edit. Accent, line and featured category switch by date (IST). */
export function SeasonEdit({ buildSeason }: { buildSeason: string }) {
  const season = useSeason(buildSeason);
  const c = categoryBySlug(season.featuredCategory);
  return (
    <section
      aria-labelledby="season-title"
      className="cv-auto relative overflow-hidden bg-ink py-20 text-chalk"
      style={{ ["--season" as string]: season.accent }}
      data-season={season.id}
    >
      <div
        aria-hidden="true"
        className="parallax pointer-events-none absolute -top-24 -right-24 size-[28rem] rounded-full opacity-25 blur-3xl"
        style={{ background: "var(--season)" }}
      />
      <div className="wrap relative grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="kicker" style={{ color: "var(--season)" }}>
            {t.season.kicker} · {season.name}
          </p>
          <h2 id="season-title" className="mt-3 text-[clamp(2.6rem,10vw,5.5rem)]">
            {season.heroLine}
          </h2>
          <p className="mt-4 max-w-md text-lg text-chalk/75">{season.blurb}</p>
          {c && (
            <Link
              to={`/bags/${c.slug}`}
              className="btn mt-8 text-ink"
              style={{ background: "var(--season)" }}
            >
              {c.name} <ArrowIcon size={20} />
            </Link>
          )}
        </div>
        {c && (
          <Link
            to={`/bags/${c.slug}`}
            className="reveal relative mx-auto block w-full max-w-sm"
            aria-label={c.name}
          >
            <div className="tag-card -rotate-3 px-6 pt-12 pb-6">
              <span className="tag-hole" aria-hidden="true" />
              <p className="flex justify-between font-mono text-xs tracking-widest text-muted">
                <span>HBX</span>
                <span>{season.name.toUpperCase()}</span>
              </p>
              <div
                className="relative mt-3 aspect-square overflow-hidden rounded-2xl"
                style={{
                  background: "color-mix(in oklab, var(--season) 22%, var(--color-chalk-2))",
                }}
              >
                <CategoryPhoto category={c} sizes="(min-width: 640px) 360px, 80vw" />
              </div>
              <p className="mt-4 font-display text-2xl font-bold">{c.name}</p>
              <p className="text-sm text-muted">{c.short}</p>
            </div>
          </Link>
        )}
      </div>
    </section>
  );
}
