import manifest from "@content/videos.json";
import { stockPhoto, type ImageInfo } from "./images";

/** Output of scripts/videos.mjs for one clip. */
export interface ClipOut {
  src: string;
  /** Poster path prefix: "-poster" files exist as .avif, .webp and .jpg. */
  poster: string;
  width: number;
  height: number;
  duration: number;
  bytes: number;
  blur: string;
}

interface ClipEntry {
  id: string;
  caption: string;
  alt: string;
  category?: string;
  supplier?: string;
  still?: { photo: string; caption: string; category?: string };
  out?: ClipOut;
}

/** One reel as the page shows it: a real clip, or a photo still until the clip exists. */
export interface Reel {
  id: string;
  caption: string;
  alt: string;
  category?: string;
  supplier?: string;
  clip?: ClipOut;
  still?: ImageInfo;
}

export function reels(): Reel[] {
  return (manifest.clips as ClipEntry[]).flatMap((c): Reel[] => {
    if (c.out)
      return [
        {
          id: c.id,
          caption: c.caption,
          alt: c.alt || c.caption,
          category: c.category,
          supplier: c.supplier,
          clip: c.out,
        },
      ];
    const photo = stockPhoto(c.still?.photo);
    if (photo && c.still)
      return [
        {
          id: c.id,
          caption: c.still.caption,
          alt: photo.alt,
          category: c.still.category ?? c.category,
          still: photo.img,
        },
      ];
    return [];
  });
}

export const hasRealClips = () => (manifest.clips as ClipEntry[]).some((c) => c.out);
