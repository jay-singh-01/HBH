import type { SceneSetup } from "~/motion/gsap";

/** The categories burst out of the bag above and settle into the grid. */
export const setup: SceneSetup = (root, { gsap }) => {
  const tiles = gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".burst-tile"));
  gsap.from(tiles, {
    y: () => -window.innerHeight * 0.42,
    x: (_i: number, el: HTMLElement) =>
      (root.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2)) * 0.85,
    scale: 0.3,
    rotation: (i: number) => [-18, 12, -8, 16, -12, 8][i] ?? 0,
    autoAlpha: 0,
    ease: "none",
    stagger: 0.05,
    scrollTrigger: {
      trigger: root,
      start: "top bottom",
      end: "top 25%",
      scrub: 0.8,
      invalidateOnRefresh: true,
    },
  });
};
