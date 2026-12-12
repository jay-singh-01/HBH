import { Link } from "react-router";
import type { ReactNode } from "react";

/** Breadcrumb, page heading and an optional intro line. */
export function PageTitle({
  crumbs = [],
  title,
  children,
}: {
  crumbs?: { to: string; label: string }[];
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="pt-6 pb-6 sm:pt-8">
      {crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link to="/" className="hover:underline">
            Home
          </Link>
          {crumbs.map((c) => (
            <span key={c.to}>
              {" / "}
              <Link to={c.to} className="hover:underline">
                {c.label}
              </Link>
            </span>
          ))}
        </nav>
      )}
      <h1 className="mt-2 text-[1.75rem] sm:text-4xl">{title}</h1>
      {children && <div className="mt-3 max-w-2xl text-muted">{children}</div>}
    </div>
  );
}
