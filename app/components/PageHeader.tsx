import type { ReactNode } from "react";
import { Link } from "react-router";

interface Crumb {
  name: string;
  path: string;
}

/** Inner-page header: breadcrumbs, kicker, a huge headline, optional script supergraphic. */
export function PageHeader({
  kicker,
  title,
  sub,
  crumbs = [],
  script,
  scriptLang = "kn",
  children,
  tone = "ink",
}: {
  kicker?: string;
  title: ReactNode;
  sub?: ReactNode;
  crumbs?: Crumb[];
  script?: string;
  scriptLang?: "kn" | "hi";
  children?: ReactNode;
  tone?: "ink" | "leather";
}) {
  return (
    <header
      className={`${tone === "ink" ? "tex-ink" : "tex-leather"} relative overflow-hidden pt-28 pb-12 text-chalk md:pt-36 md:pb-16`}
    >
      {script && (
        <p
          aria-hidden="true"
          lang={scriptLang}
          className="pointer-events-none absolute -top-4 -right-4 text-[9rem] leading-none font-bold text-chalk/[.06] select-none md:text-[14rem]"
        >
          {script}
        </p>
      )}
      <div className="wrap relative">
        {crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-dark">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link to="/" className="tap underline-offset-4 hover:underline">
                  Home
                </Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.path} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-brass">
                    ⟶
                  </span>
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page" className="text-chalk">
                      {c.name}
                    </span>
                  ) : (
                    <Link to={c.path} className="tap underline-offset-4 hover:underline">
                      {c.name}
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        {kicker && <p className="kicker mb-4 text-brass">{kicker}</p>}
        <h1 className="max-w-4xl text-[clamp(2.75rem,11vw,6.5rem)]">{title}</h1>
        {sub && <div className="mt-5 max-w-2xl text-lg text-chalk/80">{sub}</div>}
        {children}
      </div>
    </header>
  );
}
