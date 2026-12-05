import { useEffect, useRef, useState } from "react";
import { t } from "@content/strings";
import type { Reel } from "~/lib/videos";
import { CloseIcon } from "~/components/Icons";
import { ReelActions, ReelMedia } from "./Reels";

/** Full-screen vertical snap feed in a native <dialog>. Always closable (Esc, ✕). */
export default function ReelsFeed({
  reels,
  start,
  onClose,
}: {
  reels: Reel[];
  start: number;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(start);

  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    const s = scroller.current!;
    s.scrollTop = start * s.clientHeight;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.intersectionRatio >= 0.6) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { root: s, threshold: [0.6] },
    );
    s.querySelectorAll("[data-i]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [start]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={t.reels.title}
      className="m-0 h-[100dvh] max-h-none w-full max-w-none bg-ink p-0 text-chalk backdrop:bg-ink"
    >
      <div
        ref={scroller}
        className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain"
      >
        {reels.map((r, i) => (
          <section
            key={r.id}
            data-i={i}
            className="relative mx-auto h-[100dvh] max-w-md snap-start snap-always overflow-hidden"
            aria-label={r.caption}
          >
            <ReelMedia reel={r} index={i} active={active === i} full />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/85 to-transparent p-5 pt-24 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              <p className="font-mono text-xs tracking-widest text-brass">
                {i + 1} / {reels.length}
              </p>
              <h3 className="mt-1 text-3xl">{r.caption}</h3>
              <p className="mt-1 text-chalk/70">{r.alt}</p>
              <ReelActions reel={r} variant="feed" />
            </div>
          </section>
        ))}
      </div>
      <button
        type="button"
        onClick={() => ref.current?.close()}
        className="fixed top-[max(1rem,env(safe-area-inset-top))] right-4 grid size-12 place-items-center rounded-full bg-chalk/15 backdrop-blur"
        aria-label={t.reels.close}
      >
        <CloseIcon />
      </button>
    </dialog>
  );
}
