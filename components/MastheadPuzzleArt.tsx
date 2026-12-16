import React from "react";

// Generates an exact mathematically interlocking 2D jigsaw tile path of size S x S.
// Each edge is 0 (flat), +1 (outward tab), or -1 (inward socket).
function buildTilePath(
  x: number,
  y: number,
  s: number,
  top: number,
  right: number,
  bottom: number,
  left: number
): string {
  const n = s * 0.22;
  const a = s * 0.36;
  const b = s * 0.42;
  const c = s * 0.58;
  const d = s * 0.64;

  const topSeg =
    top === 0
      ? `L ${x + s} ${y}`
      : `L ${x + a} ${y} C ${x + b} ${y} ${x + a} ${y - top * n} ${x + s * 0.5} ${y - top * n} C ${x + d} ${y - top * n} ${x + c} ${y} ${x + d} ${y} L ${x + s} ${y}`;

  const rightSeg =
    right === 0
      ? `L ${x + s} ${y + s}`
      : `L ${x + s} ${y + a} C ${x + s} ${y + b} ${x + s + right * n} ${y + a} ${x + s + right * n} ${y + s * 0.5} C ${x + s + right * n} ${y + d} ${x + s} ${y + c} ${x + s} ${y + d} L ${x + s} ${y + s}`;

  const bottomSeg =
    bottom === 0
      ? `L ${x} ${y + s}`
      : `L ${x + d} ${y + s} C ${x + c} ${y + s} ${x + d} ${y + s + bottom * n} ${x + s * 0.5} ${y + s + bottom * n} C ${x + a} ${y + s + bottom * n} ${x + b} ${y + s} ${x + a} ${y + s} L ${x} ${y + s}`;

  const leftSeg =
    left === 0
      ? `L ${x} ${y}`
      : `L ${x} ${y + d} C ${x} ${y + c} ${x - left * n} ${y + d} ${x - left * n} ${y + s * 0.5} C ${x - left * n} ${y + a} ${x} ${y + b} ${x} ${y + a} L ${x} ${y}`;

  return `M ${x} ${y} ${topSeg} ${rightSeg} ${bottomSeg} ${leftSeg} Z`;
}

const S = 56;

// Bright, light-yet-vibrant original Autism Truths spectrum palette (ZERO gray or dull beige)
const VIBRANT = {
  sky: "#4BC3EA",
  ocean: "#1B8AC4",
  teal: "#2AB9B5",
  mint: "#4DC27B",
  gold: "#F9CE48",
  tangerine: "#F3913B",
  coral: "#EE5D4E",
  berry: "#D9529E",
};

interface GridTile {
  col: number;
  row: number;
  fill: string;
}

// ASYMMETRICAL LEFT WAVE: wide cascading sweep at top (6 cols) tapering organically to 3 cols at bottom
const LEFT_TILES: GridTile[] = [
  { col: 0, row: 0, fill: VIBRANT.tangerine },
  { col: 1, row: 0, fill: VIBRANT.sky },
  { col: 2, row: 0, fill: VIBRANT.gold },
  { col: 3, row: 0, fill: VIBRANT.teal },
  { col: 4, row: 0, fill: VIBRANT.berry },
  { col: 5, row: 0, fill: VIBRANT.sky },

  { col: 0, row: 1, fill: VIBRANT.ocean },
  { col: 1, row: 1, fill: VIBRANT.mint },
  { col: 2, row: 1, fill: VIBRANT.coral },
  { col: 3, row: 1, fill: VIBRANT.tangerine },
  { col: 4, row: 1, fill: VIBRANT.gold },

  { col: 0, row: 2, fill: VIBRANT.teal },
  { col: 1, row: 2, fill: VIBRANT.gold },
  { col: 2, row: 2, fill: VIBRANT.ocean },
];

// ASYMMETRICAL RIGHT WAVE: opposite organic diagonal — compact at top (3 cols), sweeping wide at bottom (6 cols)
const RIGHT_TILES: GridTile[] = [
  { col: 3, row: 0, fill: VIBRANT.mint },
  { col: 4, row: 0, fill: VIBRANT.sky },
  { col: 5, row: 0, fill: VIBRANT.coral },

  { col: 1, row: 1, fill: VIBRANT.gold },
  { col: 2, row: 1, fill: VIBRANT.teal },
  { col: 3, row: 1, fill: VIBRANT.berry },
  { col: 4, row: 1, fill: VIBRANT.tangerine },
  { col: 5, row: 1, fill: VIBRANT.ocean },

  { col: 0, row: 2, fill: VIBRANT.sky },
  { col: 1, row: 2, fill: VIBRANT.coral },
  { col: 2, row: 2, fill: VIBRANT.mint },
  { col: 3, row: 2, fill: VIBRANT.ocean },
  { col: 4, row: 2, fill: VIBRANT.gold },
  { col: 5, row: 2, fill: VIBRANT.teal },
];

