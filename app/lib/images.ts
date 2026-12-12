import slotImages from "../generated/slot-images.json";
import stockImages from "../generated/stock-images.json";
import stockSources from "@content/photos/stock/sources.json";

/** Output of scripts/images.mjs for one processed image: WebP files at `${base}-${w}.webp`. */
export interface ImageInfo {
  base: string;
  width: number;
  height: number;
  widths: number[];
  /** Set when this is a representative stock photo (its name in content/photos/stock). */
  stock?: string;
}

const slots = slotImages as Record<string, ImageInfo>;
/** The shop's own photo for a slot in content/images.json (e.g. "shopfront"), once one is added. */
export const slotImage = (id: string): ImageInfo | undefined => slots[id];

const stock = stockImages as Record<string, ImageInfo>;
const sources = stockSources.photos as Record<string, { alt: string }>;

/** A representative stock photo with its alt text. */
export function stockPhoto(name?: string) {
  if (!name || !stock[name]) return undefined;
  return { img: { ...stock[name], stock: name }, alt: sources[name]?.alt ?? "" };
}
