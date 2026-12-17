import { useEffect, useRef, useState, type ComponentType, type RefObject } from "react";
import { categoryBySlug } from "@content/categories";
import { suppliers } from "@content/suppliers";
import { t } from "@content/strings";
import { categoryMessage } from "~/lib/messages";
import { reelMode, reels, type Reel } from "~/lib/videos";
import { getTier } from "~/motion/tier";
import { AskButton } from "~/components/AskButton";
import { addToOrderList } from "~/components/AddToList";
import { Picture } from "~/components/Picture";
import { RepNote } from "~/components/CategoryPhoto";
import { PressButton } from "~/components/Press";
import { PlusIcon } from "~/components/Icons";

type FeedProps = { reels: Reel[]; start: number; onClose: () => void };
// Loaded on first tap and mounted without Suspense, so opening the feed never
// starts a page-wide view transition.
const loadFeed = () => import("./ReelsFeed").then((m) => m.default as ComponentType<FeedProps>);

/**
 * S5 "Unbox it": a swipeable rail of vertical reels. Tapping one opens the
 * full-screen vertical snap feed (lazy-loaded). Real clips (content/videos.json)
 * play only when ≥60% visible; until a clip exists, its reel is a slow pan,
 * zoom and turn across a real photo. Tier C: tap-to-play clips, static stills.
 */
