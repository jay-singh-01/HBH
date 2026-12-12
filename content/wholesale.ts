/**
 * How buying wholesale works, and the trade terms.
 * A term with an empty `body` is a TODO: it is hidden on the live site and
 * shown as a visible TODO in development. Fill in only what the shop confirms.
 */
export const steps = [
  {
    title: "Look through the bags",
    body: "See the items on this site, or come to the shop in Durgad Bail, New Hubli. Each item on the site has a code, such as SCH-002.",
  },
  {
    title: "Send your list",
    body: "Send the item codes and quantities on WhatsApp or by phone. Add your shop name and town. You can also bring the list to the shop.",
  },
  {
    title: "Get today's rates",
    body: "We tell you today's rates and which items are available.",
  },
  {
    title: "Collect or arrange delivery",
    body: "Once you confirm, collect the order from the shop or ask us about delivery.",
  },
];

export const tradeTerms: { id: string; title: string; body: string }[] = [
  { id: "moq", title: "Minimum order quantities and mixed cartons", body: "" },
  { id: "payment", title: "Payment modes", body: "" },
  { id: "gst", title: "GST invoice", body: "" },
  { id: "transport", title: "Delivery or transport to other towns", body: "" },
  { id: "returns", title: "Returns of damaged stock", body: "" },
];
