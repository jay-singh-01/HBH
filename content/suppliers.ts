/**
 * The brands we stock. `catalogueUrls` are used by `npm run import:catalogue`.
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
}

export const suppliers: Supplier[] = [
  {
    id: "vip",
    name: "VIP",
    brands: ["VIP", "Aristocrat", "Carlton", "Caprese"],
    company: "VIP Industries",
    knownFor: "Luggage and backpacks; Caprese handbags",
    story:
      "VIP Industries is one of India's best-known luggage makers. Its family of brands covers VIP and Carlton luggage, Aristocrat's value range and Caprese handbags for women.",
    catalogueUrls: ["https://vipindustries.co.in/our-brands"],
  },
  {
    id: "skybags",
    name: "Skybags",
    brands: ["Skybags"],
    company: "VIP Industries",
    knownFor: "Youth backpacks, school bags and trolleys",
    story:
      "Skybags is VIP Industries' youth brand, known for colourful backpacks, school bags and trolleys for students and young travellers.",
    catalogueUrls: ["https://skybags.co.in"],
  },
  {
    id: "safari",
    name: "Safari",
    brands: ["Safari", "Genie", "Magnum", "Genius"],
    company: "Safari Industries",
    knownFor: "Luggage; Genie and Genius school bags and backpacks",
    story:
      "Safari Industries makes luggage and backpacks under Safari and Magnum, with Genie and Genius covering school bags and backpacks.",
    catalogueUrls: ["https://www.safaribags.com"],
  },
  {
    id: "american-tourister",
    name: "American Tourister",
    brands: ["American Tourister", "Kamiliant"],
    company: "Samsonite India",
    knownFor: "Mass-premium luggage and backpacks; Kamiliant budget trolleys",
    story:
      "American Tourister, from Samsonite, is known for mass-premium luggage and backpacks. Kamiliant is its budget trolley range.",
    catalogueUrls: ["https://www.americantourister.in"],
  },
  {
    id: "wildcraft",
    name: "Wildcraft",
    brands: ["Wildcraft"],
    company: "Wildcraft India (Bengaluru)",
    knownFor: "Backpacks, rucksacks and travel gear",
    story:
      "Wildcraft is a Bengaluru brand known for backpacks, rucksacks and outdoor travel gear, from daily college packs to trekking rucksacks.",
    catalogueUrls: ["https://wildcraft.com"],
  },
  {
    id: "lavie",
    name: "Lavie",
    brands: ["Lavie"],
    company: "Bagzone Lifestyles",
    knownFor: "Women's handbags, slings and wallets",
    story:
      "Lavie, from Bagzone Lifestyles, makes women's handbags, sling bags, totes and wallets for everyday and occasion wear.",
    catalogueUrls: ["https://www.lavieworld.com"],
  },
  {
    id: "hinglaj-select",
    name: "Hinglaj Select",
    brands: ["Hinglaj Select"],
    company: "Hinglaj Bags",
    knownFor: "Unbranded and private-label bags in every category",
    story:
      "Hinglaj Select is our name for unbranded and private-label stock: everyday bags in every category, picked for value and sold in bulk to shops across North Karnataka.",
    catalogueUrls: [],
    house: true,
  },
];

export const supplierById = (id: string) => suppliers.find((s) => s.id === id);
