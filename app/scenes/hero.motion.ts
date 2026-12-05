import type { SceneSetup } from "~/motion/gsap";
import { ZIP_PATH } from "./HeroBag";

/**
 * Hero choreography. One hero motion (the unzip); everything else stays at or
 * below ~30% of its amplitude. Tier A pins for 0.7 screens; tier B scrubs the
 * same timeline as the hero scrolls away, without pinning.
 */
export const setup: SceneSetup = (root, { gsap, SplitText }, tier) => {
  const q = gsap.utils.selector(root);
  const html = document.documentElement;

  // SplitText headline: only if we're ready while the splash is still opening,
  // so text never disappears after it has been seen.
  const splashMs = html.classList.contains("sp-off")
    ? 0
    : html.classList.contains("sp-return")
      ? 450
      : 1450;
  const now = performance.now();
  const title = q(".hero-title")[0];
  if (title && splashMs && now < splashMs - 150) {
    const split = SplitText.create(title, { type: "lines,words", mask: "lines" });
    gsap.from(split.words, {
      yPercent: 115,
      duration: 0.9,
      ease: "expo.out",
      stagger: 0.055,
      delay: Math.max(0, (splashMs - now) / 1000 - 0.45),
    });
  }

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger:
      tier === "a"
        ? { trigger: root, start: "top top", end: "+=70%", pin: true, scrub: 0.8, anticipatePin: 1 }
        : { trigger: root, start: "top top", end: "bottom 20%", scrub: 0.8 },
  });

  tl.to(q(".hb-pull"), { motionPath: { path: ZIP_PATH }, duration: 0.45 }, 0)
    .to(
      q(".hb-pull-inner"),
      { rotation: -18, svgOrigin: "0 0", duration: 0.2, yoyo: true, repeat: 1 },
      0.05,
    )
    .to(q(".hb-lid"), { y: "-=44", duration: 0.45, ease: "power1.out" }, 0.1)
    .to(q(".hb-handle"), { y: "+=6", duration: 0.45 }, 0.1)
    .fromTo(
      q(".hb-inside"),
      { opacity: 0, scaleY: 0.1, svgOrigin: "200 156" },
      { opacity: 1, scaleY: 1, duration: 0.35 },
      0.12,
    )
    .to(
      q(".hb-p"),
      {
        y: (i: number) => `-=${[110, 128, 118, 96][i] ?? 100}`,
        rotation: (i: number) => [-14, 6, 10, 18][i] ?? 0,
        duration: 0.5,
        stagger: 0.06,
        ease: "power2.out",
      },
      0.3,
    )
    .to(q(".hero-tag"), { rotation: 16, duration: 0.5 }, 0.12)
    .to(q(".hero-copy"), { y: -30, autoAlpha: 0.55, duration: 0.6 }, 0.4)
    .to(q(".hero-script"), { yPercent: -10, duration: 1 }, 0);

  // 3D tilt follows the finger / pointer (tier A only, CSS transforms).
  if (tier !== "a") return;
  const tilt = q(".hero-tilt")[0] as HTMLElement | undefined;
  if (!tilt) return;
  let raf = 0;
  const apply = (x: number, y: number) => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = root.getBoundingClientRect();
      const nx = (x - r.left) / r.width - 0.5;
      const ny = (y - r.top) / r.height - 0.5;
      tilt.style.setProperty("--ry", `${(nx * 14).toFixed(2)}deg`);
      tilt.style.setProperty("--rx", `${(-ny * 10).toFixed(2)}deg`);
    });
  };
  const onPointer = (e: PointerEvent) => apply(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) =>
    e.touches[0] && apply(e.touches[0].clientX, e.touches[0].clientY);
  const reset = () => {
    tilt.style.setProperty("--rx", "0deg");
    tilt.style.setProperty("--ry", "0deg");
  };
  root.addEventListener("pointermove", onPointer, { passive: true });
  root.addEventListener("touchmove", onTouch, { passive: true });
  root.addEventListener("pointerleave", reset);
  root.addEventListener("touchend", reset);
  return () => {
    cancelAnimationFrame(raf);
    root.removeEventListener("pointermove", onPointer);
    root.removeEventListener("touchmove", onTouch);
    root.removeEventListener("pointerleave", reset);
    root.removeEventListener("touchend", reset);
  };
};
