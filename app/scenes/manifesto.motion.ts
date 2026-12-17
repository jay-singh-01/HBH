import type { SceneSetup } from "~/motion/gsap";

/** Words light from 18% to full as the statement scrolls through its screen. */
export const setup: SceneSetup = (root, { gsap }) => {
  const words = root.querySelectorAll<HTMLElement>(".mf-word");
  gsap.fromTo(
    words,
    { opacity: 0.18 },
    {
      opacity: 1,
      ease: "none",
      stagger: 0.1,
      scrollTrigger: {
        trigger: words[0]?.parentElement,
        start: "top 75%",
        end: "bottom 40%",
        scrub: 0.5,
      },
    },
  );
};
