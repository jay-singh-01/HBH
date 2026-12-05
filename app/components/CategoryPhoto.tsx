import type { Category } from "@content/categories";
import { t } from "@content/strings";
import { stockPhoto } from "~/lib/images";
import { BagArt } from "./BagArt";
import { Picture } from "./Picture";

/**
 * A category's cover: its photo when there is one (with the small
 * "Representative photo" note for stock photos), else its illustration.
 * Fills its parent, which must be positioned and sized.
 */
export function CategoryPhoto({
  category,
  sizes = "50vw",
  eager,
  note = true,
}: {
  category: Category;
  sizes?: string;
  eager?: boolean;
  note?: boolean;
}) {
  const photo = stockPhoto(category.photo);
  if (!photo) return <BagArt kind={category.art} className="absolute inset-[6%] h-[88%] w-[88%]" />;
  return (
    <>
      <Picture
        img={photo.img}
        alt={photo.alt}
        art={category.art}
        className="absolute inset-0 h-full w-full"
        sizes={sizes}
        eager={eager}
      />
      {note && <RepNote />}
    </>
  );
}

/** Honest, quiet label for stock photos. */
export function RepNote({ className = "" }: { className?: string }) {
  return (
    <span
      className={`pointer-events-none absolute right-1.5 bottom-1.5 rounded-full bg-ink/55 px-2 py-0.5 text-[10px] leading-4 font-medium text-chalk/90 backdrop-blur-sm ${className}`}
    >
      {t.item.repPhoto}
    </span>
  );
}
