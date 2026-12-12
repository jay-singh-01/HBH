import type { ImageInfo } from "~/lib/images";

/** One WebP image with width/height set (no layout shift) and lazy loading. */
export function Picture({
  img,
  alt,
  sizes = "(min-width: 1024px) 280px, 50vw",
  eager,
  fit = "contain",
  className = "",
}: {
  img: ImageInfo;
  alt: string;
  sizes?: string;
  eager?: boolean;
  fit?: "contain" | "cover";
  className?: string;
}) {
  const largest = img.widths[img.widths.length - 1]!;
  return (
    <img
      src={`${img.base}-${largest}.webp`}
      srcSet={img.widths.map((w) => `${img.base}-${w}.webp ${w}w`).join(", ")}
      sizes={sizes}
      width={img.width}
      height={img.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`h-full w-full ${fit === "contain" ? "object-contain" : "object-cover"} ${className}`}
    />
  );
}
