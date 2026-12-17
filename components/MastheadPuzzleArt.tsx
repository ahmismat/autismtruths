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

  // Sleek, authentic classic die-cut jigsaw profile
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

interface FloatingPieceSpec {
  id: string;
  cx: number;
  cy: number;
  rotate: number;
  scale: number;
  color: ColorKey;
  edges: [-1 | 1, -1 | 1, -1 | 1, -1 | 1]; // top, right, bottom, left
}

// Fuller yet still asymmetric LEFT connected cluster (13 pieces)
// Row 0: 5 pieces | Row 1: 5 pieces | Row 2: 3 pieces
const LEFT_GRID: TileSpec[] = [
  // Row 0
  { row: 0, col: 0, color: "orange" },
  { row: 0, col: 1, color: "sky" },
  { row: 0, col: 2, color: "green" },
  { row: 0, col: 3, color: "amber" },
  { row: 0, col: 4, color: "teal" },
  // Row 1
  { row: 1, col: 0, color: "blue" },
  { row: 1, col: 1, color: "crimson" },
  { row: 1, col: 2, color: "teal" },
  { row: 1, col: 3, color: "orange" },
  { row: 1, col: 4, color: "blue" },
  // Row 2
  { row: 2, col: 0, color: "teal" },
  { row: 2, col: 1, color: "amber" },
  { row: 2, col: 2, color: "green" },
];

// Playful flying pieces drifting organically off the LEFT wing
const LEFT_FLOATING: FloatingPieceSpec[] = [
  { id: "lf-1", cx: 242, cy: 138, rotate: -19, scale: 0.84, color: "crimson", edges: [1, -1, 1, -1] },
  { id: "lf-2", cx: 344, cy: 36, rotate: 22, scale: 0.78, color: "orange", edges: [1, 1, -1, -1] },
  { id: "lf-3", cx: 368, cy: 102, rotate: -14, scale: 0.82, color: "sky", edges: [-1, 1, -1, 1] },
  { id: "lf-4", cx: 422, cy: 56, rotate: 28, scale: 0.68, color: "green", edges: [1, -1, -1, 1] },
];

// Independently shaped, uncoordinated RIGHT connected cluster (13 pieces)
// Row 0: 5 pieces | Row 1: 3 pieces (playful notch!) | Row 2: 5 pieces
const RIGHT_GRID: TileSpec[] = [
  // Row 0 (cols counted inward from right edge)
  { row: 0, col: 0, color: "teal" },
  { row: 0, col: 1, color: "amber" },
  { row: 0, col: 2, color: "blue" },
  { row: 0, col: 3, color: "crimson" },
  { row: 0, col: 4, color: "sky" },
  // Row 1 (inward notch where a piece pops out)
  { row: 1, col: 0, color: "orange" },
  { row: 1, col: 1, color: "green" },
  { row: 1, col: 2, color: "sky" },
  // Row 2
  { row: 2, col: 0, color: "blue" },
  { row: 2, col: 1, color: "crimson" },
  { row: 2, col: 2, color: "amber" },
  { row: 2, col: 3, color: "teal" },
  { row: 2, col: 4, color: "green" },
];

// Playful flying pieces drifting organically off the RIGHT wing (non-mirrored!)
const RIGHT_FLOATING: FloatingPieceSpec[] = [
  { id: "rf-1", cx: 234, cy: 84, rotate: 16, scale: 0.85, color: "orange", edges: [1, -1, 1, -1] },
  { id: "rf-2", cx: 348, cy: 48, rotate: -23, scale: 0.78, color: "blue", edges: [-1, 1, 1, -1] },
  { id: "rf-3", cx: 360, cy: 122, rotate: 20, scale: 0.8, color: "crimson", edges: [1, 1, -1, -1] },
  { id: "rf-4", cx: 416, cy: 82, rotate: -13, scale: 0.68, color: "amber", edges: [1, -1, -1, 1] },
];

const S = 60;
const X0 = -6;
const Y0 = -6;

const LEFT_RIGHT_EDGES: Record<string, -1 | 1> = {
  "0,0": 1, "0,1": 1, "0,2": -1, "0,3": 1, "0,4": -1,
  "1,0": -1, "1,1": 1, "1,2": 1, "1,3": -1, "1,4": 1,
  "2,0": 1, "2,1": -1, "2,2": 1,
};

