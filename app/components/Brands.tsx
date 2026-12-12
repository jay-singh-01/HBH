import { Link } from "react-router";
import { suppliers, type Supplier } from "@content/suppliers";
import { site } from "@content/site";
import { t } from "@content/strings";
import type { ImageInfo } from "~/lib/images";
import { Picture } from "./Picture";

/** Brand names set in type (no copied logos until real logo files are added). */
function Wordmark({ s }: { s: Supplier }) {
  if (s.logo) return <img src={s.logo} alt={s.name} className="h-8 w-auto" loading="lazy" />;
  return (
    <span
      className={`font-display text-2xl font-bold tracking-tight whitespace-nowrap ${s.house ? "text-brass" : ""}`}
    >
      {s.name}
    </span>
  );
}

/** Infinite marquee on a "belt": linear, pauses on hover/focus, static on tier C. */
export function BrandMarquee({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const names = suppliers.flatMap((s) =>
    s.house ? [{ s, label: s.name }] : s.brands.map((b) => ({ s, label: b })),
  );
  const row = (hidden: boolean) =>
    names.map(({ s, label }, i) => (
      <li
        key={`${label}-${i}`}
        aria-hidden={hidden || undefined}
        className="flex items-center gap-8 pr-8"
      >
        <span
          className={`font-display text-[clamp(1.75rem,6vw,3rem)] font-bold tracking-tight whitespace-nowrap ${s.house ? "text-brass" : ""}`}
        >
          {label}
        </span>
        <span aria-hidden="true" className="size-3 rotate-45 border-2 border-current opacity-40" />
      </li>
    ));
  return (
    <div
      className={`marquee overflow-hidden py-5 ${tone === "dark" ? "bg-ink text-chalk" : "bg-chalk-2 text-ink"}`}
    >
      <ul className="marquee-track" aria-label="Brands we stock">
        {row(false)}
        {row(true)}
      </ul>
    </div>
  );
}

export function BrandCard({
  supplier: s,
  count,
  photos = [],
}: {
  supplier: Supplier;
  count: number;
  /** A few of the brand's own catalogue photos. */
  photos?: { img: ImageInfo; alt: string }[];
}) {
  const authorised = site.authorisedDealerFor.includes(s.id);
  return (
    <Link
      to={`/brands/${s.id}`}
      className={`stitched group flex h-full flex-col rounded-[22px] p-6 transition-transform active:scale-[.98] ${s.house ? "tex-leather text-chalk" : "bg-white text-ink ring-1 ring-ink/10"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <Wordmark s={s} />
        {authorised && <span className="chip bg-brass text-ink">{t.brands.authorised}</span>}
        {s.house && <span className="chip bg-chalk/15">{t.brands.house}</span>}
      </div>
      <p className={`mt-2 text-sm ${s.house ? "text-chalk/70" : "text-muted"}`}>{s.company}</p>
      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-3 gap-2" aria-label={`${s.name}: catalogue photos`}>
          {photos.map((p) => (
            <li key={p.img.base} className="overflow-hidden rounded-xl bg-white ring-1 ring-ink/5">
              <Picture
                img={p.img}
                alt={p.alt}
                art="backpack"
                aspect="1 / 1"
                fit="contain"
                sizes="(min-width: 1024px) 7rem, 5.5rem"
                className="p-1"
              />
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-[.98rem] leading-snug">{s.knownFor}</p>
      <p className="mt-auto flex items-center justify-between pt-6 text-sm font-semibold">
        <span>{count > 0 ? t.carousel.items(count) : t.brands.catalogue}</span>
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
          ⟶
        </span>
      </p>
    </Link>
  );
}