export function Reels({ category }: { category?: string } = {}) {
  const [open, setOpen] = useState<number | null>(null);
  const [Feed, setFeed] = useState<ComponentType<FeedProps> | null>(null);
  const openAt = (i: number) => {
    if (Feed) return setOpen(i);
    loadFeed()
      .then((C) => {
        setFeed(() => C);
        setOpen(i);
      })
      .catch(() => {});
  };
  const list = reels({ category });
  if (!list.length) return null;
  const mode = reelMode(list);
  const kicker =
    mode === "own" ? t.reels.kicker : mode === "brand" ? t.reels.kickerBrand : t.reels.kickerStills;
  const sub =
    mode === "own" ? t.reels.sub : mode === "brand" ? t.reels.subBrand : t.reels.subStills;
  return (
    <section
      aria-labelledby={`reels-title${category ? `-${category}` : ""}`}
      className={`tex-ink cv-auto relative text-chalk ${category ? "py-14" : "py-20"}`}
    >
      <div className="wrap">
        <p className="kicker text-brass">{kicker}</p>
        {category ? (
          <h2 id={`reels-title-${category}`} className="mt-3 text-[clamp(2rem,8vw,3.5rem)]">
            {t.reels.categoryTitle}
          </h2>
        ) : (
          <h2 id="reels-title" className="mt-3 text-[clamp(2.4rem,9.5vw,5rem)]">
            {t.reels.title}
          </h2>
        )}
        <p className="mt-3 max-w-lg text-chalk/70">{sub}</p>
      </div>
      <ul className="rail-edge scroller-x mt-8 gap-3 pb-2" aria-label={t.reels.title}>
        {list.map((r, i) => (
          <li key={r.id} className="w-[min(62vw,15rem)]">
            <ReelCard reel={r} index={i} onOpen={() => openAt(i)} />
          </li>
        ))}
      </ul>
      {open !== null && Feed && <Feed reels={list} start={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

/** True while the element is at least 60% visible (and `active` isn't false). */
export function useVisible(ref: RefObject<HTMLElement | null>, active?: boolean) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e!.intersectionRatio >= 0.6), {
      threshold: [0, 0.6, 1],
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return visible && active !== false;
}

/** The reel's moving picture: the clip, or the photo still with its slow camera move. */
export function ReelMedia({
  reel,
  index,
  active,
  full,
}: {
  reel: Reel;
  index: number;
  active?: boolean;
  /** In the full-screen feed (the frame is the whole screen height). */
  full?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const playing = useVisible(box, active);
  // The photo fills a tall 9:16 frame (plus 16% room for the camera move), so a
  // landscape photo is sized by the frame's height, not its width.
  const ratio = reel.still ? Math.max(9 / 16, reel.still.width / reel.still.height) * 1.16 : 1;
  const sizes = full
    ? `calc(100vh * ${ratio.toFixed(3)})`
    : `calc(min(62vw, 15rem) * ${((16 / 9) * ratio).toFixed(3)})`;
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden bg-ink-2 [perspective:900px]">
      {reel.clip ? (
        <ReelVideo reel={reel} playing={playing} controls={full} />
      ) : reel.still ? (
        <>
          <div
            className={`reel-still reel-move-${index % 3} absolute -inset-[8%] ${playing ? "" : "[animation-play-state:paused]"}`}
          >
            <Picture
              img={reel.still}
              alt={reel.alt}
              art="backpack"
              className="h-full w-full"
              sizes={sizes}
            />
          </div>
          <RepNote className="top-3 right-auto bottom-auto left-3" />
        </>
      ) : null}
    </div>
  );
}

/**
 * The single video component: muted, playsInline, poster first, metadata only
 * once near the viewport. Plays at ≥60% visibility, pauses otherwise; tier C
 * never autoplays and gets native controls in the full-screen feed (on a card
 * the whole card is the button that opens that feed, so controls would only
 * show through under the card's actions).
 */
export function ReelVideo({
  reel,
  playing,
  controls = true,
}: {
  reel: Reel;
  playing: boolean;
  controls?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [tierC, setTierC] = useState(false);
  const clip = reel.clip!;
  // Square or landscape clips (most brand product videos) are shown whole,
  // over their own blurred poster, instead of being cropped to 9:16.
  const wide = clip.width / clip.height > 0.8;
  useEffect(() => {
    setTierC(getTier() === "c");
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => e!.isIntersecting && setNear(true), {
      rootMargin: "300px",
    });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const v = ref.current;
    if (!v || tierC || !near) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing, tierC, near]);
  return (
    <video
      ref={ref}
      className={`absolute inset-0 h-full w-full ${wide ? "object-contain" : "object-cover"}`}
      src={near ? clip.src : undefined}
      poster={`${clip.poster}.jpg`}
      width={clip.width}
      height={clip.height}
      muted
      playsInline
      loop
      preload={near ? "metadata" : "none"}
      controls={tierC && controls}
      aria-label={reel.alt}
      style={{ backgroundImage: `url(${clip.blur})`, backgroundSize: "cover" }}
    />
  );
}

/** "+ Add to order list" and "Ask on WhatsApp" for a reel's category or brand. */
export function ReelActions({ reel, variant }: { reel: Reel; variant: "card" | "feed" }) {
  const c = categoryBySlug(reel.category ?? "");
  const s = suppliers.find((x) => x.id === reel.supplier);
  const subject = reel.item
    ? `${reel.item.name} (ref ${reel.item.id})`
    : c
      ? `${reel.caption} (${c.name})`
      : s
        ? `${reel.caption} (${s.name})`
        : reel.caption;
  const card = variant === "card";
  const brandName = s?.name;
  return (
    <div className={card ? "mt-2 flex flex-col gap-1.5" : "mt-4 flex flex-wrap gap-2"}>
      {c && (
        <PressButton
          type="button"
          className={
            card
              ? "flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-chalk text-sm font-semibold text-ink"
              : "btn btn-sm bg-chalk text-ink"
          }
          onClick={() =>
            addToOrderList(
              reel.item
                ? { id: reel.item.id, name: reel.item.name, brand: brandName, category: c.slug }
                : { id: c.slug, name: c.name, category: c.slug },
              1,
            )
          }
        >
          <PlusIcon size={card ? 16 : 18} /> {t.actions.addToList}
        </PressButton>
      )}
      <AskButton
        message={categoryMessage(subject)}
        className={
          card
            ? "flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-chalk/15 text-sm font-semibold"
            : "btn btn-sm btn-wa"
        }
      />
    </div>
  );
}

function ReelCard({ reel, index, onOpen }: { reel: Reel; index: number; onOpen: () => void }) {
  return (
    <article className="relative aspect-[9/16] overflow-hidden rounded-[22px] ring-1 ring-chalk/10">
      <ReelMedia reel={reel} index={index} />
      <button
        type="button"
        onClick={onOpen}
        className="absolute inset-0"
        aria-label={`${t.actions.watchFull}: ${reel.caption}`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent p-3 pt-16">
        <h3 className="font-sans text-[1.05rem] leading-tight font-semibold tracking-normal">
          {reel.caption}
        </h3>
        <div className="pointer-events-auto">
          <ReelActions reel={reel} variant="card" />
        </div>
      </div>
    </article>
  );
}
