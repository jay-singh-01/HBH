import type { ReactNode } from "react";
import { Link } from "react-router";

interface Crumb {
  name: string;
  path: string;
}

/** Inner-page header: breadcrumbs, a clear title, one line of context. */
export function PageHeader({
  kicker,
  title,
  sub,
  crumbs = [],
  children,
}: {
  kicker?: string;
  title: ReactNode;
  sub?: ReactNode;
  crumbs?: Crumb[];
  /** Kept for older callers; no longer drawn. */
  script?: string;
  scriptLang?: "kn" | "hi";
  tone?: "ink" | "leather";
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-ink/[.07] bg-white pt-6 pb-8 md:pt-10 md:pb-10">
      <div className="wrap">
        {crumbs.length > 0 && <Breadcrumbs crumbs={crumbs} />}
        {kicker && <p className="kicker mb-2 text-tag-dark">{kicker}</p>}
        <h1 className="max-w-4xl text-[clamp(2rem,7vw,3.25rem)]">{title}</h1>
        {sub && <div className="mt-3 max-w-2xl text-[1.05rem] text-muted">{sub}</div>}
        {children}
      </div>
    </header>
  );
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link to="/" className="underline-offset-4 hover:underline">
            Home
          </Link>
        </li>
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex items-center gap-1.5">
            <span aria-hidden="true">/</span>
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className="text-ink">
                {c.name}
              </span>
            ) : (
              <Link to={c.path} className="underline-offset-4 hover:underline">
                {c.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
