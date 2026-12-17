import type { SceneSetup } from "~/motion/gsap";

/** Cards rise out of a clip mask one after another, then drift at different speeds. */
export const setup: SceneSetup = (root, { gsap }, tier) => {
  const tiles = gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".burst-tile"));
  gsap.from(tiles, {
    yPercent: 30,
    clipPath: "inset(100% 0% 0% 0% round 1.6rem)",
    rotation: (i: number) => [-4, 3, -2, 4, -3][i] ?? 0,
    duration: 1.2,
    ease: "expo.out",
    stagger: 0.09,
    scrollTrigger: { trigger: root, start: "top 70%" },
  });
  if (tier === "a")
    tiles.forEach((el, i) =>
      gsap.to(el, {
        y: (i % 2 ? -1 : 1) * 40,
        ease: "none",
        scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
      }),
    );
};
