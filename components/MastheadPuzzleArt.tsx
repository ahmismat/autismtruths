import React from "react";

// Generates a rounded, chunky, friendly jigsaw tile matching the exact tactile silhouette of the AutismTruths logo emblem.
// Each edge is 0 (flat), +1 (outward rounded tab), or -1 (inward rounded socket).
function buildLogoStyleTilePath(
  x: number,
  y: number,
  s: number,
  top: number,
  right: number,
  bottom: number,
  left: number
): string {
  const n = s * 0.25; // generous rounded knob depth matching the logo puzzle piece
  const a = s * 0.34;
  const b = s * 0.41;
  const c = s * 0.59;
  const d = s * 0.66;

  const topSeg =
    top === 0
      ? `L ${x + s} ${y}`
      : `L ${x + a} ${y} C ${x + b} ${y} ${x + a - s * 0.03} ${y - top * n} ${x + s * 0.5} ${y - top * n} C ${x + d + s * 0.03} ${y - top * n} ${x + c} ${y} ${x + d} ${y} L ${x + s} ${y}`;

  const rightSeg =
    right === 0
      ? `L ${x + s} ${y + s}`
      : `L ${x + s} ${y + a} C ${x + s} ${y + b} ${x + s + right * n} ${y + a - s * 0.03} ${x + s + right * n} ${y + s * 0.5} C ${x + s + right * n} ${y + d + s * 0.03} ${x + s} ${y + c} ${x + s} ${y + d} L ${x + s} ${y + s}`;

  const bottomSeg =
    bottom === 0
      ? `L ${x} ${y + s}`
      : `L ${x + d} ${y + s} C ${x + c} ${y + s} ${x + d + s * 0.03} ${y + s + bottom * n} ${x + s * 0.5} ${y + s + bottom * n} C ${x + a - s * 0.03} ${y + s + bottom * n} ${x + b} ${y + s} ${x + a} ${y + s} L ${x} ${y + s}`;

  const leftSeg =
    left === 0
      ? `L ${x} ${y}`
      : `L ${x} ${y + d} C ${x} ${y + c} ${x - left * n} ${y + d + s * 0.03} ${x - left * n} ${y + s * 0.5} C ${x - left * n} ${y + a - s * 0.03} ${x} ${y + b} ${x} ${y + a} L ${x} ${y}`;

  return `M ${x} ${y} ${topSeg} ${rightSeg} ${bottomSeg} ${leftSeg} Z`;
}

const S = 56;

// ONE single unified vibrant Autism Truths 5-color palette matching the #D9433E logo emblem
const PALETTE = {
  blue: "#0086C9",
  sky: "#3EB5EC",
  teal: "#00A6A6",
  orange: "#F07C24",
  amber: "#F9AE3B",
  green: "#2EA043",
  lime: "#5CC56F",
  crimson: "#D9433E",
};

interface GridTile {
  col: number;
  row: number;
  fill: string;
}

// ASYMMETRICAL LEFT WING (columns 0..4, x = 0..280) with intentional missing puzzle holes
const LEFT_TILES: GridTile[] = [
  { col: 0, row: 0, fill: PALETTE.orange },
  { col: 1, row: 0, fill: PALETTE.sky },
  { col: 3, row: 0, fill: PALETTE.teal },
  { col: 4, row: 0, fill: PALETTE.amber },

  { col: 0, row: 1, fill: PALETTE.blue },
  { col: 1, row: 1, fill: PALETTE.lime },
  { col: 2, row: 1, fill: PALETTE.crimson },
  { col: 3, row: 1, fill: PALETTE.blue },

  { col: 0, row: 2, fill: PALETTE.teal },
  { col: 2, row: 2, fill: PALETTE.amber },
];

