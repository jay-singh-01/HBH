import type { ReactNode } from "react";
import { t } from "@content/strings";

/**
 * S3 "Stitch by stitch": how to judge a bag. Macro illustrations whose
 * callouts draw themselves as you scroll (CSS scroll-driven animations, off
 * the main thread; static where unsupported or on tier C). General, accurate
 * buying advice only: no claims about this shop's stock.
 */
const CHECKS: { id: string; title: string; body: string; tip: string; art: ReactNode }[] = [
  {
    id: "zip",
    title: "Zip quality",
    body: "Run every zip end to end: it should glide without catching or splitting behind the pull. Bigger zip numbers mean bigger, stronger teeth, so #8 or #10 on luggage outlasts a #3 or #5.",
    tip: "Check the pull is firmly attached, and that a lockable pair of pulls meets neatly.",
    art: <ZipMacro />,
  },
  {
    id: "seam",
    title: "Stitching density",
    body: "Look for small, even, tight stitches (roughly 8–10 per inch) with no loose ends. Long, loose stitches are the first to give way.",
    tip: "Stress points such as strap joints and handle bases should have extra rows or a box-and-cross stitch.",
    art: <SeamMacro />,
  },
  {
    id: "wheel",
    title: "Wheel type",
    body: "Four spinner wheels roll upright in any direction: easy on station platforms and airport floors. Two inline wheels are tougher on rough roads and kerbs.",
    tip: "Spin each wheel: it should turn freely, run quietly and sit firmly in its housing.",
    art: <WheelMacro />,
  },
  {
    id: "handle",
    title: "Handle mechanism",
    body: "Pull a trolley handle up and down a few times. It should click and lock at each height, with very little wobble when locked.",
    tip: "On backpacks, padded straps should be stitched into the body, not just glued or riveted.",
    art: <HandleMacro />,
  },
  {
    id: "fabric",
    title: "Fabric strength",
    body: "In nylon and polyester, a higher denier (D) means thicker yarn: 600D is a sturdy everyday weight, while 1000D and above stands up to heavy travel. In hard shells, polycarbonate flexes and recovers; ABS is lighter on the wallet but more rigid.",
    tip: "Press the fabric: a coated inside resists rain better. Bend a hard shell gently; it should spring back.",
    art: <FabricMacro />,
  },
];

