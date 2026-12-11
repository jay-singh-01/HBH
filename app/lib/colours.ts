/**
 * Swatches for the colour names used in the catalogue. Exact names first,
 * then the last colour word in the name ("Petrol Blue" → blue), and two-colour
 * names ("Black & Red", "Pink and White") as a half-and-half swatch.
 * Unknown names get a neutral swatch.
 */
const MAP: Record<string, string> = {
  black: "#111",
  "jet black": "#0b0b0b",
  charcoal: "#3a3d42",
  anthracite: "#3f4247",
  navy: "#1f2f52",
  "navy blue": "#1f2f52",
  blue: "#2d5fb3",
  "sky blue": "#79b8e8",
  "light blue": "#9cc6ea",
  "petrol blue": "#1d5b6e",
  "ocean blue": "#1f6fa8",
  "moroccan blue": "#2a4f9a",
  "smoked blue": "#5d7389",
  "pearl blue": "#a9c4dc",
  "wisteria blue": "#8a9bd0",
  "lavender blue": "#9aa6dc",
  "turbulence blue": "#3a5f86",
  teal: "#1f8a8a",
  aqua: "#3fb8c4",
  mint: "#a8dcc4",
  red: "#c62a2a",
  "biking red": "#b8242a",
  maroon: "#6e1b26",
  wine: "#5a1630",
  burgundy: "#6b1b2f",
  burgandy: "#6b1b2f",
  pink: "#ec7aa8",
  "light pink": "#f4bccf",
  "powder pink": "#f1c6cf",
  blush: "#eab9b0",
  fuchsia: "#c8287d",
  peach: "#f4b48f",
  purple: "#7048a8",
  lavender: "#b8a6dc",
  yellow: "#f2c230",
  "superjock yellow": "#f4d000",
  orange: "#ff7a2f",
  green: "#3d8a4a",
  "dark green": "#22512c",
  "khaki green": "#7d7a4f",
  "sage green": "#9aae8f",
  "forest biome": "#2f5a3a",
  lime: "#a7cc2f",
  olive: "#5b6b3a",
  grey: "#8a8f98",
  gray: "#8a8f98",
  silver: "#c4c7cc",
  gold: "#d4a537",
  champagne: "#e5cfa5",
  beige: "#dccaa8",
  vanilla: "#f1e4c3",
  natural: "#e8dcc4",
  taupe: "#8b7b6b",
  tan: "#c68a4e",
  mocha: "#7a5a45",
  brown: "#6b4224",
  choco: "#4a2c1d",
  "dark choco": "#3a2216",
  white: "#f6f6f2",
  "off white": "#efeadf",
};

const WORDS = Object.keys(MAP).filter((k) => !k.includes(" "));
const NEUTRAL = "#b9b2a5";

function single(name: string): string | undefined {
  const n = name.trim().toLowerCase();
  if (MAP[n]) return MAP[n];
  // The colour word usually comes last ("Ocean Blue", "Khaki Green").
  const words = n.split(/\s+/).reverse();
  for (const w of words) if (WORDS.includes(w)) return MAP[w];
  return undefined;
}

export function swatch(name: string): string {
  const one = single(name);
  if (one) return one;
  const parts = name.split(/\s*(?:&|\/|\band\b)\s*|\s+(?=\S+$)/i).filter(Boolean);
  if (parts.length >= 2) {
    const a = single(parts[0]!);
    const b = single(parts[parts.length - 1]!);
    if (a && b) return `linear-gradient(135deg, ${a} 50%, ${b} 50%)`;
  }
  return NEUTRAL;
}
