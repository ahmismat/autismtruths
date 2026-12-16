import React from "react";

// Exact person-shaped puzzle piece silhouette copied directly from the AutismTruths logo emblem
const LOGO_PUZZLE_PATH =
  "M28.4 17.6C28.4 14.8 25.4 12.2 25.4 8.6C25.4 4.8 28.3 2.2 32 2.2C35.7 2.2 38.6 4.8 38.6 8.6C38.6 12.2 35.6 14.8 35.6 17.6H48.2C50.6 17.6 52.4 19.4 52.4 21.8V30.4C52.4 32.5 50.4 34 48.4 33.2C46.8 32.6 44.8 32.8 43.2 34C40.7 35.9 40.7 39.7 43.2 41.6C44.8 42.8 46.8 43 48.4 42.4C50.4 41.6 52.4 43.1 52.4 45.2V54.8C52.4 57.2 50.6 59 48.2 59H38.6C36.4 59 34.9 57.1 35.6 55C36.3 52.9 35.2 49.8 32 49.8C28.8 49.8 27.7 52.9 28.4 55C29.1 57.1 27.6 59 25.4 59H15.8C13.4 59 11.6 57.2 11.6 54.8V45.2C11.6 43.1 13.6 41.6 15.6 42.4C17.2 43 19.2 42.8 20.8 41.6C23.3 39.7 23.3 35.9 20.8 34C19.2 32.8 17.2 32.6 15.6 33.2C13.6 34 11.6 32.5 11.6 30.4V21.8C11.6 19.4 13.4 17.6 15.8 17.6H28.4Z";

// Unified vibrant 5-color Autism Truths palette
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

interface Piece {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  fill: string;
}

// Flat, thin-bordered, exact logo-shaped puzzle pieces arranged in asymmetrical waves with missing cutouts & zero overlap
const LEFT_PIECES: Piece[] = [
  // Row 0 (top wave)
  { x: 6, y: 2, scale: 0.92, rotate: 0, fill: PALETTE.orange },
  { x: 66, y: 2, scale: 0.92, rotate: 0, fill: PALETTE.sky },
  // gap at x=126 (missing piece)
  { x: 186, y: 2, scale: 0.92, rotate: 0, fill: PALETTE.teal },
  { x: 246, y: 2, scale: 0.92, rotate: 0, fill: PALETTE.amber },

  // Row 1 (middle wave)
  { x: 6, y: 58, scale: 0.92, rotate: 0, fill: PALETTE.blue },
  { x: 66, y: 58, scale: 0.92, rotate: 0, fill: PALETTE.lime },
  { x: 126, y: 58, scale: 0.92, rotate: 0, fill: PALETTE.crimson },
  { x: 186, y: 58, scale: 0.92, rotate: 0, fill: PALETTE.blue },

  // Row 2 (bottom wave)
  { x: 6, y: 112, scale: 0.92, rotate: 0, fill: PALETTE.teal },
  // gap at x=66 (missing piece)
  { x: 126, y: 112, scale: 0.92, rotate: 0, fill: PALETTE.amber },

  // Loose detached logo pieces drifting playfully inward (well-spaced, zero overlap)
  { x: 326, y: 10, scale: 0.82, rotate: 14, fill: PALETTE.green },
  { x: 280, y: 92, scale: 0.86, rotate: -12, fill: PALETTE.sky },
  { x: 388, y: 74, scale: 0.72, rotate: 9, fill: PALETTE.orange },
];

const RIGHT_PIECES: Piece[] = [
  // Row 0 (top wave)
  { x: 1254, y: 2, scale: 0.92, rotate: 0, fill: PALETTE.green },
  // gap at x=1314 (missing piece)
  { x: 1374, y: 2, scale: 0.92, rotate: 0, fill: PALETTE.crimson },

  // Row 1 (middle wave)
  { x: 1194, y: 58, scale: 0.92, rotate: 0, fill: PALETTE.amber },
  { x: 1254, y: 58, scale: 0.92, rotate: 0, fill: PALETTE.teal },
  { x: 1314, y: 58, scale: 0.92, rotate: 0, fill: PALETTE.sky },
  { x: 1374, y: 58, scale: 0.92, rotate: 0, fill: PALETTE.orange },

  // Row 2 (bottom wave)
  { x: 1134, y: 112, scale: 0.92, rotate: 0, fill: PALETTE.blue },
  { x: 1194, y: 112, scale: 0.92, rotate: 0, fill: PALETTE.lime },
  // gap at x=1254 (missing piece)
  { x: 1314, y: 112, scale: 0.92, rotate: 0, fill: PALETTE.blue },
  { x: 1374, y: 112, scale: 0.92, rotate: 0, fill: PALETTE.teal },

  // Loose detached logo pieces drifting playfully inward (well-spaced, zero overlap)
  { x: 1152, y: 6, scale: 0.82, rotate: -14, fill: PALETTE.blue },
  { x: 1054, y: 22, scale: 0.82, rotate: 12, fill: PALETTE.green },
  { x: 1068, y: 102, scale: 0.78, rotate: -10, fill: PALETTE.crimson },
  { x: 992, y: 66, scale: 0.72, rotate: 10, fill: PALETTE.amber },
];

export default function MastheadPuzzleArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 168"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    >
      {[...LEFT_PIECES, ...RIGHT_PIECES].map((p, idx) => (
        <g
          key={idx}
          transform={`translate(${p.x} ${p.y}) rotate(${p.rotate} 32 32) scale(${p.scale})`}
        >
          <path
            d={LOGO_PUZZLE_PATH}
            fill={p.fill}
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </g>
      ))}
    </svg>
  );
}
