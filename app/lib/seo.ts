import { site } from "@content/site";
import { store } from "@content/store";
import { closedDays, formatTime, WEEK } from "./hours";
import { mapsPlaceUrl } from "./links";

export const SITE_URL: string = import.meta.env.SITE_URL ?? "http://localhost:5173";
export const absolute = (p: string) => `${SITE_URL}${p.startsWith("/") ? p : `/${p}`}`;

export const fullAddress = `${store.address.street}, ${store.address.locality}, ${store.address.city}, ${store.address.region} ${store.address.postalCode}`;

interface MetaInput {
  title: string;
  description: string;
  path: string;
  /** Public path of a 1200×630 image. */
  image?: string;
  noindex?: boolean;
}

/** Per-route title, description, canonical, Open Graph and Twitter tags. */
export function meta({ title, description, path, image = "/og.jpg", noindex }: MetaInput) {
  const url = absolute(path);
  const img = absolute(image);
  return [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: site.brandName },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: img },
    ...(img.startsWith("https:") ? [{ property: "og:image:secure_url", content: img }] : []),
    { property: "og:image:type", content: img.endsWith(".png") ? "image/png" : "image/jpeg" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: title },
    { property: "og:locale", content: "en_IN" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: img },
    ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
  ];
}

const dayNames: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

/** WholesaleStore (a LocalBusiness subtype). No reviews or ratings, ever. */
export function storeJsonLd() {
  const open = WEEK.filter((d) => store.hours[d]);
  // Group days that share the same hours.
  const groups = new Map<string, string[]>();
  for (const d of open) {
    const h = store.hours[d]!;
    const key = `${h.open}-${h.close}`;
    groups.set(key, [...(groups.get(key) ?? []), `https://schema.org/${dayNames[d]}`]);
  }
  return {
    "@context": "https://schema.org",
    "@type": "WholesaleStore",
    "@id": absolute("/#store"),
    name: store.name,
    url: absolute("/"),
    image: [absolute("/og.jpg")],
    address: {
      "@type": "PostalAddress",
      streetAddress: store.address.street,
      addressLocality: store.address.city,
      addressRegion: store.address.region,
      postalCode: store.address.postalCode,
      addressCountry: store.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: store.geo.lat, longitude: store.geo.lng },
    ...(store.phone ? { telephone: store.phone } : {}),
    openingHoursSpecification: [...groups].map(([key, days]) => {
      const [opens, closes] = key.split("-");
      return { "@type": "OpeningHoursSpecification", dayOfWeek: days, opens, closes };
    }),
    hasMap: mapsPlaceUrl,
    areaServed: store.areaServed.map((name) => ({ "@type": "AdministrativeArea", name })),
    knowsLanguage: ["en", "kn", "hi"],
    ...(Object.values(site.social).some(Boolean)
      ? { sameAs: Object.values(site.social).filter(Boolean) }
      : {}),
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Home", path: "/" }, ...trail].map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absolute(c.path),
    })),
  };
}

export const closedNote = closedDays.length ? `Closed ${closedDays.join(", ")}` : "";

/** "9 AM to 9 PM, closed on Wednesday", from the hours in content/store.ts. */
export const hoursSummary = (() => {
  const open = WEEK.map((d) => store.hours[d]).filter(Boolean);
  const first = open[0];
  const same = first && open.every((h) => h!.open === first.open && h!.close === first.close);
  const span = same ? `${formatTime(first.open)} to ${formatTime(first.close)}` : "See the hours";
  return closedDays.length
    ? `${span}, closed on ${closedDays.join(" and ")}`
    : `${span}, every day`;
})();
