import { Link, NavLink } from "react-router";
import { site } from "@content/site";

export const NAV = [
  { to: "/bags", label: "Bags" },
  { to: "/brands", label: "Brands" },
  { to: "/wholesale", label: "Wholesale" },
  { to: "/visit", label: "Visit the shop" },
];

/** Shop name and four links. On phones the links sit in a row under the name. No menu button. */
export function Header() {
  return (
    <header className="border-b border-line bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-3 sm:py-4">
        <Link to="/" className="no-underline">
          <span className="block text-xl font-bold tracking-tight">{site.brandName}</span>
          <span className="block text-xs text-muted">
            Bag wholesale and retail, Durgad Bail, Hubballi
          </span>
        </Link>
        <nav aria-label="Main" className="-mx-1 flex w-full overflow-x-auto sm:mx-0 sm:w-auto">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `shrink-0 px-2 py-3 text-[.95rem] whitespace-nowrap no-underline sm:py-2 ${
                  isActive
                    ? "font-semibold text-red underline underline-offset-[6px]"
                    : "hover:underline"
                }`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
