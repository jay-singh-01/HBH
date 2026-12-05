import type { BagArt as Kind } from "@content/categories";
import { BagArt } from "./BagArt";
import type { ImageInfo } from "~/lib/images";

/**
 * The single image component. Always reserves space (width/height or aspect
 * ratio), so nothing shifts. With no processed image it draws an original SVG
 * bag illustration; in development it is labelled with its slot id.
 */
interface Props {
  img?: ImageInfo;
  alt: string;
  /** Placeholder illustration when there is no image yet. */
  art: Kind;
  /** CSS aspect ratio for the box, e.g. "4 / 5". Defaults to the image's own. */
  aspect?: string;
  sizes?: string;
  eager?: boolean;
  className?: string;
  /** Shown subtly on placeholders in development. */
  slot?: string;
  /** Placeholder body colour. */
  tint?: string;
  /** Background behind the placeholder illustration. */
  surface?: string;
  /** "contain" for product shots that must not be cropped. */
  fit?: "cover" | "contain";
}

export function Picture({
  img,
  alt,
  art,
  aspect,
  sizes = "100vw",
  eager,
  className = "",
  slot,
  tint,
  surface = "var(--color-chalk-2)",
  fit = "cover",
}: Props) {
  if (!img) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{ aspectRatio: aspect ?? "1 / 1", background: surface }}
        role="img"
        aria-label={alt}
      >
        <BagArt kind={art} body={tint} className="absolute inset-[10%] h-[80%] w-[80%]" />
        {import.meta.env.DEV && slot && (
          <span className="absolute bottom-1.5 left-1.5 rounded bg-ink/70 px-1.5 py-0.5 font-mono text-[10px] text-chalk">
            {slot}
          </span>
        )}
      </div>
    );
  }
  const srcset = (ext: string) => img.widths.map((w) => `${img.base}-${w}.${ext} ${w}w`).join(", ");
  const fallback = `${img.base}-${img.widths.includes(768) ? 768 : img.widths[0]}.jpg`;
  return (
    <picture className={`block overflow-hidden ${className}`} style={{ aspectRatio: aspect }}>
      <source type="image/avif" srcSet={srcset("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcset("webp")} sizes={sizes} />
      <img
        src={fallback}
        srcSet={srcset("jpg")}
        sizes={sizes}
        width={img.width}
        height={img.height}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding={eager ? "sync" : "async"}
        fetchPriority={eager ? "high" : undefined}
        className={`h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"}`}
        style={
          fit === "contain"
            ? undefined
            : { backgroundImage: `url(${img.blur})`, backgroundSize: "cover" }
        }
      />
    </picture>
  );
}
