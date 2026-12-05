import type { BagArt as Kind } from "@content/categories";

/**
 * Original SVG bag illustrations in the brand palette, with stitched details.
 * Used as placeholders for every empty image slot and as category icons.
 */
interface Props {
  kind: Kind;
  /** Main body colour. */
  body?: string;
  className?: string;
  title?: string;
  /** Hide the ground shadow (for small icons). */
  flat?: boolean;
}

const DEFAULT_BODY: Record<Kind, string> = {
  backpack: "#24406B",
  school: "#FF5B24",
  trolley: "#5B6B3A",
  duffel: "#8B5A2B",
  handbag: "#C68A4E",
  sling: "#24406B",
  wallet: "#8B5A2B",
  laptop: "#2A2C31",
  kids: "#D4A537",
};

const BRASS = "#D4A537";
const BRASS_DARK = "#9C7520";
const STITCH = "rgba(244,241,234,.75)";
const SHADE = "rgba(16,17,20,.22)";
const LIGHT = "rgba(255,255,255,.14)";

function Stitch({ d, color = STITCH }: { d: string; color?: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth="1.6"
      strokeDasharray="4 3.2"
      strokeLinecap="round"
    />
  );
}

/** A zip: a dark tape with brass teeth and a pull at `pull`. */
function Zip({ d, pull }: { d: string; pull?: [number, number] }) {
  return (
    <g>
      <path d={d} fill="none" stroke="#1a1b1f" strokeWidth="5" strokeLinecap="round" />
      <path d={d} fill="none" stroke={BRASS} strokeWidth="3" strokeDasharray="1.6 1.6" />
      {pull && (
        <g transform={`translate(${pull[0]} ${pull[1]})`}>
          <rect x="-3.5" y="-3" width="7" height="6" rx="1.5" fill={BRASS_DARK} />
          <path d="M-3 2 L-4 13 Q0 16 4 13 L3 2 Z" fill={BRASS} />
          <circle cx="0" cy="10" r="1.6" fill={BRASS_DARK} />
        </g>
      )}
    </g>
  );
}

function Shadow({ cx = 100, w = 64 }: { cx?: number; w?: number }) {
  return <ellipse cx={cx} cy="186" rx={w} ry="6" fill="rgba(16,17,20,.18)" />;
}

export function BagArt({ kind, body, className, title, flat }: Props) {
  const c = body ?? DEFAULT_BODY[kind];
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      focusable="false"
    >
      {!flat && (
        <Shadow w={kind === "duffel" || kind === "laptop" ? 78 : kind === "wallet" ? 56 : 62} />
      )}
      {ART[kind](c)}
    </svg>
  );
}

