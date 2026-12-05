import slotImages from "../generated/slot-images.json";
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
