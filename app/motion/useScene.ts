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
  opts: { allowTierC?: boolean } = {},
) {
  useEffect(() => {
    const el = ref.current;
    const tier = getTier();
    if (!el || (tier === "c" && !opts.allowTierC)) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    Promise.all([loadGsap(), loader()])
      .then(([g, mod]) => {
        if (cancelled) return;
        let cleanup: void | (() => void);
        const ctx = g.gsap.context(() => {
          cleanup = mod.setup(el, g, tier);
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
    return () => {
      cancelled = true;
      revert?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
