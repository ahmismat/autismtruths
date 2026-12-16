import React from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// CSS hue-rotate color filters applied directly to the true-transparent AutismTruths logo emblem PNG
const FILTERS = {
  crimson: "none",
  orange: "hue-rotate(24deg) saturate(1.25) brightness(1.06)",
  amber: "hue-rotate(42deg) saturate(1.3) brightness(1.12)",
  green: "hue-rotate(126deg) saturate(1.05) brightness(0.95)",
  teal: "hue-rotate(174deg) saturate(1.1) brightness(0.96)",
  blue: "hue-rotate(202deg) saturate(1.25) brightness(0.98)",
  sky: "hue-rotate(192deg) saturate(1.15) brightness(1.1)",
};

interface Tile {
  col: number;
  row: number;
  filter: string;
}

// Symmetrical, fuller, zero-overlap 6-column LEFT wing
const LEFT_TILES: Tile[] = [
  // Row 0
  { col: 0, row: 0, filter: FILTERS.orange },
  { col: 1, row: 0, filter: FILTERS.sky },
  { col: 2, row: 0, filter: FILTERS.blue },
  { col: 3, row: 0, filter: FILTERS.teal },
  { col: 4, row: 0, filter: FILTERS.amber },

  // Row 1
  { col: 0, row: 1, filter: FILTERS.blue },
  { col: 1, row: 1, filter: FILTERS.green },
  { col: 2, row: 1, filter: FILTERS.crimson },
  { col: 3, row: 1, filter: FILTERS.orange },
  { col: 4, row: 1, filter: FILTERS.sky },
  { col: 5, row: 1, filter: FILTERS.teal },

  // Row 2
  { col: 0, row: 2, filter: FILTERS.teal },
  { col: 1, row: 2, filter: FILTERS.amber },
  { col: 2, row: 2, filter: FILTERS.green },
  { col: 3, row: 2, filter: FILTERS.blue },
  { col: 4, row: 2, filter: FILTERS.crimson },
];

// Symmetrical, fuller, zero-overlap 6-column RIGHT wing (exact structural mirror of Left)
const RIGHT_TILES: Tile[] = [
  // Row 0
  { col: 0, row: 0, filter: FILTERS.crimson },
  { col: 1, row: 0, filter: FILTERS.green },
  { col: 2, row: 0, filter: FILTERS.sky },
  { col: 3, row: 0, filter: FILTERS.amber },
  { col: 4, row: 0, filter: FILTERS.blue },

  // Row 1
  { col: 0, row: 1, filter: FILTERS.blue },
  { col: 1, row: 1, filter: FILTERS.orange },
  { col: 2, row: 1, filter: FILTERS.teal },
  { col: 3, row: 1, filter: FILTERS.green },
  { col: 4, row: 1, filter: FILTERS.crimson },
  { col: 5, row: 1, filter: FILTERS.orange },

  // Row 2
  { col: 0, row: 2, filter: FILTERS.amber },
  { col: 1, row: 2, filter: FILTERS.teal },
  { col: 2, row: 2, filter: FILTERS.blue },
  { col: 3, row: 2, filter: FILTERS.sky },
  { col: 4, row: 2, filter: FILTERS.green },
];

const DX = 60; // exact clean horizontal step with zero overlap for 88px rotated logo emblem
const DY = 62; // exact clean vertical step with zero overlap

export default function MastheadPuzzleArt() {
  const src = `${BASE_PATH}/assets/images/autismtruths-emblem-hd.png`;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
    >
      {/* Left wing — symmetrical, fuller, zero overlap */}
      {LEFT_TILES.map((t) => (
        <img
          key={`L-${t.col}-${t.row}`}
          src={src}
          alt=""
          loading="eager"
          style={{
            left: `${-4 + t.col * DX}px`,
            top: `${-14 + t.row * DY}px`,
            transform: "rotate(90deg)",
            filter: t.filter,
          }}
          className="absolute w-[68px] h-[88px] max-w-none object-contain"
        />
      ))}

      {/* Symmetrical loose pieces drifting cleanly inward on the left */}
      <img
        src={src}
        alt=""
        loading="eager"
        style={{
          left: "372px",
          top: "4px",
          transform: "rotate(104deg) scale(0.9)",
          filter: FILTERS.blue,
        }}
        className="absolute w-[68px] h-[88px] max-w-none object-contain"
      />
      <img
        src={src}
        alt=""
        loading="eager"
        style={{
          left: "372px",
          top: "94px",
          transform: "rotate(76deg) scale(0.9)",
          filter: FILTERS.orange,
        }}
        className="absolute w-[68px] h-[88px] max-w-none object-contain"
      />

      {/* Right wing — symmetrical, fuller, zero overlap */}
      {RIGHT_TILES.map((t) => (
        <img
          key={`R-${t.col}-${t.row}`}
          src={src}
          alt=""
          loading="eager"
          style={{
            right: `${-4 + t.col * DX}px`,
            top: `${-14 + t.row * DY}px`,
            transform: "rotate(-90deg)",
            filter: t.filter,
          }}
          className="absolute w-[68px] h-[88px] max-w-none object-contain"
        />
      ))}

      {/* Symmetrical loose pieces drifting cleanly inward on the right */}
      <img
        src={src}
        alt=""
        loading="eager"
        style={{
          right: "372px",
          top: "4px",
          transform: "rotate(-104deg) scale(0.9)",
          filter: FILTERS.green,
        }}
        className="absolute w-[68px] h-[88px] max-w-none object-contain"
      />
      <img
        src={src}
        alt=""
        loading="eager"
        style={{
          right: "372px",
          top: "94px",
          transform: "rotate(-76deg) scale(0.9)",
          filter: FILTERS.crimson,
        }}
        className="absolute w-[68px] h-[88px] max-w-none object-contain"
      />
    </div>
  );
}
