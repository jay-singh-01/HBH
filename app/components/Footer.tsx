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

/** Footer: address, open-now, links. */
export function Footer() {
  const socials = (Object.entries(site.social) as [keyof typeof socialIcons, string][]).filter(
    ([, v]) => v,
  );
  return (
    <footer className="relative bg-ink pb-28 text-chalk lg:pb-10">
      <div className="wrap pt-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="space-y-3">
            <p className="font-display text-2xl font-bold">{site.brandName}</p>
            <p className="text-muted-dark">{t.footer.tagline}</p>
            <address className="text-[.95rem] leading-relaxed not-italic">{fullAddress}</address>
            <OpenBadge />
            <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1 text-[.95rem]">
              <a
                className="underline underline-offset-4"
                href={directionsUrl}
                target="_blank"
                rel="noopener"
              >
                {t.actions.directions}
              </a>
              {telUrl && (
                <a className="underline underline-offset-4" href={telUrl}>
                  {store.phone}
                </a>
              )}
              <a
                className="underline underline-offset-4"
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
                  <Link to={n.to} className="inline-block py-1.5 hover:text-brass">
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
                  <Link to={`/bags/${c.slug}`} className="inline-block py-1.5 hover:text-brass">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-12 flex flex-wrap items-end justify-between gap-4 border-t border-chalk/15 pt-6 text-sm text-muted-dark">
          <p>
            © {site.brandName} · <span lang="kn">{t.script.hubballiKn}</span> · {t.footer.made} ·{" "}
            <Link to="/credits" className="underline underline-offset-4 hover:text-brass">
              Photo credits
            </Link>
          </p>
          <p lang="hi" className="text-base text-chalk/80">
            {t.script.traderLineHi}
          </p>
        </div>
      </div>
    </footer>
  );
}
