/**
 * How buying wholesale works, and the trade terms.
 * A term with an empty `body` is a TODO: it is hidden on the live site and
 * shown as a visible TODO in development. Fill in only what the shop confirms.
 */
export const steps = [
  {
    title: "Visit or browse",
    body: "Come to the shop in Durgad Bail, or browse the categories here and build an order list.",
  },
  {
    title: "WhatsApp the list",
    body: "Send your items and quantities in one message. Add your shop name, town and need-by date.",
  },
  {
    title: "Get today's rates",
    body: "We reply with today's wholesale rates and what's in the shop or available to order.",
  },
  {
    title: "Pay and collect, or get it delivered",
    body: "Confirm the order, then pick it up at the counter or have it delivered.",
  },
];

export const tradeTerms: { id: string; title: string; body: string }[] = [
  { id: "moq", title: "Minimum order quantities and mixed cartons", body: "" },
  { id: "payment", title: "Payment modes", body: "" },
  { id: "gst", title: "GST invoice", body: "" },
  { id: "transport", title: "Delivery or transport to other towns", body: "" },
  { id: "returns", title: "Returns of damaged stock", body: "" },
];