function getEdgeSign(col: number, row: number, side: "top" | "right" | "bottom" | "left") {
  const parity = (col + row) % 2 === 0 ? 1 : -1;
  if (side === "top") return row === 0 ? 0 : parity;
  if (side === "bottom") return -((col + row + 1) % 2 === 0 ? 1 : -1);
  if (side === "left") return col === 0 ? 0 : -parity;
  return (col + 1 + row) % 2 === 0 ? 1 : -1;
}

export default function MastheadPuzzleArt() {
  const rightOffsetX = 1440 - 6 * S;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 168"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      <defs>
        <filter id="at-tile-25d" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="2.2" floodColor="#0A3A52" floodOpacity="0.14" />
        </filter>
        <linearGradient id="at-tile-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.07" />
        </linearGradient>
      </defs>

      {/* Left abstract cascading 2.5D vector puzzle wing */}
      <g filter="url(#at-tile-25d)">
        {LEFT_TILES.map((t) => {
          const x = t.col * S;
          const y = t.row * S;
          const d = buildTilePath(
            x,
            y,
            S,
            getEdgeSign(t.col, t.row, "top"),
            getEdgeSign(t.col, t.row, "right"),
            getEdgeSign(t.col, t.row, "bottom"),
            getEdgeSign(t.col, t.row, "left")
          );
          return (
            <g key={`L-${t.col}-${t.row}`}>
              <path d={d} fill={t.fill} stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
              <path d={d} fill="url(#at-tile-sheen)" />
            </g>
          );
        })}

        {/* Creative asymmetrical floating pieces breaking away organically on the left */}
        <g transform="translate(376 14) rotate(18)">
          <path d={buildTilePath(0, 0, 42, 1, -1, 1, -1)} fill={VIBRANT.mint} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 42, 1, -1, 1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(318 76) rotate(-14)">
          <path d={buildTilePath(0, 0, 48, -1, 1, -1, 1)} fill={VIBRANT.sky} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 48, -1, 1, -1, 1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(216 116) rotate(11)">
          <path d={buildTilePath(0, 0, 38, 1, 1, -1, -1)} fill={VIBRANT.berry} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 38, 1, 1, -1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(414 96) rotate(-9)">
          <path d={buildTilePath(0, 0, 32, -1, -1, 1, 1)} fill={VIBRANT.gold} stroke="#FFFFFF" strokeWidth="1.4" />
          <path d={buildTilePath(0, 0, 32, -1, -1, 1, 1)} fill="url(#at-tile-sheen)" />
        </g>
      </g>

      {/* Right abstract ascending 2.5D vector puzzle wing */}
      <g filter="url(#at-tile-25d)">
        {RIGHT_TILES.map((t) => {
          const x = rightOffsetX + t.col * S;
          const y = t.row * S;
          const isOuterRight = t.col === 5;
          const d = buildTilePath(
            x,
            y,
            S,
            getEdgeSign(t.col, t.row, "top"),
            isOuterRight ? 0 : getEdgeSign(t.col, t.row, "right"),
            getEdgeSign(t.col, t.row, "bottom"),
            t.col === 0 ? -((t.col + t.row) % 2 === 0 ? 1 : -1) : getEdgeSign(t.col, t.row, "left")
          );
          return (
            <g key={`R-${t.col}-${t.row}`}>
              <path d={d} fill={t.fill} stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
              <path d={d} fill="url(#at-tile-sheen)" />
            </g>
          );
        })}

        {/* Creative asymmetrical floating pieces breaking away organically on the right */}
        <g transform="translate(1156 12) rotate(-16)">
          <path d={buildTilePath(0, 0, 40, 1, -1, 1, -1)} fill={VIBRANT.tangerine} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 40, 1, -1, 1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(1070 30) rotate(13)">
          <path d={buildTilePath(0, 0, 46, -1, 1, -1, 1)} fill={VIBRANT.sky} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 46, -1, 1, -1, 1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(1006 88) rotate(-12)">
          <path d={buildTilePath(0, 0, 36, 1, 1, -1, -1)} fill={VIBRANT.coral} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 36, 1, 1, -1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(1038 14) rotate(7)">
          <path d={buildTilePath(0, 0, 30, -1, -1, 1, 1)} fill={VIBRANT.mint} stroke="#FFFFFF" strokeWidth="1.4" />
          <path d={buildTilePath(0, 0, 30, -1, -1, 1, 1)} fill="url(#at-tile-sheen)" />
        </g>
      </g>
    </svg>
  );
}