export function StitchByStitch() {
  return (
    <section aria-labelledby="stitch-title" className="tex-ink cv-auto relative py-24 text-chalk">
      <div className="wrap">
        <p className="kicker text-brass">{t.stitch.kicker}</p>
        <h2 id="stitch-title" className="mt-3 max-w-2xl text-[clamp(2.4rem,9.5vw,5rem)]">
          {t.stitch.title}
        </h2>
        <p className="mt-4 max-w-xl text-lg text-chalk/70">{t.stitch.sub}</p>
        <ol className="mt-14 space-y-20 md:space-y-28">
          {CHECKS.map((c, i) => (
            <li key={c.id} className="grid items-center gap-6 md:grid-cols-2 md:gap-14">
              <div className={`reveal relative ${i % 2 ? "md:order-2" : ""}`}>
                <div className="relative aspect-square overflow-hidden rounded-[28px] bg-ink shadow-[var(--shadow-lift)]">
                  {c.art}
                </div>
                <span
                  className="outline-num absolute -top-8 -left-2 text-[6.5rem] text-brass/80"
                  aria-hidden="true"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="reveal">
                <h3 className="text-[clamp(2rem,7vw,3.25rem)]">{c.title}</h3>
                <p className="mt-4 text-lg leading-relaxed">{c.body}</p>
                <p className="mt-4 flex gap-3 border-l-2 border-dashed border-tag pl-4 text-chalk/65">
                  {c.tip}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Macro illustrations (original SVG). `.draw` paths draw on scroll. ── */

function Callout({
  d,
  x,
  y,
  label,
  anchor = "start",
}: {
  d: string;
  x: number;
  y: number;
  label: string;
  anchor?: "start" | "end";
}) {
  return (
    <g>
      <path
        className="draw"
        pathLength={1}
        d={d}
        fill="none"
        stroke="#FF5C7A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx={d.split(" ")[0]!.slice(1)} cy={d.split(" ")[1]} r="5" fill="#FF5C7A" />
      <text
        x={x}
        y={y}
        textAnchor={anchor}
        fontFamily="var(--font-sans)"
        fontWeight="600"
        fontSize="17"
        fill="#F4F1EA"
      >
        {label}
      </text>
    </g>
  );
}

function ZipMacro() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      role="img"
      aria-label="Macro view of zip teeth and a zip pull"
    >
      <rect width="400" height="400" fill="#2A1F3D" />
      <rect x="150" y="0" width="100" height="400" fill="#1a1b1f" />
      {Array.from({ length: 22 }, (_, i) => (
        <g key={i}>
          <rect
            x={i % 2 ? 196 : 166}
            y={i * 19 - 4}
            width="38"
            height="12"
            rx="3"
            fill={i % 2 ? "#c8954a" : "#E0B872"}
          />
        </g>
      ))}
      <g transform="translate(200 230)">
        <rect x="-34" y="-40" width="68" height="60" rx="12" fill="#8F6A2C" />
        <rect x="-26" y="-32" width="52" height="44" rx="8" fill="#E0B872" />
        <path d="M-18 14 L-24 120 Q0 140 24 120 L18 14 Z" fill="#E0B872" />
        <circle cy="98" r="10" fill="#8F6A2C" />
      </g>
      <Callout d="M240 170 L300 120 L330 120" x={330} y={110} label="#8 teeth" anchor="end" />
      <Callout d="M190 340 L110 360 L60 360" x={60} y={350} label="Firm pull" />
    </svg>
  );
}

function SeamMacro() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      role="img"
      aria-label="Macro view of a stitched seam with a box-and-cross stitch"
    >
      <rect width="400" height="400" fill="#5A2B2F" />
      <rect y="200" width="400" height="200" fill="#3F1D21" />
      <path d="M0 200 H400" stroke="#3a2414" strokeWidth="4" />
      <path
        d="M0 180 H400"
        stroke="#F4F1EA"
        strokeWidth="5"
        strokeDasharray="16 9"
        strokeLinecap="round"
      />
      <path
        d="M0 222 H400"
        stroke="#F4F1EA"
        strokeWidth="5"
        strokeDasharray="16 9"
        strokeLinecap="round"
      />
      <g
        transform="translate(200 300)"
        stroke="#F4F1EA"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        strokeDasharray="12 7"
      >
        <rect x="-60" y="-50" width="120" height="100" />
        <path d="M-60 -50 L60 50 M60 -50 L-60 50" />
      </g>
      <Callout d="M120 180 L90 110 L50 110" x={50} y={100} label="8–10 per inch" />
      <Callout d="M260 300 L320 260 L350 260" x={350} y={250} label="Box-X" anchor="end" />
    </svg>
  );
}

function WheelMacro() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      role="img"
      aria-label="Macro view of a spinner wheel in its housing"
    >
      <rect width="400" height="400" fill="#23302A" />
      <rect x="0" y="0" width="400" height="150" fill="#1A241F" />
      <path d="M120 150 L280 150 L260 210 L140 210 Z" fill="#1a1b1f" />
      <rect x="185" y="200" width="30" height="40" fill="#2a2c31" />
      <circle cx="200" cy="290" r="78" fill="#1a1b1f" />
      <circle cx="200" cy="290" r="58" fill="#2a2c31" />
      <circle cx="200" cy="290" r="18" fill="#8a8f98" />
      <path d="M200 232 V348 M142 290 H258" stroke="#3a3d45" strokeWidth="6" />
      <path
        className="draw"
        pathLength={1}
        d="M110 290 A90 90 0 0 1 290 290"
        fill="none"
        stroke="#E0B872"
        strokeWidth="3"
        strokeDasharray="1"
      />
      <Callout d="M215 225 L300 120 L340 120" x={340} y={108} label="360° swivel" anchor="end" />
      <Callout d="M150 340 L80 380 L50 380" x={50} y={370} label="Rolls quietly" />
    </svg>
  );
}

function HandleMacro() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      role="img"
      aria-label="Macro view of a telescopic trolley handle with lock button"
    >
      <rect width="400" height="400" fill="#26272d" />
      <rect x="110" y="60" width="180" height="56" rx="28" fill="#101114" />
      <rect x="170" y="74" width="60" height="28" rx="14" fill="#FF5C7A" />
      <rect x="130" y="116" width="22" height="284" fill="#8a8f98" />
      <rect x="248" y="116" width="22" height="284" fill="#8a8f98" />
      <rect x="126" y="230" width="30" height="10" fill="#5d5a53" />
      <rect x="244" y="230" width="30" height="10" fill="#5d5a53" />
      <rect x="126" y="320" width="30" height="10" fill="#5d5a53" />
      <rect x="244" y="320" width="30" height="10" fill="#5d5a53" />
      <Callout d="M230 88 L310 40 L350 40" x={350} y={30} label="Lock button" anchor="end" />
      <Callout d="M150 235 L80 200 L40 200" x={40} y={190} label="Clicks at each stop" />
    </svg>
  );
}

function FabricMacro() {
  return (
    <svg
      viewBox="0 0 400 400"
      className="h-full w-full"
      role="img"
      aria-label="Macro view of a woven fabric showing thick yarns"
    >
      <rect width="400" height="400" fill="#101114" />
      {Array.from({ length: 10 }, (_, r) =>
        Array.from({ length: 10 }, (_, c) => (
          <rect
            key={`${r}-${c}`}
            x={c * 40 + 2}
            y={r * 40 + 2}
            width="36"
            height="36"
            rx="9"
            fill={(r + c) % 2 ? "#2A1F3D" : "#2f5288"}
            transform={(r + c) % 2 ? `rotate(0)` : undefined}
          />
        )),
      )}
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 40 + 20} 0 V400`}
          stroke="rgba(255,255,255,.06)"
          strokeWidth="14"
        />
      ))}
      <Callout d="M182 182 L260 110 L340 110" x={340} y={98} label="600D – 1680D" anchor="end" />
      <Callout d="M140 260 L80 330 L40 330" x={40} y={320} label="Coated inside" />
    </svg>
  );
}
