const LIFE_IN = [
  { letter: "L", x: 296, y: 96, turn: -13 },
  { letter: "I", x: 366, y: 80, turn: -9 },
  { letter: "F", x: 422, y: 70, turn: -5 },
  { letter: "E", x: 500, y: 66, turn: 0 },
  { letter: "I", x: 618, y: 72, turn: 7 },
  { letter: "N", x: 688, y: 88, turn: 13 },
];

const uptime = {
  x: 500,
  y: 316,
  textAnchor: "middle",
  fontSize: 262,
  textLength: 920,
  lengthAdjust: "spacingAndGlyphs",
  fontFamily: "var(--font-wordmark)",
  strokeLinejoin: "miter",
} as const;

/** The lettering from the show's cover, drawn live so it stays sharp at any size. */
export default function Wordmark({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <svg viewBox={compact ? "20 -12 965 354" : "10 0 985 344"} className={className} role="img" aria-label="Life in Uptime">
      <g aria-hidden="true">
        <g fill="var(--navy)" fontFamily="var(--font-ui)" fontWeight={compact ? 700 : 500} fontSize={compact ? 92 : 78} textAnchor="middle">
          {LIFE_IN.map(({ letter, x, y, turn }) => (
            <text key={x} x={x} y={y} transform={`rotate(${turn} ${x} ${y - 28})`}>
              {letter}
            </text>
          ))}
        </g>
        <text {...uptime} x={508} y={324} fill="#a9dcfb" stroke="#a9dcfb" strokeWidth="20">UPTIME</text>
        <text {...uptime} fill="#35b0f5" stroke="#35b0f5" strokeWidth="24">UPTIME</text>
        <text {...uptime} fill="#eef9ff" stroke="#eef9ff" strokeWidth="4">UPTIME</text>
        <text {...uptime} x={503} y={319} fill="#9bd9ff">UPTIME</text>
      </g>
    </svg>
  );
}
