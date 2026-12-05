/**
 * Season themes switch by date (IST). The first matching season wins, so
 * order matters where months overlap. Outside every range the default applies.
 * Dates are inclusive, as [month, day] with January = 1.
 */
export interface Season {
  id: string;
  name: string;
  from: [number, number];
  to: [number, number];
  /** Accent colour for the season edit and highlights. Keep it AA on ink. */
  accent: string;
  heroLine: string;
  blurb: string;
  featuredCategory: string;
}

export const seasons: Season[] = [
  {
    id: "festive",
    name: "Festive gifting",
    from: [10, 1],
    to: [11, 15],
    accent: "#D4A537",
    heroLine: "Gifts that get used every day.",
    blurb: "Wallets, slings and travel sets for Dasara and Deepavali gifting.",
    featuredCategory: "wallets",
  },
  {
    id: "wedding",
    name: "Wedding season",
    from: [11, 16],
    to: [2, 28],
    accent: "#FF5B24",
    heroLine: "Trolley sets for the big day.",
    blurb: "Matching trolley sets, duffels and clutches for weddings and the journeys after.",
    featuredCategory: "trolley-bags",
  },
  {
    id: "summer-travel",
    name: "Summer travel",
    from: [4, 1],
    to: [5, 10],
    accent: "#3FA7A0",
    heroLine: "Holidays start with the right bag.",
    blurb: "Trolleys, duffels and travel accessories for summer trips home.",
    featuredCategory: "duffel-bags",
  },
  {
    id: "school-reopening",
    name: "School reopening",
    from: [5, 11],
    to: [6, 30],
    accent: "#FFB627",
    heroLine: "New class, new bag.",
    blurb: "School bags for every class, ready before the June reopening rush.",
    featuredCategory: "school-bags",
  },
  {
    id: "college",
    name: "Back to college",
    from: [7, 1],
    to: [8, 31],
    accent: "#6FA8FF",
    heroLine: "Carry the whole semester.",
    blurb: "Laptop backpacks for college and coaching, in bulk or one at a time.",
    featuredCategory: "college-backpacks",
  },
];

export const defaultSeason: Season = {
  id: "default",
  name: "This month",
  from: [1, 1],
  to: [12, 31],
  accent: "#FF5B24",
  heroLine: "Every bag, under one roof.",
  blurb: "School, office, travel and everyday bags, all in one shop in Durgad Bail.",
  featuredCategory: "school-bags",
};
