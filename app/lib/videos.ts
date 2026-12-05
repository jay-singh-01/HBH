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
  /** Catalogue row the clip shows (brand product videos). */
  item?: string;
  /** Full product name, brand included. */
  name?: string;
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
  item?: { id: string; name: string };
  clip?: ClipOut;
  still?: ImageInfo;
}

const clips = manifest.clips as ClipEntry[];

const toClip = (c: ClipEntry): Reel => ({
  id: c.id,
  caption: c.caption,
  alt: c.alt || c.caption,
  category: c.category,
  supplier: c.supplier,
  item: c.item ? { id: c.item, name: c.name ?? c.alt.split(": product video")[0]! } : undefined,
  clip: c.out,
});

/** Round-robin across brands so one brand never fills the rail. */
function interleave(list: ClipEntry[]) {
  const by = new Map<string, ClipEntry[]>();
  for (const c of list) by.set(c.supplier ?? "", [...(by.get(c.supplier ?? "") ?? []), c]);
  const queues = [...by.values()];
  const out: ClipEntry[] = [];
  while (queues.some((q) => q.length)) for (const q of queues) if (q.length) out.push(q.shift()!);
  return out;
}

/**
 * Reels for a rail. Own shop clips first, then brand product videos (mixed
 * across brands), then photo stills to fill the rail while there are few
 * clips. With a category, only that category's clips (no stills).
 */
export function reels({ category, max = 10 }: { category?: string; max?: number } = {}): Reel[] {
  const live = clips.filter((c) => c.out && (!category || c.category === category));
  const own = live.filter((c) => !c.supplier);
  const brand = interleave(live.filter((c) => c.supplier));
  const real = [...own, ...brand].map(toClip);
  if (category) return real.slice(0, max);
  const stills = clips
    .filter((c) => !c.out && c.still)
    .flatMap((c): Reel[] => {
      const photo = stockPhoto(c.still!.photo);
      return photo
        ? [
            {
              id: c.id,
              caption: c.still!.caption,
              alt: photo.alt,
              category: c.still!.category ?? c.category,
              still: photo.img,
            },
          ]
        : [];
    });
  return [...real, ...stills.slice(0, Math.max(0, 6 - real.length))].slice(0, max);
}

/** What the rail mostly shows, for its heading: own clips, brand videos or photo stills. */
export function reelMode(list: Reel[]): "own" | "brand" | "stills" {
  if (list.some((r) => r.clip && !r.supplier)) return "own";
  if (list.some((r) => r.clip)) return "brand";
  return "stills";
}
