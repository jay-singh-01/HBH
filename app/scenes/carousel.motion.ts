import type { SceneSetup } from "~/motion/gsap";

/**
 * The baggage carousel: tags ride a perspective oval belt. Scroll advances
 * the belt (scrubbed); near tags are bigger and in front, far ones smaller.
 * Positions come from MotionPathPlugin along the SVG belt path.
 */
export const setup: SceneSetup = (root, { gsap, MotionPathPlugin }) => {
  const stage = root.querySelector<HTMLElement>(".carousel-stage")!;
  const svg = root.querySelector<SVGSVGElement>(".belt")!;
  const belt = root.querySelector<SVGPathElement>(".belt-path")!;
  const rim = root.querySelector<SVGPathElement>(".belt-rim")!;
  const slats = root.querySelector<SVGPathElement>(".belt-slats")!;
  const edge = root.querySelector<SVGPathElement>(".belt-edge")!;
  const island = root.querySelector<SVGPathElement>(".belt-island")!;
  const label = root.querySelector<SVGTextElement>(".belt-label")!;
  const items = gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".belt-item:not(.belt-all)"));
  const N = items.length;
  root.classList.add("belt-on");

  let raw: ReturnType<typeof MotionPathPlugin.getRawPath> = [];
  let cy = 0;
  let ry = 1;
  let len = 1;
  // Tag sizes, measured once per build: reading offsetWidth inside render()
  // after writing transforms forced a layout per tag on every scroll frame.
  let sizes: { w: number; h: number }[] = [];
  const state = { p: 0 };
  const TURNS = 0.82;

  const ellipse = (cx: number, cyy: number, rx: number, ryy: number) =>
    `M${cx + rx} ${cyy} A${rx} ${ryy} 0 1 0 ${cx - rx} ${cyy} A${rx} ${ryy} 0 1 0 ${cx + rx} ${cyy}`;

  function build() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    const cx = W / 2;
    cy = H * 0.42;
    const rx = W < 640 ? W * 0.72 : Math.min(W * 0.46, 560);
    ry = Math.min(H * 0.27, rx * 0.5);
    const d = ellipse(cx, cy, rx, ry);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    for (const p of [rim, belt, slats, edge]) p.setAttribute("d", d);
    rim.setAttribute("stroke-width", String(Math.max(56, Math.min(90, W * 0.16)) + 8));
    const bw = Math.max(56, Math.min(90, W * 0.16));
    belt.setAttribute("stroke-width", String(bw));
    slats.setAttribute("stroke-width", String(bw - 10));
    island.setAttribute("d", ellipse(cx, cy, rx - bw / 2, ry - bw / 2));
    label.setAttribute("x", String(cx));
    label.setAttribute("y", String(cy + ry * 0.25));
    label.setAttribute("font-size", String(ry * 0.8));
    raw = MotionPathPlugin.getRawPath(belt);
    MotionPathPlugin.cacheRawPathMeasurements(raw);
    len = belt.getTotalLength();
    sizes = items.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
    render();
  }

  function render() {
    const offset = state.p * TURNS;
    for (let i = 0; i < N; i++) {
      const el = items[i]!;
      // 0.75 = front-centre of the near run.
      const t = (((0.75 - i / N + offset) % 1) + 1) % 1;
      const pt = MotionPathPlugin.getPositionOnPath(raw, t, true) as {
        x: number;
        y: number;
        angle: number;
      };
      const depth = (pt.y - (cy - ry)) / (2 * ry); // 0 far … 1 near
      const s = 0.56 + 0.42 * depth;
      const tilt = Math.sin(t * Math.PI * 2) * -5;
      const { w, h } = sizes[i]!;
      el.style.transform = `translate3d(${pt.x - w / 2}px, ${pt.y - h * 0.55}px, 0) scale(${s.toFixed(3)}) rotate(${tilt.toFixed(2)}deg)`;
      el.style.zIndex = String(Math.round(depth * 100));
      el.style.filter = depth < 0.35 ? "brightness(.72)" : "";
    }
    slats.style.strokeDashoffset = String(-state.p * len * TURNS);
  }

  build();
  gsap.to(state, {
    p: 1,
    ease: "none",
    onUpdate: render,
    scrollTrigger: {
      trigger: root,
      start: "top top",
      end: "+=130%",
      pin: true,
      scrub: 0.8,
      anticipatePin: 1,
      onRefresh: build,
    },
  });

  return () => {
    root.classList.remove("belt-on");
    for (const el of items) {
      el.style.transform = "";
      el.style.zIndex = "";
      el.style.filter = "";
    }
  };
};
