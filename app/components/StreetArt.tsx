/** Original stylised street: Belgaum Galli, Durgad Bail, with the shop pin. */
/** `decorative`: inside a link that is already labelled, so hide it from assistive tech. */
export function StreetArt({
  className = "",
  decorative,
}: {
  className?: string;
  decorative?: boolean;
}) {
  const shops = [
    { x: 0, w: 70, h: 92, c: "#24406B", a: "#D4A537" },
    { x: 74, w: 58, h: 78, c: "#5B6B3A", a: "#F4F1EA" },
    { x: 136, w: 84, h: 110, c: "#8B5A2B", a: "#FF5B24", us: true },
    { x: 224, w: 56, h: 84, c: "#3a2414", a: "#C68A4E" },
    { x: 284, w: 76, h: 98, c: "#24406B", a: "#F4F1EA" },
  ];
  return (
    <svg
      viewBox="0 0 360 220"
      className={className}
      {...(decorative ? { "aria-hidden": true } : { role: "img" })}
      aria-label={
        decorative
          ? undefined
          : "Illustrated map of Belgaum Galli in Durgad Bail with the Hinglaj Bags shop pinned"
      }
    >
      <rect width="360" height="220" fill="#1a1b1f" />
      {/* sky glow */}
      <rect width="360" height="140" fill="url(#sky)" />
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C68A4E" stopOpacity=".55" />
          <stop offset="1" stopColor="#C68A4E" stopOpacity="0" />
        </linearGradient>
      </defs>
      {shops.map((s) => (
        <g key={s.x} transform={`translate(${s.x} ${150 - s.h})`}>
          <rect width={s.w} height={s.h} fill={s.c} />
          {/* windows */}
          <rect x="8" y="10" width={s.w / 2 - 12} height="16" fill="#F4F1EA" opacity=".18" />
          <rect
            x={s.w / 2 + 4}
            y="10"
            width={s.w / 2 - 12}
            height="16"
            fill="#F4F1EA"
            opacity=".18"
          />
          {/* awning, scalloped */}
          <path
            d={`M-2 ${s.h - 46} H${s.w + 2} V${s.h - 36} ${Array.from({ length: Math.ceil(s.w / 12) }, () => `q6 8 12 0`).join(" ")} V${s.h - 46}Z`}
            fill={s.a}
          />
          <rect x="6" y={s.h - 30} width={s.w - 12} height="30" fill="#101114" opacity=".55" />
          {s.us && (
            <>
              <rect x="10" y={s.h - 72} width={s.w - 20} height="20" rx="3" fill="#F4F1EA" />
              <text
                x={s.w / 2}
                y={s.h - 58}
                textAnchor="middle"
                fontFamily="system-ui, sans-serif"
                fontWeight="800"
                fontSize="10"
                fill="#101114"
              >
                HINGLAJ BAGS
              </text>
              {/* bags in the doorway */}
              <rect x="14" y={s.h - 24} width="12" height="18" rx="3" fill="#FF5B24" />
              <rect x="30" y={s.h - 28} width="14" height="22" rx="3" fill="#D4A537" />
              <rect x="48" y={s.h - 22} width="12" height="16" rx="3" fill="#24406B" />
              <rect x="64" y={s.h - 26} width="10" height="20" rx="3" fill="#F4F1EA" />
            </>
          )}
        </g>
      ))}
      {/* road */}
      <rect y="150" width="360" height="70" fill="#26272d" />
      <path d="M0 186 H360" stroke="#D4A537" strokeWidth="2.5" strokeDasharray="10 8" />
      <text
        x="16"
        y="210"
        fontFamily="system-ui, sans-serif"
        fontSize="10"
        letterSpacing="2"
        fill="#a9a49a"
      >
        BELGAUM GALLI · DURGAD BAIL
      </text>
      {/* pin */}
      <g transform="translate(178 6)">
        <path
          d="M0 0 C-16 0 -24 12 -24 22 C-24 38 0 56 0 56 C0 56 24 38 24 22 C24 12 16 0 0 0Z"
          fill="#FF5B24"
          stroke="#101114"
          strokeWidth="2"
        />
        <circle cy="22" r="8" fill="#101114" />
        <circle cy="22" r="3.5" fill="#D4A537" />
      </g>
    </svg>
  );
}
