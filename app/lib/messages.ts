import type { OrderLine } from "./order-list";

/** WhatsApp message templates (brief section 10). */
const sign = (name?: string, town?: string) => {
  const who = [name?.trim(), town?.trim()].filter(Boolean).join(", ");
  return who ? ` — ${who}` : "";
};

export const priceListMessage = (name?: string, town?: string) =>
  `Namaste! Please send today's wholesale price list.${sign(name, town)}`;

export const itemMessage = (item: { name: string; brand?: string; id: string }, qty = 1) =>
  `Namaste! I'd like rates for ${item.name} (${item.brand ? `${item.brand}, ` : ""}ref ${item.id}), qty ${qty}.`;

export const categoryMessage = (name: string) =>
  `Namaste! Please send rates and photos for ${name}.`;

export interface OrderMeta {
  name?: string;
  shop?: string;
  town?: string;
  needBy?: string;
  fulfilment?: "delivery" | "pickup";
}

const formatDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

/** Itemised order list or bulk order. */
export function orderMessage(lines: OrderLine[], meta: OrderMeta = {}) {
  if (!lines.length) return "Namaste! Please send rates for this order:\n\n(add items above)";
  const total = lines.reduce((s, l) => s + l.qty, 0);
  const rows = lines.map((l, i) => {
    const ref = l.category && l.id !== l.category ? `, ref ${l.id}` : "";
    const brand = l.brand ? ` (${l.brand}${ref})` : ref ? ` (${ref.slice(2)})` : "";
    const note = l.note?.trim() ? `\n   Note: ${l.note.trim()}` : "";
    return `${i + 1}. ${l.name}${brand} × ${l.qty}${note}`;
  });
  const details = [
    meta.shop?.trim() && `Shop / organisation: ${meta.shop.trim()}`,
    meta.name?.trim() && `Name: ${meta.name.trim()}`,
    meta.town?.trim() && `Town: ${meta.town.trim()}`,
    meta.needBy && `Need by: ${formatDate(meta.needBy)}`,
    meta.fulfilment && `${meta.fulfilment === "delivery" ? "Delivery" : "Pickup at the shop"}`,
  ].filter(Boolean);
  return [
    "Namaste! Please send rates for this order:",
    "",
    ...rows,
    "",
    `Total: ${total} pcs`,
    ...(details.length ? ["", ...details] : []),
  ].join("\n");
}
