import type { SceneSetup } from "~/motion/gsap";

export const setup: SceneSetup = (root, { gsap, ScrollTrigger }, tier) => {
  const words = root.querySelectorAll<HTMLElement>(".mf-word");
  gsap.fromTo(
    words,
    { opacity: 0.14, color: "var(--color-chalk)" },
    {
      opacity: 1,
      color: (i: number) => (i % 7 === 3 ? "var(--color-brass)" : "var(--color-chalk)"),
      ease: "none",
      stagger: 0.08,
      scrollTrigger: {
        trigger: words[0]?.parentElement,
        start: "top 80%",
        end: "bottom 45%",
        scrub: 0.6,
      },
    },
  );

  // Marquee rows: constant drift, sped up and skewed by scroll velocity.
  const rows = gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".mf-row"));
  const tweens = rows.map((row) => {
    const dir = Number(row.dataset.dir) || 1;
    return gsap.fromTo(
      row,
      { xPercent: dir > 0 ? 0 : -50 },
      { xPercent: dir > 0 ? -50 : 0, duration: tier === "a" ? 38 : 60, ease: "none", repeat: -1 },
    );
  });
  const skew = gsap.quickTo(rows, "skewX", { duration: 0.5, ease: "power3" });
  const st = ScrollTrigger.create({
    trigger: root,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => {
      const v = self.getVelocity();
      skew(gsap.utils.clamp(-12, 12, v / -180));
      tweens.forEach((tw) => tw.timeScale(1 + Math.min(4, Math.abs(v) / 600)));
    },
    onToggle: (self) => tweens.forEach((tw) => (self.isActive ? tw.play() : tw.pause())),
  });
  return () => st.kill();
};
