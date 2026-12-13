import { Link } from "react-router";
import { site } from "@content/site";
import { store } from "@content/store";
import { t } from "@content/strings";
import { categories } from "@content/categories";
import { NAV } from "~/lib/nav";
import { directionsUrl, mapsPlaceUrl, telUrl } from "~/lib/links";
import { fullAddress } from "~/lib/seo";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./Icons";
import { OpenBadge } from "./StoreCard";

const socialIcons = {
  instagram: InstagramIcon,
  facebook: FacebookIcon,
  youtube: YoutubeIcon,
} as const;

/** Footer: the page-long stitch ties off here. */
export function Footer() {
  const socials = (Object.entries(site.social) as [keyof typeof socialIcons, string][]).filter(
    ([, v]) => v,
  );
  return (
    <footer className="tex-ink relative overflow-hidden pb-28 text-chalk lg:pb-10">
      <div className="zipper-band" aria-hidden="true" />
      {/* The tie-off: the stitch line ends in a knot. */}
      <svg
        width="44"
        height="96"
        viewBox="0 0 44 96"
        aria-hidden="true"
        className="absolute top-[22px] left-[-12px] text-brass/80 md:left-[-4px]"
      >
        <path
          d="M22 0 V54"
          stroke="currentColor"
          strokeWidth="2"
          strokeDasharray="6 6"
          fill="none"
        />
        <path
          d="M22 54 C 6 58, 6 78, 22 76 C 38 74, 36 56, 22 62 C 12 66, 16 86, 30 92"
          stroke="currentColor"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />
        <circle cx="30" cy="92" r="3" fill="currentColor" />
      </svg>
      <div className="wrap pt-14">
        <div className="flex items-start gap-4 pl-4 md:pl-0">
          <p className="max-w-xl pt-6 font-display text-[clamp(2rem,7vw,3.75rem)] leading-[.95] font-bold tracking-tight">
            {t.footer.tieOff}
          </p>
        </div>

        <div className="mt-14 grid gap-10 border-t border-dashed border-chalk/20 pt-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="space-y-3">
            <p className="font-display text-2xl font-bold">{site.brandName}</p>
            <p className="text-muted-dark">{t.footer.tagline}</p>
            <address className="text-[.95rem] leading-relaxed not-italic">{fullAddress}</address>
            <OpenBadge />
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-[.95rem]">
              <a
                className="tap underline underline-offset-4"
                href={directionsUrl}
                target="_blank"
                rel="noopener"
              >
                {t.actions.directions}
              </a>
              {telUrl && (
                <a className="tap underline underline-offset-4" href={telUrl}>
                  {store.phone}
                </a>
              )}
              <a
                className="tap underline underline-offset-4"
                href={mapsPlaceUrl}
                target="_blank"
                rel="noopener"
              >
                {t.actions.reviews}
              </a>
            </div>
            {socials.length > 0 && (
              <ul className="flex gap-2 pt-2">
                {socials.map(([k, href]) => {
                  const Icon = socialIcons[k];
                  return (
                    <li key={k}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener"
                        aria-label={k}
                        className="grid size-11 place-items-center rounded-full bg-chalk/10"
                      >
                        <Icon />
                      </a>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <nav aria-label="Footer">
            <h2 className="mb-3 font-sans text-sm font-semibold tracking-[.14em] text-muted-dark uppercase">
              Explore
            </h2>
            <ul className="space-y-1">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="inline-flex min-h-11 items-center hover:text-brass">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Categories">
            <h2 className="mb-3 font-sans text-sm font-semibold tracking-[.14em] text-muted-dark uppercase">
              {t.nav.bags}
            </h2>
            <ul className="space-y-1">
              {categories.slice(0, 7).map((c) => (
                <li key={c.slug}>
                  <Link
                    to={`/bags/${c.slug}`}
                    className="inline-flex min-h-11 items-center hover:text-brass"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-wrap items-end justify-between gap-4 border-t border-dashed border-chalk/20 pt-6 text-sm text-muted-dark">
          <p>
            © {site.brandName} · <span lang="kn">{t.script.hubballiKn}</span> · {t.footer.made} ·{" "}
            <Link to="/credits" className="tap underline underline-offset-4 hover:text-brass">
              Photo credits
            </Link>
          </p>
          <p lang="hi" className="text-base text-chalk/80">
            {t.script.traderLineHi}
          </p>
        </div>
      </div>
      <p
        aria-hidden="true"
        lang="kn"
        className="pointer-events-none absolute -right-6 -bottom-10 text-[11rem] leading-none font-bold text-chalk/[.04] select-none"
      >
        {t.script.bagKn}
      </p>
    </footer>
  );
}