// ASYMMETRICAL RIGHT WING (columns 0..4, x = 1160..1440) with intentional missing puzzle holes
const RIGHT_TILES: GridTile[] = [
  { col: 2, row: 0, fill: PALETTE.green },
  { col: 4, row: 0, fill: PALETTE.crimson },

  { col: 1, row: 1, fill: PALETTE.amber },
  { col: 2, row: 1, fill: PALETTE.teal },
  { col: 3, row: 1, fill: PALETTE.sky },
  { col: 4, row: 1, fill: PALETTE.orange },

  { col: 0, row: 2, fill: PALETTE.blue },
  { col: 1, row: 2, fill: PALETTE.lime },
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
        {/* Crisp soft shadow matching the logo puzzle emblem */}
        <filter id="at-logo-tile-shadow" x="-18%" y="-18%" width="136%" height="140%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.4" floodColor="#182B3A" floodOpacity="0.18" />
        </filter>
        {/* Soft glossy pillow sheen matching the remastered original logo puzzle piece */}
        <radialGradient id="at-logo-tile-gloss" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
        </radialGradient>
      </defs>

      {/* Left interlocked logo-style glossy puzzle wing with crisp white border */}
      <g filter="url(#at-logo-tile-shadow)">
        {LEFT_TILES.map((t) => {
          const x = t.col * S;
          const y = t.row * S;
          const d = buildLogoStyleTilePath(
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
              <path d={d} fill={t.fill} stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
              <path d={d} fill="url(#at-logo-tile-gloss)" />
            </g>
          );
        })}

        {/* Well-spaced loose floating logo-style pieces on the left */}
        <g transform="translate(336 16) rotate(14)">
          <path d={buildLogoStyleTilePath(0, 0, 38, 1, -1, 1, -1)} fill={PALETTE.green} stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={buildLogoStyleTilePath(0, 0, 38, 1, -1, 1, -1)} fill="url(#at-logo-tile-gloss)" />
        </g>
        <g transform="translate(292 96) rotate(-13)">
          <path d={buildLogoStyleTilePath(0, 0, 40, -1, 1, -1, 1)} fill={PALETTE.sky} stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={buildLogoStyleTilePath(0, 0, 40, -1, 1, -1, 1)} fill="url(#at-logo-tile-gloss)" />
        </g>
        <g transform="translate(396 74) rotate(9)">
          <path d={buildLogoStyleTilePath(0, 0, 34, 1, 1, -1, -1)} fill={PALETTE.orange} stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={buildLogoStyleTilePath(0, 0, 34, 1, 1, -1, -1)} fill="url(#at-logo-tile-gloss)" />
        </g>
      </g>

      {/* Right interlocked logo-style glossy puzzle wing with crisp white border */}
      <g filter="url(#at-logo-tile-shadow)">
        {RIGHT_TILES.map((t) => {
          const x = rightOffsetX + t.col * S;
          const y = t.row * S;
          const isOuterRight = t.col === 4;
          const d = buildLogoStyleTilePath(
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
              <path d={d} fill={t.fill} stroke="#FFFFFF" strokeWidth="2.6" strokeLinejoin="round" />
              <path d={d} fill="url(#at-logo-tile-gloss)" />
            </g>
          );
        })}

        {/* Well-spaced loose floating logo-style pieces on the right */}
        <g transform="translate(1164 16) rotate(-14)">
          <path d={buildLogoStyleTilePath(0, 0, 38, 1, -1, 1, -1)} fill={PALETTE.blue} stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={buildLogoStyleTilePath(0, 0, 38, 1, -1, 1, -1)} fill="url(#at-logo-tile-gloss)" />
        </g>
        <g transform="translate(1062 28) rotate(13)">
          <path d={buildLogoStyleTilePath(0, 0, 38, -1, 1, -1, 1)} fill={PALETTE.green} stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={buildLogoStyleTilePath(0, 0, 38, -1, 1, -1, 1)} fill="url(#at-logo-tile-gloss)" />
        </g>
        <g transform="translate(1084 104) rotate(-10)">
          <path d={buildLogoStyleTilePath(0, 0, 36, 1, 1, -1, -1)} fill={PALETTE.crimson} stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={buildLogoStyleTilePath(0, 0, 36, 1, 1, -1, -1)} fill="url(#at-logo-tile-gloss)" />
        </g>
        <g transform="translate(1004 72) rotate(11)">
          <path d={buildLogoStyleTilePath(0, 0, 34, -1, -1, 1, 1)} fill={PALETTE.amber} stroke="#FFFFFF" strokeWidth="2.4" strokeLinejoin="round" />
          <path d={buildLogoStyleTilePath(0, 0, 34, -1, -1, 1, 1)} fill="url(#at-logo-tile-gloss)" />
        </g>
      </g>
    </svg>
  );
}
