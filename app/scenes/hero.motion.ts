import type { SceneSetup } from "~/motion/gsap";

/**
 * Hero choreography. The photos fly apart and the headline sinks back as the
 * hero scrolls away; the wordmark drifts sideways. Tier A pins for 0.8
 * screens; tier B scrubs the same timeline without pinning.
 */
export const setup: SceneSetup = (root, { gsap }, tier) => {
  const q = gsap.utils.selector(root);

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger:
      tier === "a"
        ? { trigger: root, start: "top top", end: "+=80%", pin: true, scrub: 0.9, anticipatePin: 1 }
        : { trigger: root, start: "top top", end: "bottom top", scrub: 0.9 },
  });

  const cards = q(".orbit-card");
  const cx = root.clientWidth / 2;
  const cy = root.clientHeight / 2;
  tl.to(
    cards,
    {
      x: (_i: number, el: HTMLElement) =>
        (el.offsetLeft + el.offsetWidth / 2 - cx) *
        0.9 *
        Number(el.style.getPropertyValue("--depth") || 1),
      y: (_i: number, el: HTMLElement) =>
        (el.offsetTop + el.offsetHeight / 2 - cy) *
        0.9 *
        Number(el.style.getPropertyValue("--depth") || 1),
      rotation: (i: number) => [-24, 18, -14, 22, -20, 12, -16][i] ?? 0,
      scale: (i: number) => 1.15 + (i % 3) * 0.15,
      duration: 1,
    },
    0,
  )
    .fromTo(
      q(".hero-title"),
      { scale: 1, yPercent: 0, autoAlpha: 1 },
      { scale: 0.82, yPercent: -12, autoAlpha: 0.15, duration: 1, immediateRender: false },
      0,
    )
    // Explicit start values: the CSS entrance may still be running when this
    // timeline is built, and a captured opacity of 0 would stick.
    .fromTo(
      q(".hero-rise, .scroll-cue"),
      { autoAlpha: 1, y: 0 },
      { autoAlpha: 0, y: -40, duration: 0.6, immediateRender: false },
      0,
    )
    .to(q(".hero-wordmark"), { xPercent: -28, duration: 1 }, 0)
    .to(q(".aurora"), { scale: 1.35, rotate: 25, duration: 1 }, 0);
};
