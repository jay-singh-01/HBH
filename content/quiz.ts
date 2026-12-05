/**
 * "Find your bag" quiz. Runs entirely in the browser.
 * Budget bands guide suggestions only; we never publish prices.
 */
export interface QuizOption {
  id: string;
  label: string;
  hint?: string;
}

export const useOptions: QuizOption[] = [
  { id: "school", label: "School" },
  { id: "college", label: "College" },
  { id: "office", label: "Office" },
  { id: "travel", label: "Travel" },
  { id: "gym", label: "Gym & sport" },
  { id: "everyday", label: "Everyday" },
];

export const sizeOptions: QuizOption[] = [
  { id: "small", label: "Small", hint: "Essentials only" },
  { id: "medium", label: "Medium", hint: "A day's load" },
  { id: "large", label: "Large", hint: "Everything, and more" },
];

export const budgetBands: QuizOption[] = [
  { id: "under-500", label: "Under ₹500" },
  { id: "500-1500", label: "₹500 – 1,500" },
  { id: "1500-4000", label: "₹1,500 – 4,000" },
  { id: "4000-plus", label: "₹4,000 and above" },
];

/** Which categories fit each use, best first, by size. */
export const useToCategories: Record<string, Record<string, string[]>> = {
  school: {
    small: ["kids-bags", "school-bags"],
    medium: ["school-bags"],
    large: ["school-bags", "college-backpacks"],
  },
  college: {
    small: ["ladies-handbags", "college-backpacks"],
    medium: ["college-backpacks"],
    large: ["college-backpacks", "duffel-bags"],
  },
  office: {
    small: ["wallets", "office-bags"],
    medium: ["office-bags"],
    large: ["office-bags", "trolley-bags"],
  },
  travel: {
    small: ["travel-accessories", "ladies-handbags"],
    medium: ["duffel-bags", "trolley-bags"],
    large: ["trolley-bags", "duffel-bags"],
  },
  gym: {
    small: ["sports-bags"],
    medium: ["sports-bags"],
    large: ["sports-bags", "duffel-bags"],
  },
  everyday: {
    small: ["wallets", "ladies-handbags"],
    medium: ["ladies-handbags", "college-backpacks"],
    large: ["college-backpacks", "duffel-bags"],
  },
};

/**
 * Lower budgets lean towards our house label, higher budgets towards brands.
 * A positive number prefers branded stock, negative prefers Hinglaj Select.
 */
export const budgetBrandBias: Record<string, number> = {
  "under-500": -2,
  "500-1500": -1,
  "1500-4000": 1,
  "4000-plus": 2,
};
