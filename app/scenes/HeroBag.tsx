/**
 * The hero bag: an original, layered SVG holdall. Layers are named with
 * classes so the hero scene can unzip it: the pull runs along the zip, the
 * back lid lifts, the dark inside opens and bags rise out of it.
 */
export const ZIP_PATH = "M88 150 Q200 124 312 150";

export function HeroBag() {
  return (
    <svg
      viewBox="0 0 400 380"
      className="hb h-auto w-full overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="hb-leather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a86c34" />
          <stop offset=".55" stopColor="#8B5A2B" />
          <stop offset="1" stopColor="#6a4220" />
        </linearGradient>
        <linearGradient id="hb-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4c24" />
          <stop offset="1" stopColor="#5a3819" />
        </linearGradient>
        <radialGradient id="hb-sheen" cx=".3" cy=".25" r=".7">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hb-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0cf6e" />
          <stop offset=".5" stopColor="#D4A537" />
          <stop offset="1" stopColor="#9C7520" />
        </linearGradient>
      </defs>

      {/* ground shadow */}
      <ellipse className="hb-shadow" cx="200" cy="352" rx="168" ry="14" fill="rgba(0,0,0,.45)" />

      {/* back lid + back handle (lifts when unzipped) */}
      <g className="hb-lid">
        <path
          d="M150 140 Q150 52 200 52 Q250 52 250 140"
          fill="none"
          stroke="#2a190d"
          strokeWidth="13"
          strokeLinecap="round"
        />
        <path
          d="M150 140 Q150 52 200 52 Q250 52 250 140"
          fill="none"
          stroke="#4a2e16"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="5 5"
        />
        <path d="M70 172 L72 150 Q200 120 328 150 L330 172 Z" fill="url(#hb-lid)" />
        <path d="M88 150 Q200 124 312 150" fill="none" stroke="#1a1209" strokeWidth="6" />
        <path
          d="M88 150 Q200 124 312 150"
          fill="none"
          stroke="#9C7520"
          strokeWidth="4"
          strokeDasharray="2 2"
        />
      </g>

      {/* the inside: dark lining that opens up */}
      <g className="hb-inside" style={{ opacity: 0 }}>
        <path d="M84 156 Q200 118 316 156 Q200 186 84 156 Z" fill="#140d07" />
        <path
          d="M100 156 Q200 128 300 156"
          fill="none"
          stroke="#2a1a0c"
          strokeWidth="2"
          strokeDasharray="6 5"
        />
      </g>

      {/* bags peeking out of the opening */}
      <g className="hb-peek">
        <g className="hb-p hb-p1" transform="translate(116 226)">
          <rect x="-22" y="-10" width="44" height="64" rx="14" fill="#24406B" />
          <path d="M-10 -10 Q0 -26 10 -10" stroke="#101114" strokeWidth="4" fill="none" />
          <rect x="-14" y="16" width="28" height="22" rx="6" fill="#1b3256" />
        </g>
        <g className="hb-p hb-p2" transform="translate(170 222)">
          <rect x="-5" y="-40" width="3" height="40" fill="#8a8f98" />
          <rect x="8" y="-40" width="3" height="40" fill="#8a8f98" />
          <rect x="-8" y="-46" width="22" height="7" rx="3.5" fill="#101114" />
          <rect x="-20" y="-2" width="46" height="60" rx="8" fill="#5B6B3A" />
        </g>
        <g className="hb-p hb-p3" transform="translate(234 224)">
          <path
            d="M-14 0 Q-14 -24 0 -24 Q14 -24 14 0"
            stroke="#5a3a1c"
            strokeWidth="4"
            fill="none"
          />
          <path d="M-24 0 L24 0 L30 52 L-30 52 Z" fill="#C68A4E" />
          <rect x="-5" y="10" width="10" height="8" rx="2" fill="#D4A537" />
        </g>
        <g className="hb-p hb-p4" transform="translate(286 228)">
          <rect x="-22" y="-6" width="44" height="34" rx="6" fill="#FF5B24" />
          <rect x="-22" y="-6" width="44" height="12" rx="6" fill="#ff7a4a" />
          <circle cx="14" cy="11" r="3" fill="#D4A537" />
        </g>
      </g>

      {/* front body */}
      <g className="hb-body">
        <path
          d="M72 150 Q200 124 328 150 L348 312 Q352 338 326 338 L74 338 Q48 338 52 312 Z"
          fill="url(#hb-leather)"
        />
        <path
          d="M72 150 Q200 124 328 150 L348 312 Q352 338 326 338 L74 338 Q48 338 52 312 Z"
          fill="url(#hb-sheen)"
        />
        {/* stitched inset */}
        <path
          d="M84 162 Q200 138 316 162 L334 306 Q336 324 318 324 L82 324 Q64 324 66 306 Z"
          fill="none"
          stroke="rgba(244,241,234,.55)"
          strokeWidth="2"
          strokeDasharray="6 5"
        />
        {/* top band with zip teeth (front row) */}
        <path
          d="M80 152 Q200 126 320 152"
          fill="none"
          stroke="#1a1209"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          className="hb-teeth"
          d={ZIP_PATH}
          fill="none"
          stroke="#D4A537"
          strokeWidth="4"
          strokeDasharray="2 2"
        />
        {/* side straps + buckles */}
        {[118, 282].map((x) => (
          <g key={x}>
            <rect x={x - 11} y="158" width="22" height="150" rx="4" fill="#5a3819" />
            <path
              d={`M${x - 7} 166 V300 M${x + 7} 166 V300`}
              stroke="rgba(244,241,234,.4)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <rect
              x={x - 16}
              y="206"
              width="32"
              height="24"
              rx="4"
              fill="none"
              stroke="url(#hb-brass)"
              strokeWidth="5"
            />
            <rect x={x - 2} y="204" width="4" height="28" fill="url(#hb-brass)" />
          </g>
        ))}
        {/* front pocket */}
        <path
          d="M150 226 L250 226 Q262 226 262 238 L262 296 Q262 308 250 308 L150 308 Q138 308 138 296 L138 238 Q138 226 150 226 Z"
          fill="#7a4c24"
        />
        <path
          d="M148 236 L252 236 L252 298 L148 298 Z"
          fill="none"
          stroke="rgba(244,241,234,.5)"
          strokeWidth="1.6"
          strokeDasharray="5 4"
        />
        <path d="M138 226 L262 226 L262 252 Q200 266 138 252 Z" fill="#6a4220" />
        <rect x="190" y="250" width="20" height="16" rx="3" fill="url(#hb-brass)" />
        <rect x="195" y="254" width="10" height="7" rx="1.5" fill="#9C7520" />
        {/* brass feet */}
        {[86, 152, 248, 314].map((x) => (
          <ellipse key={x} cx={x} cy="340" rx="9" ry="5" fill="url(#hb-brass)" />
        ))}
        {/* HBX stamp */}
        <text
          x="200"
          y="208"
          textAnchor="middle"
          fontFamily="system-ui, sans-serif"
          fontWeight="800"
          fontSize="13"
          letterSpacing="5"
          fill="rgba(244,241,234,.55)"
        >
          HBX
        </text>
      </g>

      {/* front handle */}
      <g className="hb-handle">
        <path
          d="M140 150 Q140 68 200 68 Q260 68 260 150"
          fill="none"
          stroke="#3a2414"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M140 150 Q140 68 200 68 Q260 68 260 150"
          fill="none"
          stroke="#5a3819"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M140 150 Q140 68 200 68 Q260 68 260 150"
          fill="none"
          stroke="rgba(244,241,234,.45)"
          strokeWidth="1.5"
          strokeDasharray="5 5"
        />
        <circle cx="140" cy="146" r="8" fill="none" stroke="url(#hb-brass)" strokeWidth="4" />
        <circle cx="260" cy="146" r="8" fill="none" stroke="url(#hb-brass)" strokeWidth="4" />
      </g>

      {/* zip pull: rides the zip path */}
      <g className="hb-pull" transform="translate(88 150)">
        <g className="hb-pull-inner">
          <rect x="-7" y="-6" width="14" height="12" rx="3" fill="#9C7520" />
          <path d="M-6 4 L-8 30 Q0 37 8 30 L6 4 Z" fill="url(#hb-brass)" />
          <circle cx="0" cy="24" r="3" fill="#9C7520" />
        </g>
      </g>
    </svg>
  );
}
