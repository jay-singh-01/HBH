import slotImages from "../generated/slot-images.json";
import stockImages from "../generated/stock-images.json";
import stockSources from "@content/photos/stock/sources.json";
import manifest from "@content/images.json";
import type { BagArt } from "@content/categories";

/** Output of scripts/images.mjs for one processed image. */
export interface ImageInfo {
  /** Public path prefix, e.g. "/img/slots/shopfront" → "-480.avif" etc. */
  base: string;
  width: number;
  height: number;
  widths: number[];
  /** Tiny base64 blur placeholder (data URL). */
  blur: string;
  /** Video file (public path) for clip slots. */
  video?: string;
  /** Set when this is a representative stock photo (its name in content/photos/stock). */
  stock?: string;
}

export const WIDTHS = [480, 768, 1080, 1440];

const slots = slotImages as Record<string, ImageInfo>;
export const slotImage = (id: string): ImageInfo | undefined => slots[id];

export interface SlotMeta {
  id: string;
  alt: string;
  credit: string;
  aspect: string;
  art: BagArt;
  video?: boolean;
  title?: string;
  ref?: string;
}
export const slotMetas = manifest.slots as SlotMeta[];
export function slot(id: string) {
  const meta = slotMetas.find((s) => s.id === id);
  if (!meta) throw new Error(`Unknown image slot: ${id}`);
  return { meta, img: slots[id], aspect: meta.aspect.replace(":", " / ") };
}

export interface StockSource {
  alt: string;
  source: string;
  url: string;
  license: string;
  licenseUrl: string;
  photographer?: string;
}
export const stockPhotos = stockSources.photos as Record<string, StockSource>;
const stock = stockImages as Record<string, ImageInfo>;

/** A stock photo with its alt text, marked as representative. */
export function stockPhoto(name?: string) {
  if (!name || !stock[name]) return undefined;
  return { img: { ...stock[name], stock: name }, alt: stockPhotos[name]?.alt ?? "" };
}
