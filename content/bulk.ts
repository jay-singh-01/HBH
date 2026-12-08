/**
 * Preset starting mixes for the bulk-order builder. Quantities are only a
 * starting point: the buyer edits every line before sending. They are not
 * minimum order quantities.
 */
export interface PresetLine {
  /** A category slug or a catalogue item id. */
  ref: string;
  qty: number;
  note?: string;
}

export interface BulkPreset {
  id: string;
  name: string;
  blurb: string;
  lines: PresetLine[];
}

export const bulkPresets: BulkPreset[] = [
  {
    id: "retailer-starter",
    name: "Retailer starter mix",
    blurb: "A mixed first order for a new bag counter",
    lines: [
      { ref: "school-bags", qty: 20 },
      { ref: "college-backpacks", qty: 15 },
      { ref: "ladies-handbags", qty: 10 },
      { ref: "wallets", qty: 30 },
      { ref: "trolley-bags", qty: 5 },
    ],
  },
  {
    id: "school-order",
    name: "School order",
    blurb: "One design, many sizes, for a school or coaching centre",
    lines: [
      { ref: "school-bags", qty: 100, note: "School colour, sizes by class" },
      { ref: "kids-bags", qty: 30, note: "Tiffin bags" },
    ],
  },
  {
    id: "corporate-gifting",
    name: "Corporate gifting",
    blurb: "Employee and client gifts",
    lines: [
      { ref: "office-bags", qty: 50, note: "Laptop backpack" },
      { ref: "wallets", qty: 50, note: "Card holders" },
    ],
  },
  {
    id: "wedding-trolley",
    name: "Wedding trolley sets",
    blurb: "Matching trolley sets for the bride's side",
    lines: [
      { ref: "trolley-bags", qty: 4, note: "Sets of 3, matching colour" },
      { ref: "ladies-handbags", qty: 6, note: "Party clutches" },
    ],
  },
];
