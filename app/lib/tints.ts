/**
 * Soft panel colours behind product photos. Brand photos are shot on white,
 * so with `mix-blend-multiply` the white drops out and the bag sits on the tint.
 */
const byCategory: Record<string, string> = {
  "school-bags": "#F1E6D6",
  "college-backpacks": "#E3EAE4",
  "office-bags": "#E6E8EF",
  "trolley-bags": "#E2E9EE",
  "duffel-bags": "#EFE4DA",
  "ladies-handbags": "#F3E3DE",
  wallets: "#ECE7DF",
  "kids-bags": "#F3EAD3",
  "sports-bags": "#E2EADF",
  "travel-accessories": "#EAE6EF",
  "corporate-bags": "#E9E5DC",
};

export const tintFor = (category: string) => byCategory[category] ?? "#EEEAE3";
