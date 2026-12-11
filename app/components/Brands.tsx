import { Link } from "react-router";
import type { Supplier } from "@content/suppliers";
import { site } from "@content/site";
import { t } from "@content/strings";
import type { ImageInfo } from "~/lib/images";
import { Picture } from "./Picture";

/** Brand names set in type (no copied logos until real logo files are added). */
function Wordmark({ s }: { s: Supplier }) {
  if (s.logo) return <img src={s.logo} alt={s.name} className="h-8 w-auto" loading="lazy" />;
  return (
    <span className={`font-display text-2xl font-bold tracking-tight whitespace-nowrap`}>
      {s.name}
    </span>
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
      className="group flex h-full flex-col rounded-2xl bg-white p-5 text-ink ring-1 ring-ink/[.08] transition-shadow hover:shadow-[0_12px_30px_-18px_rgb(16_17_20/.35)]"
    >
      <div className="flex items-start justify-between gap-3">
        <Wordmark s={s} />
        {authorised && <span className="chip bg-brass text-ink">{t.brands.authorised}</span>}
        {s.house && <span className="chip bg-ink/[.06]">{t.brands.house}</span>}
      </div>
      <p className="mt-1 text-sm text-muted">{s.company}</p>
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
      <p className="mt-4 text-[.95rem] leading-snug text-ink/80">{s.knownFor}</p>
      <p className="mt-auto flex items-center justify-between pt-6 text-sm font-semibold">
        <span>{count > 0 ? t.carousel.items(count) : t.brands.catalogue}</span>
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
          →
        </span>
      </p>
    </Link>
  );
}