const ART: Record<Kind, (c: string) => React.ReactNode> = {
  backpack: (c) => (
    <g>
      {/* straps behind */}
      <path
        d="M58 70 Q40 110 52 165"
        stroke="#1a1b1f"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M142 70 Q160 110 148 165"
        stroke="#1a1b1f"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      {/* top loop */}
      <path
        d="M86 40 Q100 20 114 40"
        stroke="#1a1b1f"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="52" y="38" width="96" height="140" rx="34" fill={c} />
      <path d="M52 80 Q100 64 148 80 L148 72 Q148 38 114 38 L86 38 Q52 38 52 72 Z" fill={LIGHT} />
      <Stitch d="M60 76 Q60 46 88 46 L112 46 Q140 46 140 76 L140 160 Q140 170 130 170 L70 170 Q60 170 60 160 Z" />
      <Zip d="M58 84 Q100 66 142 84" pull={[118, 76]} />
      {/* front pocket */}
      <rect x="66" y="112" width="68" height="54" rx="16" fill={SHADE} />
      <rect x="66" y="108" width="68" height="54" rx="16" fill={c} />
      <rect x="66" y="108" width="68" height="54" rx="16" fill={LIGHT} opacity=".5" />
      <Stitch d="M72 122 Q72 114 80 114 L120 114 Q128 114 128 122 L128 150 Q128 156 122 156 L78 156 Q72 156 72 150 Z" />
      <Zip d="M72 124 L128 124" pull={[86, 124]} />
      {/* brand tag */}
      <rect x="91" y="138" width="18" height="9" rx="2" fill={BRASS} />
    </g>
  ),
  school: (c) => (
    <g>
      <path
        d="M60 64 Q42 108 56 166"
        stroke="#1a1b1f"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M140 64 Q158 108 144 166"
        stroke="#1a1b1f"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M88 34 Q100 18 112 34"
        stroke="#1a1b1f"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      {/* side bottle mesh */}
      <rect x="40" y="120" width="18" height="44" rx="6" fill="#24406B" />
      <path
        d="M42 126 L56 126 M42 134 L56 134 M42 142 L56 142 M42 150 L56 150 M42 158 L56 158"
        stroke="rgba(244,241,234,.35)"
        strokeWidth="1.5"
      />
      <rect x="50" y="32" width="100" height="146" rx="22" fill={c} />
      <path d="M50 72 L150 72 L150 54 Q150 32 128 32 L72 32 Q50 32 50 54 Z" fill={LIGHT} />
      <Stitch d="M58 56 Q58 40 74 40 L126 40 Q142 40 142 56 L142 162 Q142 170 134 170 L66 170 Q58 170 58 162 Z" />
      <Zip d="M56 74 L144 74" pull={[124, 74]} />
      {/* two front pockets */}
      <rect x="62" y="96" width="76" height="34" rx="10" fill="#24406B" />
      <Stitch d="M68 104 L132 104" />
      <rect x="62" y="134" width="76" height="34" rx="10" fill="#24406B" />
      <Zip d="M68 142 L132 142" pull={[80, 142]} />
      {/* reflective strip */}
      <rect x="62" y="118" width="76" height="5" rx="2.5" fill="#F4F1EA" opacity=".85" />
      {/* name tag */}
      <rect x="88" y="152" width="24" height="11" rx="2" fill="#F4F1EA" />
      <path d="M92 157 L108 157" stroke="#101114" strokeWidth="1.2" />
    </g>
  ),
  trolley: (c) => (
    <g>
      {/* telescopic handle */}
      <rect x="80" y="10" width="40" height="9" rx="4.5" fill="#1a1b1f" />
      <rect x="84" y="16" width="5" height="40" fill="#8a8f98" />
      <rect x="111" y="16" width="5" height="40" fill="#8a8f98" />
      {/* shell */}
      <rect x="54" y="48" width="92" height="124" rx="16" fill={c} />
      <rect x="54" y="48" width="46" height="124" rx="16" fill={LIGHT} />
      <rect
        x="54"
        y="48"
        width="92"
        height="124"
        rx="16"
        fill="none"
        stroke="rgba(16,17,20,.25)"
        strokeWidth="2"
      />
      {/* ribs */}
      <path
        d="M78 58 L78 162 M100 58 L100 162 M122 58 L122 162"
        stroke="rgba(16,17,20,.28)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M79 58 L79 162 M101 58 L101 162 M123 58 L123 162"
        stroke="rgba(255,255,255,.18)"
        strokeWidth="1.2"
      />
      {/* zip around */}
      <Zip d="M60 60 Q60 54 66 54 L134 54 Q140 54 140 60" />
      {/* top handle */}
      <rect x="88" y="40" width="24" height="9" rx="4" fill="#1a1b1f" />
      {/* corner guards */}
      <path d="M54 160 L54 172 L66 172 Q54 172 54 160" fill="#1a1b1f" />
      <rect x="54" y="158" width="12" height="14" rx="5" fill="#1a1b1f" />
      <rect x="134" y="158" width="12" height="14" rx="5" fill="#1a1b1f" />
      {/* lock */}
      <rect x="92" y="96" width="16" height="10" rx="2" fill={BRASS} />
      <circle cx="96" cy="101" r="1.4" fill={BRASS_DARK} />
      <circle cx="100" cy="101" r="1.4" fill={BRASS_DARK} />
      <circle cx="104" cy="101" r="1.4" fill={BRASS_DARK} />
      {/* wheels */}
      <circle cx="64" cy="178" r="7" fill="#1a1b1f" />
      <circle cx="64" cy="178" r="2.5" fill="#8a8f98" />
      <circle cx="136" cy="178" r="7" fill="#1a1b1f" />
      <circle cx="136" cy="178" r="2.5" fill="#8a8f98" />
    </g>
  ),
  duffel: (c) => (
    <g>
      {/* handles */}
      <path
        d="M72 82 Q74 44 100 44 Q126 44 128 82"
        stroke="#1a1b1f"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      {/* strap */}
      <path
        d="M30 104 Q100 56 170 104"
        stroke="#1a1b1f"
        strokeWidth="4"
        fill="none"
        opacity=".55"
      />
      <rect x="24" y="78" width="152" height="94" rx="44" fill={c} />
      <path d="M24 122 Q24 78 68 78 L132 78 Q176 78 176 122 Z" fill={LIGHT} />
      {/* end caps */}
      <ellipse cx="44" cy="125" rx="14" ry="38" fill={SHADE} />
      <ellipse cx="156" cy="125" rx="14" ry="38" fill={SHADE} />
      <Stitch d="M44 89 Q34 125 44 161" />
      <Stitch d="M156 89 Q166 125 156 161" />
      {/* zip along the top */}
      <Zip d="M50 90 Q100 76 150 90" pull={[134, 86]} />
      {/* side pocket */}
      <rect x="74" y="118" width="52" height="34" rx="9" fill={SHADE} />
      <Stitch d="M80 124 L120 124 L120 146 L80 146 Z" />
      {/* leather tabs */}
      <rect x="66" y="78" width="12" height="18" rx="3" fill="#5a3a1c" />
      <rect x="122" y="78" width="12" height="18" rx="3" fill="#5a3a1c" />
      <circle cx="72" cy="88" r="2" fill={BRASS} />
      <circle cx="128" cy="88" r="2" fill={BRASS} />
    </g>
  ),
  handbag: (c) => (
    <g>
      <path
        d="M70 86 Q70 40 100 40 Q130 40 130 86"
        stroke="#5a3a1c"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M78 86 Q78 54 100 54 Q122 54 122 86"
        stroke="#5a3a1c"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
        opacity=".6"
      />
      <path d="M52 84 L148 84 L160 170 Q160 176 154 176 L46 176 Q40 176 40 170 Z" fill={c} />
      <path d="M52 84 L100 84 L92 176 L46 176 Q40 176 40 170 Z" fill={LIGHT} />
      <Stitch d="M56 92 L144 92 L152 166 L48 166 Z" />
      {/* flap */}
      <path d="M52 84 L148 84 L144 120 Q100 136 56 120 Z" fill={SHADE} />
      <path d="M52 82 L148 82 L144 116 Q100 132 56 116 Z" fill={c} />
      <Stitch d="M60 88 L140 88 L137 111 Q100 124 63 111 Z" />
      {/* clasp */}
      <rect x="92" y="118" width="16" height="14" rx="3" fill={BRASS} />
      <rect x="96" y="122" width="8" height="6" rx="1.5" fill={BRASS_DARK} />
      {/* handle rings */}
      <circle cx="70" cy="86" r="4" fill="none" stroke={BRASS} strokeWidth="2.5" />
      <circle cx="130" cy="86" r="4" fill="none" stroke={BRASS} strokeWidth="2.5" />
    </g>
  ),
  sling: (c) => (
    <g>
      <path
        d="M150 30 Q60 30 54 110"
        stroke="#1a1b1f"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M150 30 Q156 90 146 112"
        stroke="#1a1b1f"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <rect x="40" y="100" width="120" height="76" rx="22" fill={c} />
      <path d="M40 130 Q40 100 62 100 L138 100 Q160 100 160 130 Z" fill={LIGHT} />
      <Stitch d="M48 122 Q48 108 62 108 L138 108 Q152 108 152 122 L152 160 Q152 168 144 168 L56 168 Q48 168 48 160 Z" />
      <Zip d="M50 120 L150 120" pull={[130, 120]} />
      <rect x="60" y="134" width="80" height="28" rx="8" fill={SHADE} />
      <Zip d="M66 142 L134 142" pull={[78, 142]} />
      {/* D-rings */}
      <path d="M48 104 a6 6 0 0 1 12 0 Z" fill="none" stroke={BRASS} strokeWidth="2.5" />
      <path d="M140 104 a6 6 0 0 1 12 0 Z" fill="none" stroke={BRASS} strokeWidth="2.5" />
    </g>
  ),
  wallet: (c) => (
    <g>
      {/* cards peeking */}
      <rect
        x="62"
        y="56"
        width="66"
        height="44"
        rx="5"
        fill="#FF5B24"
        transform="rotate(-8 95 78)"
      />
      <rect
        x="70"
        y="52"
        width="66"
        height="44"
        rx="5"
        fill="#24406B"
        transform="rotate(4 103 74)"
      />
      <rect x="44" y="76" width="112" height="92" rx="12" fill={c} />
      <rect x="44" y="76" width="112" height="40" rx="12" fill={LIGHT} />
      <Stitch d="M52 84 L148 84 L148 160 L52 160 Z" />
      {/* fold line */}
      <path d="M100 76 L100 168" stroke={SHADE} strokeWidth="3" />
      {/* snap tab */}
      <path
        d="M128 106 L162 106 Q168 106 168 112 L168 128 Q168 134 162 134 L128 134 Z"
        fill={SHADE}
      />
      <path d="M126 104 L160 104 Q166 104 166 110 L166 126 Q166 132 160 132 L126 132 Z" fill={c} />
      <circle cx="152" cy="118" r="5" fill={BRASS} />
      <circle cx="152" cy="118" r="2" fill={BRASS_DARK} />
    </g>
  ),
  laptop: (c) => (
    <g>
      <path d="M36 96 Q100 6 164 96" stroke="#1a1b1f" strokeWidth="5" fill="none" opacity=".7" />
      <rect x="84" y="56" width="32" height="12" rx="5" fill="#1a1b1f" />
      <rect x="28" y="64" width="144" height="110" rx="10" fill={c} />
      <rect x="28" y="64" width="144" height="30" rx="10" fill={LIGHT} />
      <Stitch d="M36 72 L164 72 L164 166 L36 166 Z" />
      {/* flap */}
      <path
        d="M28 70 Q28 64 36 64 L164 64 Q172 64 172 70 L172 128 Q100 140 28 128 Z"
        fill={SHADE}
      />
      <path d="M28 68 Q28 62 36 62 L164 62 Q172 62 172 68 L172 124 Q100 136 28 124 Z" fill={c} />
      <Stitch d="M36 70 L164 70 L164 118 Q100 128 36 118 Z" />
      {/* buckles */}
      {[64, 136].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="112" width="12" height="40" rx="3" fill="#5a3a1c" />
          <rect
            x={x - 9}
            y="128"
            width="18"
            height="12"
            rx="2"
            fill="none"
            stroke={BRASS}
            strokeWidth="2.6"
          />
          <path d={`M${x} 128 L${x} 140`} stroke={BRASS} strokeWidth="2" />
        </g>
      ))}
    </g>
  ),
  kids: (c) => (
    <g>
      <path
        d="M62 80 Q46 118 58 166"
        stroke="#1a1b1f"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M138 80 Q154 118 142 166"
        stroke="#1a1b1f"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
      />
      {/* ears */}
      <circle cx="66" cy="62" r="17" fill={c} />
      <circle cx="134" cy="62" r="17" fill={c} />
      <circle cx="66" cy="62" r="8" fill="#FF5B24" opacity=".8" />
      <circle cx="134" cy="62" r="8" fill="#FF5B24" opacity=".8" />
      <rect x="52" y="56" width="96" height="122" rx="44" fill={c} />
      <path d="M52 110 Q52 56 100 56 Q148 56 148 110 Z" fill={LIGHT} />
      <Stitch d="M60 112 Q60 64 100 64 Q140 64 140 112 L140 156 Q140 170 126 170 L74 170 Q60 170 60 156 Z" />
      {/* face pocket */}
      <ellipse cx="100" cy="132" rx="34" ry="28" fill="#F4F1EA" />
      <circle cx="88" cy="126" r="4.2" fill="#101114" />
      <circle cx="112" cy="126" r="4.2" fill="#101114" />
      <circle cx="89.5" cy="124.5" r="1.2" fill="#fff" />
      <circle cx="113.5" cy="124.5" r="1.2" fill="#fff" />
      <ellipse cx="100" cy="136" rx="5" ry="3.5" fill="#8B5A2B" />
      <path
        d="M94 142 Q100 147 106 142"
        stroke="#101114"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <Zip d="M64 100 Q100 88 136 100" pull={[122, 95]} />
    </g>
  ),
};
