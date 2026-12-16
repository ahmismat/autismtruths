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
  const n = s * 0.22; // tab protrusion depth
  const a = s * 0.36;
  const b = s * 0.42;
  const c = s * 0.58;
  const d = s * 0.64;

  // Top edge (left -> right)
  const topSeg =
    top === 0
      ? `L ${x + s} ${y}`
      : `L ${x + a} ${y} C ${x + b} ${y} ${x + a} ${y - top * n} ${x + s * 0.5} ${y - top * n} C ${x + d} ${y - top * n} ${x + c} ${y} ${x + d} ${y} L ${x + s} ${y}`;

  // Right edge (top -> bottom)
  const rightSeg =
    right === 0
      ? `L ${x + s} ${y + s}`
      : `L ${x + s} ${y + a} C ${x + s} ${y + b} ${x + s + right * n} ${y + a} ${x + s + right * n} ${y + s * 0.5} C ${x + s + right * n} ${y + d} ${x + s} ${y + c} ${x + s} ${y + d} L ${x + s} ${y + s}`;

  // Bottom edge (right -> left)
  const bottomSeg =
    bottom === 0
      ? `L ${x} ${y + s}`
      : `L ${x + d} ${y + s} C ${x + c} ${y + s} ${x + d} ${y + s + bottom * n} ${x + s * 0.5} ${y + s + bottom * n} C ${x + a} ${y + s + bottom * n} ${x + b} ${y + s} ${x + a} ${y + s} L ${x} ${y + s}`;

  // Left edge (bottom -> top)
  const leftSeg =
    left === 0
      ? `L ${x} ${y}`
      : `L ${x} ${y + d} C ${x} ${y + c} ${x - left * n} ${y + d} ${x - left * n} ${y + s * 0.5} C ${x - left * n} ${y + a} ${x} ${y + b} ${x} ${y + a} L ${x} ${y}`;

  return `M ${x} ${y} ${topSeg} ${rightSeg} ${bottomSeg} ${leftSeg} Z`;
}

const S = 56;
const COLORS = {
  blue: "#2C94D6",
  yellow: "#F6CA44",
  orange: "#F28E36",
  green: "#42B46A",
  coral: "#EB5D4F",
  teal: "#3DB4BF",
  cream: "#F4F6F8",
};

interface GridTile {
  col: number;
  row: number;
  fill: string;
}

// Left wing interlocking cluster (organic staggered inner edge)
const LEFT_TILES: GridTile[] = [
  { col: 0, row: 0, fill: COLORS.yellow },
  { col: 1, row: 0, fill: COLORS.cream },
  { col: 2, row: 0, fill: COLORS.blue },
  { col: 3, row: 0, fill: COLORS.teal },
  { col: 4, row: 0, fill: COLORS.orange },

  { col: 0, row: 1, fill: COLORS.blue },
  { col: 1, row: 1, fill: COLORS.coral },
  { col: 2, row: 1, fill: COLORS.green },
  { col: 3, row: 1, fill: COLORS.yellow },

  { col: 0, row: 2, fill: COLORS.coral },
  { col: 1, row: 2, fill: COLORS.teal },
  { col: 2, row: 2, fill: COLORS.orange },
  { col: 3, row: 2, fill: COLORS.blue },
  { col: 4, row: 2, fill: COLORS.green },
];

// Right wing interlocking cluster (mirrored organic staggered inner edge)
const RIGHT_TILES: GridTile[] = [
  { col: 0, row: 0, fill: COLORS.coral },
  { col: 1, row: 0, fill: COLORS.blue },
  { col: 2, row: 0, fill: COLORS.green },
  { col: 3, row: 0, fill: COLORS.yellow },
  { col: 4, row: 0, fill: COLORS.orange },

  { col: 1, row: 1, fill: COLORS.teal },
  { col: 2, row: 1, fill: COLORS.coral },
  { col: 3, row: 1, fill: COLORS.cream },
  { col: 4, row: 1, fill: COLORS.blue },

  { col: 0, row: 2, fill: COLORS.yellow },
  { col: 1, row: 2, fill: COLORS.orange },
  { col: 2, row: 2, fill: COLORS.blue },
  { col: 3, row: 2, fill: COLORS.green },
  { col: 4, row: 2, fill: COLORS.coral },
];

function getEdgeSign(col: number, row: number, side: "top" | "right" | "bottom" | "left") {
  // Deterministic alternating tab/socket parity so every shared edge interlocks cleanly
  const parity = (col + row) % 2 === 0 ? 1 : -1;
  if (side === "top") return row === 0 ? 0 : parity;
  if (side === "bottom") return -((col + row + 1) % 2 === 0 ? 1 : -1);
  if (side === "left") return col === 0 ? 0 : -parity;
  return (col + 1 + row) % 2 === 0 ? 1 : -1;
}

export default function MastheadPuzzleArt() {
  const rightOffsetX = 1440 - 5 * S;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 168"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      {/* Left interlocked 2D puzzle wing */}
      <g>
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
            <path
              key={`L-${t.col}-${t.row}`}
              d={d}
              fill={t.fill}
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          );
        })}

        {/* Detached playful 2D pieces drifting inward on the left */}
        <g transform="translate(318 22) rotate(14)">
          <path
            d={buildTilePath(0, 0, 44, 1, -1, 1, -1)}
            fill={COLORS.blue}
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
        </g>
        <g transform="translate(274 72) rotate(-11)">
          <path
            d={buildTilePath(0, 0, 44, -1, 1, -1, 1)}
            fill={COLORS.orange}
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
        </g>
        <g transform="translate(348 104) rotate(8)">
          <path
            d={buildTilePath(0, 0, 40, 1, 1, -1, -1)}
            fill={COLORS.teal}
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
        </g>
      </g>

      {/* Right interlocked 2D puzzle wing */}
      <g>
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
            <path
              key={`R-${t.col}-${t.row}`}
              d={d}
              fill={t.fill}
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          );
        })}

        {/* Detached playful 2D pieces drifting inward on the right */}
        <g transform="translate(1072 24) rotate(-15)">
          <path
            d={buildTilePath(0, 0, 44, 1, -1, 1, -1)}
            fill={COLORS.blue}
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
        </g>
        <g transform="translate(1118 68) rotate(12)">
          <path
            d={buildTilePath(0, 0, 44, -1, 1, -1, 1)}
            fill={COLORS.green}
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
        </g>
        <g transform="translate(1056 106) rotate(-9)">
          <path
            d={buildTilePath(0, 0, 40, -1, -1, 1, 1)}
            fill={COLORS.coral}
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
        </g>
      </g>
    </svg>
  );
}
