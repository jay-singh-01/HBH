/**
 * GSAP + plugins + Lenis, loaded lazily after hydration so they never weigh on
 * the initial route. Only the plugins we actually use are registered.
 */
import type { Tier } from "./tier";
import { getTier, prefersReducedMotion } from "./tier";

export type GsapBundle = Awaited<ReturnType<typeof load>>;

async function load() {
  const [{ gsap }, { ScrollTrigger }, { SplitText }, { MotionPathPlugin }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("gsap/SplitText"),
    import("gsap/MotionPathPlugin"),
  ]);
  gsap.registerPlugin(ScrollTrigger, SplitText, MotionPathPlugin);
  gsap.defaults({ ease: "expo.out", duration: 0.65 });
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Lenis: smooth wheel scrolling on desktop only. Touch keeps native momentum.
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (finePointer && getTier() !== "c" && !prefersReducedMotion()) {
    const { default: Lenis } = await import("lenis");
    const lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  return { gsap, ScrollTrigger, SplitText, MotionPathPlugin };
}

let promise: Promise<GsapBundle> | null = null;
export function loadGsap() {
  promise ??= load();
  return promise;
}

export type SceneSetup = (
  root: HTMLElement,
  g: GsapBundle,
  tier: Tier,
) => void | (() => void);
