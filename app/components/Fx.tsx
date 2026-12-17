import { useEffect, useRef } from "react";
import { getTier } from "~/motion/tier";

/**
 * Site-wide flourishes for fine pointers on tiers A/B: a gold cursor that
 * swells over links, magnetic buttons (.magnetic) and 3D tilt on .tilt-card.
 * Everything is decoration: touch, tier C and reduced motion get none of it.
 */
export function Fx() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (getTier() === "c" || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const html = document.documentElement;
    html.classList.add("fx-cursor");
    let x = -100,
      y = -100,
      rx = x,
      ry = y,
      raf = 0;
    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;
    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const reset = (el: HTMLElement | null, prop: "translate" | "transform") => {
      if (el) el.style[prop] = "";
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      const target = e.target as Element | null;
      const link = target?.closest("a, button, [role=button], label, summary");
      html.classList.toggle("fx-hover", !!link);
      const m = target?.closest<HTMLElement>(".magnetic") ?? null;
      if (m !== magnet) reset(magnet, "translate");
      magnet = m;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.translate = `${(x - r.left - r.width / 2) * 0.25}px ${(y - r.top - r.height / 2) * 0.35}px`;
      }
      const tc = target?.closest<HTMLElement>(".tilt-card") ?? null;
      if (tc !== tilt) reset(tilt, "transform");
      tilt = tc;
      if (tc) {
        const r = tc.getBoundingClientRect();
        const px = (x - r.left) / r.width - 0.5;
        const py = (y - r.top) / r.height - 0.5;
        tc.style.transform = `perspective(900px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateZ(0)`;
        tc.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
        tc.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
      }
    };
    const onDown = () => html.classList.add("fx-down");
    const onUp = () => html.classList.remove("fx-down");
    const onLeave = () => html.classList.add("fx-out");
    const onEnter = () => html.classList.remove("fx-out");
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerenter", onEnter);
    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("fx-cursor", "fx-hover", "fx-down", "fx-out");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerenter", onEnter);
    };
  }, []);
  return (
    <>
      <div aria-hidden="true" className="fx-grain" />
      <div aria-hidden="true" ref={ring} className="fx-ring" />
      <div aria-hidden="true" ref={dot} className="fx-dot" />
    </>
  );
}
