import { Link } from "react-router";
import { site } from "@content/site";
import { store } from "@content/store";
import { fullAddress, closedNote } from "~/lib/seo";
import { directionsUrl, telUrl } from "~/lib/links";
import { NAV } from "./Header";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-soft text-sm">
      <div className="wrap grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <p className="font-bold">{site.brandName}</p>
          <p className="mt-1 text-muted">{fullAddress}</p>
          <p className="mt-1 text-muted">9 AM to 9 PM. {closedNote}.</p>
          {store.phone && (
            <p className="mt-1">
              <a href={telUrl!} className="link">
                {store.phone}
              </a>
            </p>
          )}
          <p className="mt-2">
            <a href={directionsUrl} target="_blank" rel="noopener" className="link">
              Directions on Google Maps
            </a>
          </p>
        </div>
        <ul className="space-y-1.5">
          <li>
            <Link to="/" className="hover:underline">
              Home
            </Link>
          </li>
          {NAV.map((n) => (
            <li key={n.to}>
              <Link to={n.to} className="hover:underline">
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-muted">
          Product photos and brand names belong to their brands and are shown to help you pick what
          to ask for. Stock at the shop changes, so please check before you travel for one item.
        </p>
      </div>
    </footer>
  );
}
