import React from "react";

type ColorKey = "crimson" | "orange" | "amber" | "green" | "teal" | "blue" | "sky";

// Unified vibrant palette color-matched to the glossy 3D AutismTruths emblem (zero gray)
const GRADIENTS: Record<
  ColorKey,
  { highlight: string; mid: string; rim: string }
> = {
  crimson: { highlight: "#F45C56", mid: "#D9433E", rim: "#B52D29" },
  orange: { highlight: "#FF9A47", mid: "#F07C24", rim: "#C95D10" },
  amber: { highlight: "#FFD06B", mid: "#F9AE3B", rim: "#D4881A" },
  green: { highlight: "#58C86A", mid: "#2EA043", rim: "#1F7A30" },
  teal: { highlight: "#2EC7C7", mid: "#00A6A6", rim: "#007E7E" },
  blue: { highlight: "#2CA4E2", mid: "#0086C9", rim: "#006399" },
  sky: { highlight: "#6BCEFA", mid: "#3EB5EC", rim: "#1E90CA" },
};

/**
 * Generates one mathematically symmetric jigsaw edge from (x1, y1) to (x2, y2).
 * `dir`: +1 = outward tab (to the left of travel vector), -1 = inward socket, 0 = flat.
 * Because the Bézier control points are symmetric under t -> 1 - t, two neighboring
 * tiles sharing an edge with opposite `dir` interlock with 0.00px gap and 0.00px overlap.
 * Proportions match the chunky rounded-knob profile of `autismtruths-emblem-hd.png`.
 */
