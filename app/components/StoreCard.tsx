import { store } from "@content/store";
import { t } from "@content/strings";
import { DAY_LABELS, formatTime, WEEK, istNow } from "~/lib/hours";
import { directionsUrl, mapsPlaceUrl, telUrl } from "~/lib/links";
import { fullAddress } from "~/lib/seo";
import { useOpenState } from "~/lib/useOpenState";
import { AskButton } from "./AskButton";
import { ClockIcon, DirectionsIcon, PhoneIcon, TruckIcon } from "./Icons";
import { Todo } from "./Todo";

export function OpenBadge({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const s = useOpenState();
  const base =
    "chip text-sm " + (tone === "dark" ? "bg-chalk/10 text-chalk" : "bg-ink/[.06] text-ink");
  if (!s) return <span className={base}>{t.visit.hoursSummary}</span>;
  if (s.open)
    return (
      <span className={base}>
        <span className="relative flex size-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-whatsapp opacity-60" />
          <span className="relative inline-flex size-2.5 rounded-full bg-whatsapp" />
        </span>
        {s.soon ? t.visit.closingSoon(s.closes) : t.visit.openNow(s.closes)}
      </span>
    );
  return (
    <span className={base}>
      <span className="size-2.5 rounded-full bg-tag" />
      {t.visit.closedNow(s.opens)}
    </span>
  );
}

export function HoursTable() {
  const s = useOpenState();
  const today = s ? istNow().day : null;
  return (
    <table className="w-full text-[.95rem]">
      <caption className="sr-only">{t.visit.hours}</caption>
      <tbody>
        {WEEK.map((d) => {
          const h = store.hours[d];
          return (
            <tr
              key={d}
              className={`border-b border-dashed border-current/15 ${today === d ? "font-bold" : ""}`}
            >
              <th scope="row" className="py-1.5 text-left font-medium">
                {DAY_LABELS[d]}
                {today === d && (
                  <span className="ml-2 text-xs tracking-wider text-brass uppercase">Today</span>
                )}
              </th>
              <td className="py-1.5 text-right tabular-nums">
                {h ? (
                  `${formatTime(h.open)} – ${formatTime(h.close)}`
                ) : (
                  <span className="font-semibold text-tag">{t.visit.closed}</span>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** "Find us in Durgad Bail": street art, address, hours, open-now, actions. */
/** `level`: heading level for the card's small headings (2 when the card sits right under the page h1). */
export function StoreCard({ level = 3 }: { level?: 2 | 3 }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <div className="overflow-hidden rounded-[28px] bg-ink-2 text-chalk shadow-[var(--shadow-lift)] ring-1 ring-chalk/10">
      <a
        href={mapsPlaceUrl}
        target="_blank"
        rel="noopener"
        className="group block bg-maroon px-5 pt-10 pb-8 sm:px-7 sm:pt-14"
        aria-label={t.visit.openInMaps}
      >
        {/* The address set large: the street is the picture. */}
        <span className="block font-display text-[clamp(2.4rem,7vw,5rem)] leading-[.95] text-chalk">
          {store.address.street.split(", ")[0]}
        </span>
        <span className="mt-1 block font-display text-[clamp(2.4rem,7vw,5rem)] leading-[.95] text-brass italic">
          {store.address.street.split(", ")[1] ?? store.address.locality}
        </span>
        <span className="link-draw mt-6 inline-flex items-center gap-2 text-sm text-chalk/75">
          {store.address.city}, {store.address.region} · {t.visit.openInMaps}
        </span>
      </a>
      <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-2">
        <div className="space-y-4">
          <OpenBadge />
          <div>
            <H className="text-sm font-semibold tracking-[.14em] text-muted-dark uppercase">
              {t.visit.address}
            </H>
            <address className="mt-1 text-lg leading-snug not-italic">{fullAddress}</address>
            {store.landmark ? (
              <p className="mt-1 text-muted-dark">{store.landmark}</p>
            ) : (
              <Todo>landmark tip in content/store.ts</Todo>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={directionsUrl} target="_blank" rel="noopener" className="btn btn-primary">
              <DirectionsIcon size={20} />
              {t.actions.directions}
            </a>
            {telUrl ? (
              <a href={telUrl} className="btn btn-ghost">
                <PhoneIcon size={20} />
                {t.actions.call}
              </a>
            ) : (
              <Todo>add store.phone</Todo>
            )}
            {store.whatsapp && <AskButton message="Namaste! I'd like to visit the shop." />}
          </div>
          <div className="grid gap-3 text-[.95rem]">
            {store.services.delivery && (
              <p className="flex gap-3">
                <TruckIcon className="mt-0.5 shrink-0 text-brass" size={22} />
                <span>
                  <strong className="block">{t.visit.delivery}</strong>
                  <span className="text-muted-dark">{store.deliveryNote}</span>
                </span>
              </p>
            )}
            <p className="flex gap-3">
              <ClockIcon className="mt-0.5 shrink-0 text-brass" size={22} />
              <span>
                <strong className="block">{t.visit.quieter}</strong>
                <span className="text-muted-dark">
                  {store.quieterTimes}. {t.visit.busiest}: {store.busiestTimes.toLowerCase()}.
                </span>
              </span>
            </p>
          </div>
        </div>
        <div>
          <H className="mb-2 text-sm font-semibold tracking-[.14em] text-muted-dark uppercase">
            {t.visit.hours}
          </H>
          <HoursTable />
          <a
            href={mapsPlaceUrl}
            target="_blank"
            rel="noopener"
            className="tap mt-4 inline-block text-sm text-brass underline underline-offset-4"
          >
            {t.actions.reviews}
          </a>
        </div>
      </div>
    </div>
  );
}
