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

// ONE single unified vibrant Autism Truths 5-color palette (plus light tints of those exact 5 hues — ZERO gray)
const PALETTE = {
  blue: "#0086C9",
  sky: "#3EB5EC",
  teal: "#00A6A6",
  mint: "#3BC6C2",
  orange: "#F07C24",
  amber: "#F9AE3B",
  green: "#2EA043",
  lime: "#5CC56F",
  crimson: "#E01E26",
  coral: "#F25A5F",
};

interface GridTile {
  col: number;
  row: number;
  fill: string;
}

// ASYMMETRICAL LEFT WING (columns 0..4, x = 0..280) with intentional missing puzzle holes!
// Missing inside grid: (2,0), (4,1), (1,2), (3,2), (4,2) -> creates crisp missing-piece cutouts!
const LEFT_TILES: GridTile[] = [
  { col: 0, row: 0, fill: PALETTE.orange },
  { col: 1, row: 0, fill: PALETTE.sky },
  // (2,0) intentionally missing
  { col: 3, row: 0, fill: PALETTE.teal },
  { col: 4, row: 0, fill: PALETTE.amber },

  { col: 0, row: 1, fill: PALETTE.blue },
  { col: 1, row: 1, fill: PALETTE.lime },
  { col: 2, row: 1, fill: PALETTE.coral },
  { col: 3, row: 1, fill: PALETTE.blue },
  // (4,1) intentionally missing

  { col: 0, row: 2, fill: PALETTE.teal },
  // (1,2) intentionally missing
  { col: 2, row: 2, fill: PALETTE.amber },
];

// ASYMMETRICAL RIGHT WING (columns 0..4, x = 1160..1440) with intentional missing puzzle holes!
// Missing inside grid: (0,0), (1,0), (3,0), (0,1), (2,2) -> opposite organic diagonal with crisp missing holes!
const RIGHT_TILES: GridTile[] = [
  { col: 2, row: 0, fill: PALETTE.green },
  // (3,0) intentionally missing
  { col: 4, row: 0, fill: PALETTE.coral },

  // (0,1) intentionally missing
  { col: 1, row: 1, fill: PALETTE.amber },
  { col: 2, row: 1, fill: PALETTE.teal },
  { col: 3, row: 1, fill: PALETTE.sky },
  { col: 4, row: 1, fill: PALETTE.orange },

  { col: 0, row: 2, fill: PALETTE.blue },
  { col: 1, row: 2, fill: PALETTE.lime },
  // (2,2) intentionally missing
  { col: 3, row: 2, fill: PALETTE.blue },
  { col: 4, row: 2, fill: PALETTE.teal },
];

function getEdgeSign(col: number, row: number, side: "top" | "right" | "bottom" | "left") {
  const parity = (col + row) % 2 === 0 ? 1 : -1;
  if (side === "top") return row === 0 ? 0 : parity;
  if (side === "bottom") return -((col + row + 1) % 2 === 0 ? 1 : -1);
  if (side === "left") return col === 0 ? 0 : -parity;
  return (col + 1 + row) % 2 === 0 ? 1 : -1;
}

export default function MastheadPuzzleArt() {
  const rightOffsetX = 1440 - 5 * S; // 1160

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 168"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      <defs>
        <filter id="at-tile-25d" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="2.2" stdDeviation="2" floodColor="#0A3A52" floodOpacity="0.15" />
        </filter>
        <linearGradient id="at-tile-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
          <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.08" />
        </linearGradient>
      </defs>

      {/* Left abstract cascading 2.5D vector puzzle wing (x: 0..280) */}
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

        {/* Well-spaced loose floating pieces on the left — ZERO overlap guaranteed */}
        {/* Piece L1: x=336..376, y=14..54 (56px clear of col 4 right edge at 280) */}
        <g transform="translate(336 16) rotate(14)">
          <path d={buildTilePath(0, 0, 38, 1, -1, 1, -1)} fill={PALETTE.green} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 38, 1, -1, 1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        {/* Piece L2: x=292..334, y=94..136 (clear of col 3 bottom at 224 and L1 above) */}
        <g transform="translate(292 96) rotate(-13)">
          <path d={buildTilePath(0, 0, 40, -1, 1, -1, 1)} fill={PALETTE.sky} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 40, -1, 1, -1, 1)} fill="url(#at-tile-sheen)" />
        </g>
        {/* Piece L3: x=394..428, y=72..106 (clear of L1 and L2) */}
        <g transform="translate(396 74) rotate(9)">
          <path d={buildTilePath(0, 0, 34, 1, 1, -1, -1)} fill={PALETTE.orange} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 34, 1, 1, -1, -1)} fill="url(#at-tile-sheen)" />
        </g>
      </g>

      {/* Right abstract ascending 2.5D vector puzzle wing (x: 1160..1440) */}
      <g filter="url(#at-tile-25d)">
        {RIGHT_TILES.map((t) => {
          const x = rightOffsetX + t.col * S;
          const y = t.row * S;
          const isOuterRight = t.col === 4;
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

        {/* Well-spaced loose floating pieces on the right — ZERO overlap guaranteed */}
        {/* Piece R1 (blue): x=1162..1202, y=14..54 (sits cleanly in the open top-left pocket of right wing, 100px+ clear of R2) */}
        <g transform="translate(1164 16) rotate(-14)">
          <path d={buildTilePath(0, 0, 38, 1, -1, 1, -1)} fill={PALETTE.blue} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 38, 1, -1, 1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        {/* Piece R2 (green): x=1062..1102, y=26..66 (well left of R1 by 60px+ — zero overlap!) */}
        <g transform="translate(1062 28) rotate(13)">
          <path d={buildTilePath(0, 0, 38, -1, 1, -1, 1)} fill={PALETTE.green} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 38, -1, 1, -1, 1)} fill="url(#at-tile-sheen)" />
        </g>
        {/* Piece R3 (coral): x=1084..1120, y=102..138 (well below R2 and 40px left of col 0 at 1160!) */}
        <g transform="translate(1084 104) rotate(-10)">
          <path d={buildTilePath(0, 0, 36, 1, 1, -1, -1)} fill={PALETTE.coral} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 36, 1, 1, -1, -1)} fill="url(#at-tile-sheen)" />
        </g>
        {/* Piece R4 (amber): x=1004..1038, y=72..106 (well left of R2 & R3!) */}
        <g transform="translate(1004 72) rotate(11)">
          <path d={buildTilePath(0, 0, 34, -1, -1, 1, 1)} fill={PALETTE.amber} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d={buildTilePath(0, 0, 34, -1, -1, 1, 1)} fill="url(#at-tile-sheen)" />
        </g>
      </g>
    </svg>
  );
}