function edgePath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  dir: -1 | 0 | 1
): string {
  if (dir === 0) {
    return `L ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }

  const dx = x2 - x1;
  const dy = y2 - y1;
  // Unit normal pointing outward (left of travel direction in SVG y-down coords: (dy, -dx))
  const nx = dy * dir;
  const ny = -dx * dir;

  const pt = (t: number, n: number) =>
    `${(x1 + dx * t + nx * n).toFixed(2)} ${(y1 + dy * t + ny * n).toFixed(2)}`;

  // Classic plump rounded-knob jigsaw silhouette matching autismtruths-emblem-hd.png:
  // shoulder -> pinched neck -> wide circular head -> pinched neck -> shoulder
  return [
    `C ${pt(0.18, -0.015)}, ${pt(0.32, -0.02)}, ${pt(0.38, 0.02)}`,
    `C ${pt(0.43, 0.055)}, ${pt(0.41, 0.11)}, ${pt(0.37, 0.165)}`,
    `C ${pt(0.33, 0.225)}, ${pt(0.38, 0.29)}, ${pt(0.5, 0.29)}`,
    `C ${pt(0.62, 0.29)}, ${pt(0.67, 0.225)}, ${pt(0.63, 0.165)}`,
    `C ${pt(0.59, 0.11)}, ${pt(0.57, 0.055)}, ${pt(0.62, 0.02)}`,
    `C ${pt(0.68, -0.02)}, ${pt(0.82, -0.015)}, ${pt(1.0, 0.0)}`,
  ].join(" ");
}

function buildTilePath(
  x: number,
  y: number,
  s: number,
  top: -1 | 0 | 1,
  right: -1 | 0 | 1,
  bottom: -1 | 0 | 1,
  left: -1 | 0 | 1
): string {
  return [
    `M ${x.toFixed(2)} ${y.toFixed(2)}`,
    edgePath(x, y, x + s, y, top),
    edgePath(x + s, y, x + s, y + s, right),
    edgePath(x + s, y + s, x, y + s, bottom),
    edgePath(x, y + s, x, y, left),
    "Z",
  ].join(" ");
}

interface TileSpec {
  row: number;
  col: number;
  color: ColorKey;
}

// 19 fully 4-connected tiles per wing (Row 0: 6, Row 1: 7, Row 2: 6)
// Every single tile interlocks flush with all of its neighbors — zero disconnected pieces.
// Adjacent colors are strictly distinct so every interlocking tab/socket reads crisply.
const LEFT_GRID: TileSpec[] = [
  // Row 0 (cols 0..5)
  { row: 0, col: 0, color: "orange" },
  { row: 0, col: 1, color: "sky" },
  { row: 0, col: 2, color: "blue" },
  { row: 0, col: 3, color: "teal" },
  { row: 0, col: 4, color: "amber" },
  { row: 0, col: 5, color: "green" },
  // Row 1 (cols 0..6 — extends 1 piece further inward for graceful tapered inner edge)
  { row: 1, col: 0, color: "blue" },
  { row: 1, col: 1, color: "green" },
  { row: 1, col: 2, color: "crimson" },
  { row: 1, col: 3, color: "orange" },
  { row: 1, col: 4, color: "sky" },
  { row: 1, col: 5, color: "teal" },
  { row: 1, col: 6, color: "blue" },
  // Row 2 (cols 0..5)
  { row: 2, col: 0, color: "teal" },
  { row: 2, col: 1, color: "amber" },
  { row: 2, col: 2, color: "green" },
  { row: 2, col: 3, color: "blue" },
  { row: 2, col: 4, color: "crimson" },
  { row: 2, col: 5, color: "orange" },
];

// Exact structural mirror for the Right wing with balanced distinct adjacent colors
const RIGHT_GRID: TileSpec[] = [
  // Row 0 (cols 0..5 from right edge inward)
  { row: 0, col: 0, color: "crimson" },
  { row: 0, col: 1, color: "green" },
  { row: 0, col: 2, color: "sky" },
  { row: 0, col: 3, color: "amber" },
  { row: 0, col: 4, color: "blue" },
  { row: 0, col: 5, color: "orange" },
  // Row 1 (cols 0..6 from right edge inward)
  { row: 1, col: 0, color: "blue" },
  { row: 1, col: 1, color: "orange" },
  { row: 1, col: 2, color: "teal" },
  { row: 1, col: 3, color: "green" },
  { row: 1, col: 4, color: "crimson" },
  { row: 1, col: 5, color: "sky" },
  { row: 1, col: 6, color: "teal" },
  // Row 2 (cols 0..5 from right edge inward)
  { row: 2, col: 0, color: "amber" },
  { row: 2, col: 1, color: "teal" },
  { row: 2, col: 2, color: "blue" },
  { row: 2, col: 3, color: "sky" },
  { row: 2, col: 4, color: "green" },
  { row: 2, col: 5, color: "crimson" },
];

const S = 60; // Tile size in SVG units (3 rows = 180px)
const X0 = -6; // Bleed slightly past outer screen edge
const Y0 = -6; // Bleed slightly past top/bottom fade

// Shared vertical seam signs between (row, col) and (row, col+1):
// +1 => right edge of (row, col) has outward tab; left edge of (row, col+1) has matching socket.
const RIGHT_EDGE_SIGN: Record<string, -1 | 1> = {
  "0,0": 1, "0,1": -1, "0,2": 1, "0,3": -1, "0,4": 1, "0,5": 1,
  "1,0": -1, "1,1": 1, "1,2": -1, "1,3": 1, "1,4": -1, "1,5": 1, "1,6": 1,
  "2,0": 1, "2,1": -1, "2,2": 1, "2,3": -1, "2,4": 1, "2,5": 1,
};

// Shared horizontal seam signs between (row, col) and (row+1, col):
// +1 => bottom edge of (row, col) has outward tab; top edge of (row+1, col) has matching socket.
const BOTTOM_EDGE_SIGN: Record<string, -1 | 1> = {
  "0,0": 1, "0,1": -1, "0,2": 1, "0,3": -1, "0,4": 1, "0,5": -1,
  "1,0": -1, "1,1": 1, "1,2": -1, "1,3": 1, "1,4": -1, "1,5": 1, "1,6": -1,
};

function getTileEdges(row: number, col: number): {
  top: -1 | 0 | 1;
  right: -1 | 0 | 1;
  bottom: -1 | 0 | 1;
  left: -1 | 0 | 1;
} {
  // Top edge: opposite of neighbor above's bottom edge; exposed top edges get gentle alternating tabs/sockets
  let top: -1 | 0 | 1;
  if (row === 0) {
    top = 0; // clipped cleanly at top fade
  } else if (row === 1 && col === 6) {
    top = 1; // exposed top of the protruding center-row piece
  } else {
    top = (-(BOTTOM_EDGE_SIGN[`${row - 1},${col}`] ?? 1)) as -1 | 1;
  }

  // Bottom edge
  let bottom: -1 | 0 | 1;
  if (row === 2) {
    bottom = 0; // clipped cleanly at bottom fade
  } else if (row === 1 && col === 6) {
    bottom = -1; // exposed bottom of the protruding center-row piece
  } else {
    bottom = BOTTOM_EDGE_SIGN[`${row},${col}`] ?? 1;
  }

  // Left edge: opposite of neighbor to the left's right edge
  const left: -1 | 0 | 1 =
    col === 0 ? 0 : ((-(RIGHT_EDGE_SIGN[`${row},${col - 1}`] ?? 1)) as -1 | 1);

  // Right edge
  const right: -1 | 0 | 1 = RIGHT_EDGE_SIGN[`${row},${col}`] ?? 1;

  return { top, right, bottom, left };
}

function renderWingPaths(grid: TileSpec[]) {
  return grid.map((tile) => {
    const x = X0 + tile.col * S;
    const y = Y0 + tile.row * S;
    const { top, right, bottom, left } = getTileEdges(tile.row, tile.col);
    const d = buildTilePath(x, y, S, top, right, bottom, left);
    return { ...tile, d };
  });
}

const LEFT_PATHS = renderWingPaths(LEFT_GRID);
const RIGHT_PATHS = renderWingPaths(RIGHT_GRID);

function PuzzleDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      {(Object.keys(GRADIENTS) as ColorKey[]).map((key) => {
        const g = GRADIENTS[key];
        return (
          <radialGradient
            key={key}
            id={`${prefix}-${key}`}
            cx="36%"
            cy="30%"
            r="72%"
            fx="32%"
            fy="26%"
          >
            <stop offset="0%" stopColor={g.highlight} />
            <stop offset="58%" stopColor={g.mid} />
            <stop offset="100%" stopColor={g.rim} />
          </radialGradient>
        );
      })}
      {/* Soft 3D sticker shadow matching autismtruths-emblem-hd.png */}
      <filter id={`${prefix}-shadow`} x="-8%" y="-8%" width="120%" height="120%">
        <feDropShadow
          dx="0"
          dy="2.5"
          stdDeviation="2.2"
          floodColor="#1B2A3A"
          floodOpacity="0.22"
        />
      </filter>
    </defs>
  );
}

export default function MastheadPuzzleArt() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Left wing — 19 seamlessly interlocked glossy white-bordered puzzle pieces */}
      <svg
        viewBox="0 0 445 168"
        preserveAspectRatio="xMinYMid slice"
        className="absolute left-0 top-0 h-full w-[34vw] max-w-[445px] min-w-[210px]"
      >
        <PuzzleDefs prefix="at-puz-l" />
        {/* Outer cool-white sticker rim + soft drop shadow behind the entire connected wing */}
        <g filter="url(#at-puz-l-shadow)">
          {LEFT_PATHS.map((tile) => (
            <path
              key={`L-rim-${tile.row}-${tile.col}`}
              d={tile.d}
              fill="#FFFFFF"
              stroke="#FFFFFF"
              strokeWidth="5.5"
              strokeLinejoin="round"
            />
          ))}
        </g>
        {/* Glossy 3D pillow-shaded interlocked tiles with crisp white seams */}
        <g>
          {LEFT_PATHS.map((tile) => (
            <path
              key={`L-${tile.row}-${tile.col}`}
              d={tile.d}
              fill={`url(#at-puz-l-${tile.color})`}
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          ))}
        </g>
      </svg>

      {/* Right wing — exact symmetrical mirror of 19 seamlessly interlocked pieces */}
      <svg
        viewBox="0 0 445 168"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute right-0 top-0 h-full w-[34vw] max-w-[445px] min-w-[210px]"
      >
        <PuzzleDefs prefix="at-puz-r" />
        <g transform="translate(445 0) scale(-1 1)">
          <g filter="url(#at-puz-r-shadow)">
            {RIGHT_PATHS.map((tile) => (
              <path
                key={`R-rim-${tile.row}-${tile.col}`}
                d={tile.d}
                fill="#FFFFFF"
                stroke="#FFFFFF"
                strokeWidth="5.5"
                strokeLinejoin="round"
              />
            ))}
          </g>
          <g>
            {RIGHT_PATHS.map((tile) => (
              <path
                key={`R-${tile.row}-${tile.col}`}
                d={tile.d}
                fill={`url(#at-puz-r-${tile.color})`}
                stroke="#FFFFFF"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
