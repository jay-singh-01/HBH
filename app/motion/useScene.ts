import { useEffect, type RefObject } from "react";
import { loadGsap, type SceneSetup } from "./gsap";
import { getTier } from "./tier";

/**
 * Layers a GSAP scene on top of already-rendered content. The scene module is
 * loaded lazily; everything it creates is scoped to a gsap.context and
 * reverted on unmount. Tier C gets no scroll choreography at all.
 */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  loader: () => Promise<{ setup: SceneSetup }>,
  opts: {
    allowTierC?: boolean;
    /** Start only when within a screen of view. */ near?: boolean;
  } = {},
) {
  useEffect(() => {
    const el = ref.current;
    const tier = getTier();
    if (!el || (tier === "c" && !opts.allowTierC)) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    const start = () =>
      Promise.all([loadGsap(), loader()])
        .then(([g, mod]) => {
          if (cancelled) return;
          let cleanup: void | (() => void);
          const ctx = g.gsap.context(() => {
            // A scene that throws is a bug, not a network hiccup: report it so
            // it shows up as a console error (the smoke tests fail on those).
            try {
              cleanup = mod.setup(el, g, tier);
            } catch (err) {
              console.error("Motion scene failed:", err);
            }
          }, el);
          revert = () => {
            cleanup?.();
            ctx.revert();
          };
          el.dataset.motion = "ready";
        })
        .catch(() => {
          /* motion is an enhancement: the content is already there */
        });
    // Scenes further down the page start when they come within a screen of
    // view, so the first load does only the hero's work.
    let io: IntersectionObserver | undefined;
    if (opts.near && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            void start();
          }
        },
        { rootMargin: "100% 0px" },
      );
      io.observe(el);
    } else void start();
    return () => {
      cancelled = true;
      io?.disconnect();
      revert?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
