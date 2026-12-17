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
 * Two adjacent tiles sharing an edge with opposite `dir` interlock with 0.00px gap.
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
  const nx = dy * dir;
  const ny = -dx * dir;

  const pt = (t: number, n: number) =>
    `${(x1 + dx * t + nx * n).toFixed(2)} ${(y1 + dy * t + ny * n).toFixed(2)}`;

  // Sleek, authentic classic die-cut jigsaw profile:
  // smooth shoulder sweep -> clean balanced neck -> crisp circular round tab
  return [
    `C ${pt(0.22, -0.015)}, ${pt(0.35, -0.025)}, ${pt(0.4, 0.02)}`,
    `C ${pt(0.43, 0.05)}, ${pt(0.39, 0.095)}, ${pt(0.37, 0.145)}`,
    `C ${pt(0.35, 0.205)}, ${pt(0.405, 0.255)}, ${pt(0.5, 0.255)}`,
    `C ${pt(0.595, 0.255)}, ${pt(0.65, 0.205)}, ${pt(0.63, 0.145)}`,
    `C ${pt(0.61, 0.095)}, ${pt(0.57, 0.05)}, ${pt(0.6, 0.02)}`,
    `C ${pt(0.65, -0.025)}, ${pt(0.78, -0.015)}, ${pt(1.0, 0.0)}`,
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

// Lighter, organic, asymmetric LEFT cluster (11 connected pieces — no rigid symmetry)
// Row 0: 4 pieces | Row 1: 5 pieces | Row 2: 2 pieces
const LEFT_GRID: TileSpec[] = [
  // Row 0
  { row: 0, col: 0, color: "orange" },
  { row: 0, col: 1, color: "sky" },
  { row: 0, col: 2, color: "green" },
  { row: 0, col: 3, color: "amber" },
  // Row 1
  { row: 1, col: 0, color: "blue" },
  { row: 1, col: 1, color: "crimson" },
  { row: 1, col: 2, color: "teal" },
  { row: 1, col: 3, color: "orange" },
  { row: 1, col: 4, color: "blue" },
  // Row 2
  { row: 2, col: 0, color: "teal" },
  { row: 2, col: 1, color: "amber" },
];

// Intentionally DIFFERENT, uncoordinated organic RIGHT cluster (12 connected pieces)
// Row 0: 4 pieces | Row 1: 3 pieces (inward notch!) | Row 2: 5 pieces
const RIGHT_GRID: TileSpec[] = [
  // Row 0 (cols counted inward from right screen edge)
  { row: 0, col: 0, color: "teal" },
  { row: 0, col: 1, color: "amber" },
  { row: 0, col: 2, color: "blue" },
  { row: 0, col: 3, color: "crimson" },
  // Row 1 (steps back for an organic puzzle-in-progress notch)
  { row: 1, col: 0, color: "orange" },
  { row: 1, col: 1, color: "green" },
  { row: 1, col: 2, color: "sky" },
  // Row 2 (extends playfully further inward along the bottom)
  { row: 2, col: 0, color: "blue" },
  { row: 2, col: 1, color: "crimson" },
  { row: 2, col: 2, color: "amber" },
  { row: 2, col: 3, color: "teal" },
  { row: 2, col: 4, color: "green" },
];

const S = 60;
const X0 = -6;
const Y0 = -6;

// Independent irregular edge-sign maps so Left and Right feel organic & uncoordinated
const LEFT_RIGHT_EDGES: Record<string, -1 | 1> = {
  "0,0": 1, "0,1": 1, "0,2": -1, "0,3": 1,
  "1,0": -1, "1,1": 1, "1,2": 1, "1,3": -1, "1,4": 1,
  "2,0": 1, "2,1": -1,
};

const LEFT_BOTTOM_EDGES: Record<string, -1 | 1> = {
  "0,0": -1, "0,1": 1, "0,2": -1, "0,3": 1,
  "1,0": 1, "1,1": -1, "1,2": 1, "1,3": -1, "1,4": 1,
};

const RIGHT_RIGHT_EDGES: Record<string, -1 | 1> = {
  "0,0": -1, "0,1": 1, "0,2": 1, "0,3": -1,
  "1,0": 1, "1,1": -1, "1,2": 1,
  "2,0": -1, "2,1": 1, "2,2": -1, "2,3": 1, "2,4": 1,
};

const RIGHT_BOTTOM_EDGES: Record<string, -1 | 1> = {
  "0,0": 1, "0,1": -1, "0,2": 1, "0,3": -1,
  "1,0": -1, "1,1": 1, "1,2": -1,
};

function renderWingPaths(
  grid: TileSpec[],
  rightMap: Record<string, -1 | 1>,
  bottomMap: Record<string, -1 | 1>
) {
  const present = new Set(grid.map((t) => `${t.row},${t.col}`));

  return grid.map((tile) => {
    const { row, col } = tile;
    const x = X0 + col * S;
    const y = Y0 + row * S;

    // Top edge: match neighbor above if present, flat at top screen bleed, otherwise organic tab/socket
    let top: -1 | 0 | 1;
    if (row === 0) {
      top = 0;
    } else if (present.has(`${row - 1},${col}`)) {
      top = (-(bottomMap[`${row - 1},${col}`] ?? 1)) as -1 | 1;
    } else {
      top = (row + col) % 2 === 0 ? 1 : -1;
    }

    // Bottom edge: flat at bottom screen bleed, otherwise use bottomMap (shared with neighbor below if present)
    let bottom: -1 | 0 | 1;
    if (row === 2) {
      bottom = 0;
    } else {
      bottom = bottomMap[`${row},${col}`] ?? ((row + col) % 2 === 0 ? -1 : 1);
    }

    // Left edge: flat at outer screen edge, otherwise opposite of neighbor to the left
    const left: -1 | 0 | 1 =
      col === 0 ? 0 : ((-(rightMap[`${row},${col - 1}`] ?? 1)) as -1 | 1);

    // Right edge: use rightMap (shared with neighbor to the right if present, or open inner edge)
    const right: -1 | 0 | 1 = rightMap[`${row},${col}`] ?? 1;

    const d = buildTilePath(x, y, S, top, right, bottom, left);
    return { ...tile, d };
  });
}

const LEFT_PATHS = renderWingPaths(LEFT_GRID, LEFT_RIGHT_EDGES, LEFT_BOTTOM_EDGES);
const RIGHT_PATHS = renderWingPaths(RIGHT_GRID, RIGHT_RIGHT_EDGES, RIGHT_BOTTOM_EDGES);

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
      {/* Left wing — lighter, asymmetric 11-piece interlocked puzzle cluster */}
      <svg
        viewBox="0 0 385 168"
        preserveAspectRatio="xMinYMid slice"
        className="absolute left-0 top-0 h-full w-[30vw] max-w-[385px] min-w-[190px]"
      >
        <PuzzleDefs prefix="at-puz-l" />
        <g filter="url(#at-puz-l-shadow)">
          {LEFT_PATHS.map((tile) => (
            <path
              key={`L-rim-${tile.row}-${tile.col}`}
              d={tile.d}
              fill="#FFFFFF"
              stroke="#FFFFFF"
              strokeWidth="4.6"
              strokeLinejoin="round"
            />
          ))}
        </g>
        <g>
          {LEFT_PATHS.map((tile) => (
            <path
              key={`L-${tile.row}-${tile.col}`}
              d={tile.d}
              fill={`url(#at-puz-l-${tile.color})`}
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          ))}
        </g>
      </svg>

      {/* Right wing — lighter, independently shaped 12-piece interlocked cluster */}
      <svg
        viewBox="0 0 385 168"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute right-0 top-0 h-full w-[30vw] max-w-[385px] min-w-[190px]"
      >
        <PuzzleDefs prefix="at-puz-r" />
        <g transform="translate(385 0) scale(-1 1)">
          <g filter="url(#at-puz-r-shadow)">
            {RIGHT_PATHS.map((tile) => (
              <path
                key={`R-rim-${tile.row}-${tile.col}`}
                d={tile.d}
                fill="#FFFFFF"
                stroke="#FFFFFF"
                strokeWidth="4.6"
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
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
