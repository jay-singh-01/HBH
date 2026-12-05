import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { categoryBySlug } from "@content/categories";
import { t } from "@content/strings";
import { slotMetas, slotImage, type SlotMeta } from "~/lib/images";
import { categoryMessage } from "~/lib/messages";
import { getTier } from "~/motion/tier";
import { AskButton } from "~/components/AskButton";
import { BagArt } from "~/components/BagArt";
import { addToOrderList } from "~/components/AddToList";
import { PressButton } from "~/components/Press";
import { PlusIcon } from "~/components/Icons";

const ReelsFeed = lazy(() => import("./ReelsFeed"));
/** Clip slots that have a real clip. Without any, the section is hidden in
 *  production (and shows its placeholders in development). */
export const reels = () =>
  slotMetas.filter((s) => s.video && (import.meta.env.DEV || slotImage(s.id)?.video));

/**
 * S5 "Unbox it": a swipeable rail of vertical clips. Tapping one opens the
 * full-screen vertical snap feed (lazy-loaded). Posters first; clips play only
 * when ≥60% visible and pause otherwise; tier C is tap-to-play.
 */
export function Reels() {
  const [open, setOpen] = useState<number | null>(null);
  const list = reels();
  if (!list.length) return null;
  return (
    <section aria-labelledby="reels-title" className="tex-ink cv-auto relative py-20 text-chalk">
      <div className="wrap">
        <p className="kicker text-brass">{t.reels.kicker}</p>
        <h2 id="reels-title" className="mt-3 text-[clamp(2.4rem,9.5vw,5rem)]">
          {t.reels.title}
        </h2>
        <p className="mt-3 max-w-lg text-chalk/70">{t.reels.sub}</p>
      </div>
      <ul className="scroller-x mt-8 gap-3 px-5 pb-2 md:px-10" aria-label="Clips">
        {list.map((r, i) => (
          <li key={r.id} className="w-[min(62vw,15rem)]">
            <ReelCard reel={r} onOpen={() => setOpen(i)} />
          </li>
        ))}
      </ul>
      {open !== null && (
        <Suspense fallback={null}>
          <ReelsFeed reels={list} start={open} onClose={() => setOpen(null)} />
        </Suspense>
      )}
    </section>
  );
}

export function ReelPoster({ reel, playing }: { reel: SlotMeta; playing?: boolean }) {
  const c = categoryBySlug(reel.ref ?? "");
  return (
    <div
      className="reel-poster absolute inset-0 overflow-hidden bg-gradient-to-b from-leather-dark via-ink-2 to-ink"
      aria-hidden="true"
    >
      <div className="absolute inset-x-0 top-[18%] bottom-[26%] grid place-items-center">
        <div
          className={`reel-anim reel-${reel.id} h-[70%] ${playing ? "" : "[animation-play-state:paused]"}`}
        >
          <BagArt kind={reel.art} className="h-full w-auto" flat />
        </div>
      </div>
      <div className="absolute inset-x-6 bottom-[24%] h-3 rounded-[50%] bg-black/40 blur-md" />
      {c && (
        <span className="absolute top-3 left-3 font-mono text-[10px] tracking-widest text-chalk/50">
          HBX · {c.code}
        </span>
      )}
    </div>
  );
}

/** Video element with the visibility rules. Only renders when a real clip exists. */
export function ReelVideo({ reel, active }: { reel: SlotMeta; active?: boolean }) {
  const img = slotImage(reel.id);
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [tapToPlay, setTapToPlay] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const tier = getTier();
    setTapToPlay(tier === "c");
    const nearIO = new IntersectionObserver(([e]) => e!.isIntersecting && setNear(true), {
      rootMargin: "300px",
    });
    nearIO.observe(v);
    const playIO = new IntersectionObserver(
      ([e]) => {
        if (tier === "c") return;
        if (e!.intersectionRatio >= 0.6) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: [0, 0.6, 1] },
    );
    playIO.observe(v);
    return () => {
      nearIO.disconnect();
      playIO.disconnect();
      v.pause();
    };
  }, []);
  useEffect(() => {
    if (active === false) ref.current?.pause();
  }, [active]);
  if (!img?.video) return null;
  return (
    <video
      ref={ref}
      className="absolute inset-0 h-full w-full object-cover"
      src={img.video}
      poster={`${img.base}-768.jpg`}
      muted
      playsInline
      loop
      preload={near ? "metadata" : "none"}
      controls={tapToPlay}
      aria-label={reel.alt}
    />
  );
}

function ReelCard({ reel, onOpen }: { reel: SlotMeta; onOpen: () => void }) {
  const c = categoryBySlug(reel.ref ?? "");
  const hasVideo = !!slotImage(reel.id)?.video;
  return (
    <article className="relative aspect-[9/16] overflow-hidden rounded-[22px] ring-1 ring-chalk/10">
      <ReelPoster reel={reel} playing />
      <ReelVideo reel={reel} />
      <button
        type="button"
        onClick={onOpen}
        className="absolute inset-0"
        aria-label={`${t.actions.watchFull}: ${reel.title}`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/80 to-transparent p-3 pt-12">
        {!hasVideo && (
          <p className="mb-1 font-mono text-[10px] tracking-widest text-brass uppercase">
            {t.reels.clipSoon}
          </p>
        )}
        <h3 className="font-sans text-[1.05rem] leading-tight font-semibold tracking-normal">
          {reel.title}
        </h3>
        <div className="pointer-events-auto mt-2 flex flex-col gap-1.5">
          {c && (
            <PressButton
              type="button"
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-chalk text-sm font-semibold text-ink"
              onClick={() => addToOrderList({ id: c.slug, name: c.name, category: c.slug }, 1)}
            >
              <PlusIcon size={16} /> {t.actions.addToList}
            </PressButton>
          )}
          {c && (
            <AskButton
              message={categoryMessage(`${reel.title} (${c.name})`)}
              className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-chalk/15 text-sm font-semibold"
            />
          )}
        </div>
      </div>
    </article>
  );
}
