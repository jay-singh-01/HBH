/**
 * Brands shown on the site. TODO: the owner must confirm which of these the
 * shop actually stocks; remove any it does not. Listing a brand here does not
 * mean the shop is an authorised dealer (see site.authorisedDealerFor).
 * `catalogueUrls` are used by `npm run import:catalogue`.
 * Logos are optional: add a file to content/catalogues/<id>/logo.svg (or .png)
 * and set `logo`. Without a logo the brand name is set in type.
 * Brand facts below are general and factual; keep them that way.
 */
export interface Supplier {
  id: string;
  name: string;
  brands: string[];
  company: string;
  knownFor: string;
  story: string;
  catalogueUrls: string[];
  logo?: string;
  /** True for the house label (unbranded and private-label stock). */
  house?: boolean;
  /**
   * The brand's own online store, read by `npm run catalogue:brands` for
   * product photos, names, colours, sizes and videos (never prices or stock).
   */
  feed?: BrandFeed;
}

export interface BrandFeed {
  kind: "shopify" | "magento";
  /** Store address without a trailing slash. */
  url: string;
  /** Only products whose vendor starts with one of these (shared stores). */
  vendors?: string[];
  /** Brand is the one the product title starts with (multi-brand stores). */
  titlePrefix?: boolean;
  /** Vendor name for stores whose feed has none (Magento). */
  vendor?: string;
  /** Items per category, where it differs from the default. */
  per?: Record<string, number>;
}

export const suppliers: Supplier[] = [
  {
    id: "vip",
    name: "VIP",
    brands: ["VIP", "Aristocrat", "Carlton", "Caprese"],
    company: "VIP Industries",
    knownFor: "Luggage and backpacks; Caprese handbags",
    story:
      "VIP Industries makes VIP, Carlton and Aristocrat luggage and backpacks, and Caprese handbags.",
    catalogueUrls: ["https://vipindustries.co.in/our-brands"],
    feed: {
      kind: "shopify",
      url: "https://vipbags.com",
      vendors: ["VIP", "Aristocrat", "Caprese", "Carlton", "VIP Industries Limited"],
      titlePrefix: true,
      per: { "ladies-handbags": 8, "trolley-bags": 6, wallets: 4 },
    },
  },
  {
    id: "skybags",
    name: "Skybags",
    brands: ["Skybags"],
    company: "VIP Industries",
    knownFor: "Youth backpacks, school bags and trolleys",
    story:
      "Skybags is a VIP Industries brand known for backpacks, school bags and trolleys for students.",
    catalogueUrls: ["https://skybags.co.in"],
    feed: {
      kind: "shopify",
      url: "https://vipbags.com",
      vendors: ["Skybags"],
      per: { "college-backpacks": 8, "trolley-bags": 4, "ladies-handbags": 0 },
    },
  },
  {
    id: "safari",
    name: "Safari",
    brands: ["Safari", "Genie", "Magnum", "Genius"],
    company: "Safari Industries",
    knownFor: "Luggage; Genie and Genius school bags and backpacks",
    story:
      "Safari Industries makes Safari and Magnum luggage and backpacks, and Genie and Genius school bags.",
    catalogueUrls: ["https://www.safaribags.com"],
    feed: {
      kind: "shopify",
      url: "https://safaribags.com",
      per: { "trolley-bags": 6, "college-backpacks": 6, "ladies-handbags": 0 },
    },
  },
  {
    id: "american-tourister",
    name: "American Tourister",
    brands: ["American Tourister", "Kamiliant"],
    company: "Samsonite India",
    knownFor: "Luggage and backpacks; Kamiliant trolleys",
    story:
      "American Tourister and Kamiliant are Samsonite brands known for trolley bags and backpacks.",
    catalogueUrls: ["https://www.americantourister.in"],
    feed: {
      kind: "shopify",
      url: "https://americantourister.in",
      per: { "trolley-bags": 6, "college-backpacks": 6, "ladies-handbags": 0, "school-bags": 2 },
    },
  },
  {
    id: "wildcraft",
    name: "Wildcraft",
    brands: ["Wildcraft"],
    company: "Wildcraft India (Bengaluru)",
    knownFor: "Backpacks, rucksacks and travel gear",
    story: "Wildcraft is a Bengaluru company known for backpacks, rucksacks and outdoor gear.",
    catalogueUrls: ["https://wildcraft.com"],
    feed: {
      kind: "magento",
      url: "https://wildcraft.com",
      vendor: "Wildcraft",
      per: { "sports-bags": 6, "college-backpacks": 6, "ladies-handbags": 0 },
    },
  },
  {
    id: "lavie",
    name: "Lavie",
    brands: ["Lavie"],
    company: "Bagzone Lifestyles",
    knownFor: "Women's handbags, slings and wallets",
    story: "Lavie, from Bagzone Lifestyles, makes women's handbags, sling bags, totes and wallets.",
    catalogueUrls: ["https://www.lavieworld.com"],
    feed: {
      kind: "shopify",
      url: "https://lavieworld.com",
      vendors: ["Lavie"],
      per: { "ladies-handbags": 10, wallets: 4 },
    },
  },
  {
    id: "hinglaj-select",
    name: "Hinglaj Select",
    brands: ["Hinglaj Select"],
    company: "Hinglaj Bags",
    knownFor: "Unbranded and private-label bags",
    story:
      "Hinglaj Select is the name we use on this site for our unbranded and private-label bags, sold at the counter and in bulk.",
    catalogueUrls: [],
    house: true,
  },
];

export const supplierById = (id: string) => suppliers.find((s) => s.id === id);