const LEFT_BOTTOM_EDGES: Record<string, -1 | 1> = {
  "0,0": -1, "0,1": 1, "0,2": -1, "0,3": 1, "0,4": -1,
  "1,0": 1, "1,1": -1, "1,2": 1, "1,3": -1, "1,4": 1,
};

const RIGHT_RIGHT_EDGES: Record<string, -1 | 1> = {
  "0,0": -1, "0,1": 1, "0,2": 1, "0,3": -1, "0,4": 1,
  "1,0": 1, "1,1": -1, "1,2": 1,
  "2,0": -1, "2,1": 1, "2,2": -1, "2,3": 1, "2,4": -1,
};

const RIGHT_BOTTOM_EDGES: Record<string, -1 | 1> = {
  "0,0": 1, "0,1": -1, "0,2": 1, "0,3": -1, "0,4": 1,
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

    let top: -1 | 0 | 1;
    if (row === 0) {
      top = 0;
    } else if (present.has(`${row - 1},${col}`)) {
      top = (-(bottomMap[`${row - 1},${col}`] ?? 1)) as -1 | 1;
    } else {
      top = (row + col) % 2 === 0 ? 1 : -1;
    }

    let bottom: -1 | 0 | 1;
    if (row === 2) {
      bottom = 0;
    } else {
      bottom = bottomMap[`${row},${col}`] ?? ((row + col) % 2 === 0 ? -1 : 1);
    }

    const left: -1 | 0 | 1 =
      col === 0 ? 0 : ((-(rightMap[`${row},${col - 1}`] ?? 1)) as -1 | 1);

    const right: -1 | 0 | 1 = rightMap[`${row},${col}`] ?? 1;

    const d = buildTilePath(x, y, S, top, right, bottom, left);
    return { ...tile, d };
  });
}

function renderFloatingPaths(pieces: FloatingPieceSpec[]) {
  return pieces.map((p) => {
    const [top, right, bottom, left] = p.edges;
    const d = buildTilePath(-S / 2, -S / 2, S, top, right, bottom, left);
    return { ...p, d };
  });
}

const LEFT_PATHS = renderWingPaths(LEFT_GRID, LEFT_RIGHT_EDGES, LEFT_BOTTOM_EDGES);
const RIGHT_PATHS = renderWingPaths(RIGHT_GRID, RIGHT_RIGHT_EDGES, RIGHT_BOTTOM_EDGES);
const LEFT_FLOAT_PATHS = renderFloatingPaths(LEFT_FLOATING);
const RIGHT_FLOAT_PATHS = renderFloatingPaths(RIGHT_FLOATING);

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
      <filter id={`${prefix}-shadow`} x="-14%" y="-14%" width="132%" height="132%">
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
      {/* Left wing — 13-piece interlocked cluster + 4 flying pieces */}
      <svg
        viewBox="0 0 465 168"
        preserveAspectRatio="xMinYMid slice"
        className="absolute left-0 top-0 h-full w-[35vw] max-w-[465px] min-w-[200px]"
      >
        <PuzzleDefs prefix="at-puz-l" />
        {/* Connected cluster outer sticker rim + shadow */}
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
        {/* Connected cluster glossy tiles */}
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
        {/* Playful flying pieces drifting inward */}
        {LEFT_FLOAT_PATHS.map((p) => (
          <g
            key={p.id}
            transform={`translate(${p.cx} ${p.cy}) rotate(${p.rotate}) scale(${p.scale})`}
            filter="url(#at-puz-l-shadow)"
          >
            <path
              d={p.d}
              fill={`url(#at-puz-l-${p.color})`}
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinejoin="round"
            />
          </g>
        ))}
      </svg>

      {/* Right wing — independently shaped 13-piece cluster + 4 flying pieces */}
      <svg
        viewBox="0 0 465 168"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute right-0 top-0 h-full w-[35vw] max-w-[465px] min-w-[200px]"
      >
        <PuzzleDefs prefix="at-puz-r" />
        <g transform="translate(465 0) scale(-1 1)">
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
          {RIGHT_FLOAT_PATHS.map((p) => (
            <g
              key={p.id}
              transform={`translate(${p.cx} ${p.cy}) rotate(${p.rotate}) scale(${p.scale})`}
              filter="url(#at-puz-r-shadow)"
            >
              <path
                d={p.d}
                fill={`url(#at-puz-r-${p.color})`}
                stroke="#FFFFFF"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
