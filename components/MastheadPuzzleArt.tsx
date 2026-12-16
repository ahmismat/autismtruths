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

// Harmonized 100% with the Autism Truths site theme palette
// (Understanding Blue, About Terracotta, Treatments Teal, Education Green, Family Berry, Logo Crimson, Warm Ivory)
const THEME = {
  blue: "#0A6C8F",
  blueSoft: "#4EA1C1",
  orange: "#DF772E",
  orangeSoft: "#F0A062",
  teal: "#0E7C7B",
  tealSoft: "#4EAEAD",
  green: "#2E7D32",
  greenSoft: "#63A967",
  berry: "#A6006D",
  berrySoft: "#C8559D",
  crimson: "#DE1616",
  ivory: "#F4F2EC",
};

interface GridTile {
  col: number;
  row: number;
  fill: string;
}

// Fuller 6-column left interlocking wing in the exact unified site palette
const LEFT_TILES: GridTile[] = [
  { col: 0, row: 0, fill: THEME.orange },
  { col: 1, row: 0, fill: THEME.ivory },
  { col: 2, row: 0, fill: THEME.blue },
  { col: 3, row: 0, fill: THEME.tealSoft },
  { col: 4, row: 0, fill: THEME.orangeSoft },
  { col: 5, row: 0, fill: THEME.blueSoft },

  { col: 0, row: 1, fill: THEME.blue },
  { col: 1, row: 1, fill: THEME.berrySoft },
  { col: 2, row: 1, fill: THEME.greenSoft },
  { col: 3, row: 1, fill: THEME.orange },
  { col: 4, row: 1, fill: THEME.teal },

  { col: 0, row: 2, fill: THEME.teal },
  { col: 1, row: 2, fill: THEME.blueSoft },
  { col: 2, row: 2, fill: THEME.orangeSoft },
  { col: 3, row: 2, fill: THEME.blue },
  { col: 4, row: 2, fill: THEME.green },
  { col: 5, row: 2, fill: THEME.ivory },
];

// Fuller 6-column right interlocking wing (harmonized mirror)
const RIGHT_TILES: GridTile[] = [
  { col: 0, row: 0, fill: THEME.tealSoft },
  { col: 1, row: 0, fill: THEME.orangeSoft },
  { col: 2, row: 0, fill: THEME.blue },
  { col: 3, row: 0, fill: THEME.greenSoft },
  { col: 4, row: 0, fill: THEME.ivory },
  { col: 5, row: 0, fill: THEME.orange },

  { col: 1, row: 1, fill: THEME.blueSoft },
  { col: 2, row: 1, fill: THEME.teal },
  { col: 3, row: 1, fill: THEME.berrySoft },
  { col: 4, row: 1, fill: THEME.orange },
  { col: 5, row: 1, fill: THEME.blue },

  { col: 0, row: 2, fill: THEME.ivory },
  { col: 1, row: 2, fill: THEME.green },
  { col: 2, row: 2, fill: THEME.orangeSoft },
  { col: 3, row: 2, fill: THEME.blue },
  { col: 4, row: 2, fill: THEME.tealSoft },
  { col: 5, row: 2, fill: THEME.berry },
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
          <feDropShadow dx="0" dy="2.2" stdDeviation="2.2" floodColor="#121212" floodOpacity="0.14" />
        </filter>
        <linearGradient id="at-tile-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
          <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.09" />
        </linearGradient>
      </defs>

      {/* Left interlocked 2.5D vector puzzle wing */}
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

        {/* Detached playful 2.5D pieces drifting inward on the left */}
        <g transform="translate(362 16) rotate(14)">
          <path d={buildTilePath(0, 0, 44, 1, -1, 1, -1)} fill={THEME.blue} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 44, 1, -1, 1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(314 66) rotate(-11)">
          <path d={buildTilePath(0, 0, 44, -1, 1, -1, 1)} fill={THEME.orange} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 44, -1, 1, -1, 1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(396 76) rotate(9)">
          <path d={buildTilePath(0, 0, 38, 1, 1, -1, -1)} fill={THEME.tealSoft} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 38, 1, 1, -1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(368 116) rotate(-8)">
          <path d={buildTilePath(0, 0, 38, -1, -1, 1, 1)} fill={THEME.berrySoft} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 38, -1, -1, 1, 1)} fill="url(#at-tile-sheen)" />
        </g>
      </g>

      {/* Right interlocked 2.5D vector puzzle wing */}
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

        {/* Detached playful 2.5D pieces drifting inward on the right */}
        <g transform="translate(1030 18) rotate(-14)">
          <path d={buildTilePath(0, 0, 44, 1, -1, 1, -1)} fill={THEME.blue} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 44, 1, -1, 1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(1078 66) rotate(12)">
          <path d={buildTilePath(0, 0, 44, -1, 1, -1, 1)} fill={THEME.greenSoft} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 44, -1, 1, -1, 1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(1002 74) rotate(-9)">
          <path d={buildTilePath(0, 0, 38, -1, -1, 1, 1)} fill={THEME.orangeSoft} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 38, -1, -1, 1, 1)} fill="url(#at-tile-sheen)" />
        </g>
        <g transform="translate(1036 116) rotate(8)">
          <path d={buildTilePath(0, 0, 38, 1, -1, -1, 1)} fill={THEME.crimson} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 38, 1, -1, -1, 1)} fill="url(#at-tile-sheen)" />
        </g>
      </g>
    </svg>
  );
}
