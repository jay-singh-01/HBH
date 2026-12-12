/**
 * The shop. Hours, coordinates, services and the quieter/busiest times come
 * from the shop's Google listing.
 * Leave phone / whatsapp empty until the numbers are confirmed: buttons that need
 * them are hidden (WhatsApp buttons fall back to Call, then Directions).
 */
export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export const store = {
  name: "Hinglaj Bags",
  address: {
    street: "Belgaum Galli, Durgad Bail",
    locality: "New Hubli",
    city: "Hubballi",
    region: "Karnataka",
    postalCode: "580028",
    country: "IN",
  },
  /** TODO: phone in international format, e.g. "+919876543210". */
  phone: "",
  /** TODO: WhatsApp number in international format, e.g. "+919876543210". */
  whatsapp: "",
  geo: { lat: 15.3435794, lng: 75.1415888 },
  placeId: "ChIJYVGNv2jXuDsRQzqJ-4GF9d0",
  /** 24-hour "HH:MM" open and close times in IST. null = closed all day. */
  hours: {
    mon: { open: "09:00", close: "21:00" },
    tue: { open: "09:00", close: "21:00" },
    wed: null,
    thu: { open: "09:00", close: "21:00" },
    fri: { open: "09:00", close: "21:00" },
    sat: { open: "09:00", close: "21:00" },
    sun: { open: "09:00", close: "21:00" },
  } as Record<DayKey, { open: string; close: string } | null>,
  services: { inStore: true, delivery: true },
  quieterTimes: "Weekday mornings and Monday evenings",
  busiestTimes: "Thursday to Saturday afternoons",
  deliveryNote:
    "Delivery is available. Call or WhatsApp us to ask about your area and the charges.",
  /** TODO: a well-known nearby shop or junction that helps people find us. */
  landmark: "",
  /** TODO: confirm with the owner which towns customers actually come from. */
  areaServed: [
    "Hubballi",
    "Dharwad",
    "Gadag",
    "Haveri",
    "Belagavi",
    "Bagalkot",
    "Koppal",
    "Uttara Kannada (Karwar)",
    "Ballari",
  ],
  greeting: "ಸ್ವಾಗತ",
} as const;

export type Store = typeof store;
