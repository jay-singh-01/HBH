import { store } from "@content/store";

/** Builds every outbound link from content/store.ts. Never hand-type these. */
const digits = (s: string) => s.replace(/\D/g, "");
const latLng = `${store.geo.lat}%2C${store.geo.lng}`;

export const mapsPlaceUrl = `https://www.google.com/maps/search/?api=1&query=${latLng}&query_place_id=${store.placeId}`;

export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${latLng}&destination_place_id=${store.placeId}`;

export const telUrl = store.phone ? `tel:+${digits(store.phone)}` : null;

export const whatsappUrl = (message: string) =>
  store.whatsapp
    ? `https://wa.me/${digits(store.whatsapp)}?text=${encodeURIComponent(message)}`
    : null;

export type AskKind = "whatsapp" | "call" | "directions";

/**
 * The "Ask on WhatsApp" fallback chain: WhatsApp, else Call, else Directions.
 */
export function askLink(message: string): { kind: AskKind; href: string } {
  const wa = whatsappUrl(message);
  if (wa) return { kind: "whatsapp", href: wa };
  if (telUrl) return { kind: "call", href: telUrl };
  return { kind: "directions", href: directionsUrl };
}

export const isExternal = (href: string) => /^https?:/.test(href);
