import React from "react";

// Exact person-shaped puzzle piece silhouette from the AutismTruths logo
// Rotated horizontally (90deg left wing / -90deg right wing) so pieces interlock cleanly left-to-right
// with crisp white border + subtle 3D glossy depth matching the logo emblem!
const LOGO_PUZZLE_PATH =
  "M28.4 17.6C28.4 14.8 25.4 12.2 25.4 8.6C25.4 4.8 28.3 2.2 32 2.2C35.7 2.2 38.6 4.8 38.6 8.6C38.6 12.2 35.6 14.8 35.6 17.6H48.2C50.6 17.6 52.4 19.4 52.4 21.8V30.4C52.4 32.5 50.4 34 48.4 33.2C46.8 32.6 44.8 32.8 43.2 34C40.7 35.9 40.7 39.7 43.2 41.6C44.8 42.8 46.8 43 48.4 42.4C50.4 41.6 52.4 43.1 52.4 45.2V54.8C52.4 57.2 50.6 59 48.2 59H38.6C36.4 59 34.9 57.1 35.6 55C36.3 52.9 35.2 49.8 32 49.8C28.8 49.8 27.7 52.9 28.4 55C29.1 57.1 27.6 59 25.4 59H15.8C13.4 59 11.6 57.2 11.6 54.8V45.2C11.6 43.1 13.6 41.6 15.6 42.4C17.2 43 19.2 42.8 20.8 41.6C23.3 39.7 23.3 35.9 20.8 34C19.2 32.8 17.2 32.6 15.6 33.2C13.6 34 11.6 32.5 11.6 30.4V21.8C11.6 19.4 13.4 17.6 15.8 17.6H28.4Z";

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

const DX = 41.4; // exact horizontal interlocking when rotated 90deg
const DY = 41.2; // exact vertical flush shoulder connection when rotated 90deg

interface Tile {
  col: number;
  row: number;
  fill: string;
}

const LEFT_MOSAIC: Tile[] = [
  { col: 0, row: 0, fill: PALETTE.orange },
  { col: 1, row: 0, fill: PALETTE.sky },
  { col: 2, row: 0, fill: PALETTE.blue },
  { col: 4, row: 0, fill: PALETTE.teal },
  { col: 5, row: 0, fill: PALETTE.amber },
  { col: 6, row: 0, fill: PALETTE.green },

  { col: 0, row: 1, fill: PALETTE.blue },
  { col: 1, row: 1, fill: PALETTE.lime },
  { col: 2, row: 1, fill: PALETTE.crimson },
  { col: 3, row: 1, fill: PALETTE.orange },
  { col: 4, row: 1, fill: PALETTE.sky },

  { col: 0, row: 2, fill: PALETTE.teal },
  { col: 2, row: 2, fill: PALETTE.amber },
  { col: 3, row: 2, fill: PALETTE.green },
  { col: 4, row: 2, fill: PALETTE.blue },

  { col: 0, row: 3, fill: PALETTE.crimson },
  { col: 1, row: 3, fill: PALETTE.orange },
  { col: 2, row: 3, fill: PALETTE.sky },
];

const RIGHT_MOSAIC: Tile[] = [
  { col: 4, row: 0, fill: PALETTE.green },
  { col: 6, row: 0, fill: PALETTE.crimson },

  { col: 2, row: 1, fill: PALETTE.amber },
  { col: 3, row: 1, fill: PALETTE.teal },
  { col: 4, row: 1, fill: PALETTE.sky },
  { col: 5, row: 1, fill: PALETTE.orange },
  { col: 6, row: 1, fill: PALETTE.blue },

  { col: 1, row: 2, fill: PALETTE.blue },
  { col: 2, row: 2, fill: PALETTE.lime },
  { col: 4, row: 2, fill: PALETTE.crimson },
  { col: 5, row: 2, fill: PALETTE.teal },
  { col: 6, row: 2, fill: PALETTE.amber },

  { col: 0, row: 3, fill: PALETTE.sky },
  { col: 1, row: 3, fill: PALETTE.orange },
  { col: 2, row: 3, fill: PALETTE.teal },
  { col: 3, row: 3, fill: PALETTE.blue },
  { col: 4, row: 3, fill: PALETTE.green },
  { col: 5, row: 3, fill: PALETTE.amber },
  { col: 6, row: 3, fill: PALETTE.crimson },
];

interface LoosePiece {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  fill: string;
}

const LOOSE_PIECES: LoosePiece[] = [
  { x: 326, y: 12, scale: 0.9, rotate: 104, fill: PALETTE.blue },
  { x: 274, y: 94, scale: 0.92, rotate: 77, fill: PALETTE.orange },
  { x: 382, y: 76, scale: 0.8, rotate: 99, fill: PALETTE.teal },

  { x: 1170, y: 8, scale: 0.9, rotate: -104, fill: PALETTE.sky },
  { x: 1066, y: 18, scale: 0.88, rotate: -77, fill: PALETTE.green },
  { x: 1084, y: 96, scale: 0.86, rotate: -101, fill: PALETTE.crimson },
  { x: 1002, y: 62, scale: 0.8, rotate: -80, fill: PALETTE.amber },
];

export default function MastheadPuzzleArt() {
  const rightStartX = 1440 - 7 * DX - 12;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 168"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      <defs>
        <filter id="at-logo-3d-shadow" x="-18%" y="-18%" width="136%" height="140%">
          <feDropShadow dx="0" dy="2.4" stdDeviation="2.2" floodColor="#182B3A" floodOpacity="0.2" />
        </filter>
        <radialGradient id="at-logo-3d-gloss" cx="38%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="48%" stopColor="#FFFFFF" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.14" />
        </radialGradient>
      </defs>

      {/* Left connected 3D logo-puzzle mosaic (rotated horizontally 90deg) */}
      <g filter="url(#at-logo-3d-shadow)">
        {LEFT_MOSAIC.map((t) => (
          <g
            key={`L-${t.col}-${t.row}`}
            transform={`translate(${-10 + t.col * DX} ${-14 + t.row * DY}) rotate(90 32 32)`}
          >
            <path
              d={LOGO_PUZZLE_PATH}
              fill={t.fill}
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d={LOGO_PUZZLE_PATH} fill="url(#at-logo-3d-gloss)" />
          </g>
        ))}
      </g>

      {/* Right connected 3D logo-puzzle mosaic (rotated horizontally -90deg) */}
      <g filter="url(#at-logo-3d-shadow)">
        {RIGHT_MOSAIC.map((t) => (
          <g
            key={`R-${t.col}-${t.row}`}
            transform={`translate(${rightStartX + t.col * DX} ${-14 + t.row * DY}) rotate(-90 32 32)`}
          >
            <path
              d={LOGO_PUZZLE_PATH}
              fill={t.fill}
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d={LOGO_PUZZLE_PATH} fill="url(#at-logo-3d-gloss)" />
          </g>
        ))}
      </g>

      {/* Playful detached 3D logo-puzzle pieces */}
      <g filter="url(#at-logo-3d-shadow)">
        {LOOSE_PIECES.map((p, idx) => (
          <g
            key={`loose-${idx}`}
            transform={`translate(${p.x} ${p.y}) rotate(${p.rotate} 32 32) scale(${p.scale})`}
          >
            <path
              d={LOGO_PUZZLE_PATH}
              fill={p.fill}
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d={LOGO_PUZZLE_PATH} fill="url(#at-logo-3d-gloss)" />
          </g>
        ))}
      </g>
    </svg>
  );
}
