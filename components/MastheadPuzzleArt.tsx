import React from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

// CSS hue-rotate color filters applied directly to the EXACT AutismTruths logo emblem PNG
const FILTERS = {
  crimson: "none",
  orange: "hue-rotate(24deg) saturate(1.25) brightness(1.06)",
  amber: "hue-rotate(42deg) saturate(1.3) brightness(1.14)",
  green: "hue-rotate(126deg) saturate(1.0) brightness(0.96)",
  teal: "hue-rotate(174deg) saturate(1.08) brightness(0.96)",
  blue: "hue-rotate(202deg) saturate(1.25) brightness(0.98)",
  sky: "hue-rotate(192deg) saturate(1.12) brightness(1.12)",
};

interface LogoPiece {
  left: string;
  top: string;
  rotate: number;
  scale?: number;
  filter: string;
}

// Left wing: exact AutismTruths logo emblem PNG flipped horizontally (90deg) and connected in an asymmetrical mosaic
const LEFT_PIECES: LogoPiece[] = [
  // Row 0
  { left: "0.4%", top: "-6px", rotate: 90, filter: FILTERS.orange },
  { left: "4.0%", top: "-6px", rotate: 90, filter: FILTERS.sky },
  { left: "7.6%", top: "-6px", rotate: 90, filter: FILTERS.blue },
  { left: "14.8%", top: "-6px", rotate: 90, filter: FILTERS.teal },
  { left: "18.4%", top: "-6px", rotate: 90, filter: FILTERS.amber },

  // Row 1
  { left: "0.4%", top: "46px", rotate: 90, filter: FILTERS.blue },
  { left: "4.0%", top: "46px", rotate: 90, filter: FILTERS.green },
  { left: "7.6%", top: "46px", rotate: 90, filter: FILTERS.crimson },
  { left: "11.2%", top: "46px", rotate: 90, filter: FILTERS.orange },
  { left: "14.8%", top: "46px", rotate: 90, filter: FILTERS.sky },

  // Row 2
  { left: "0.4%", top: "98px", rotate: 90, filter: FILTERS.teal },
  { left: "7.6%", top: "98px", rotate: 90, filter: FILTERS.amber },
  { left: "11.2%", top: "98px", rotate: 90, filter: FILTERS.green },

  // Playful detached exact logo pieces drifting inward on the left (zero overlap)
  { left: "23.5%", top: "8px", rotate: 106, scale: 0.9, filter: FILTERS.blue },
  { left: "20.2%", top: "90px", rotate: 76, scale: 0.92, filter: FILTERS.orange },
  { left: "27.8%", top: "62px", rotate: 98, scale: 0.82, filter: FILTERS.teal },
];

// Right wing: exact AutismTruths logo emblem PNG flipped the opposite way (-90deg) in an asymmetrical ascending mosaic
const RIGHT_PIECES: LogoPiece[] = [
  // Row 0
  { left: "88.0%", top: "-6px", rotate: -90, filter: FILTERS.green },
  { left: "95.2%", top: "-6px", rotate: -90, filter: FILTERS.crimson },

  // Row 1
  { left: "80.8%", top: "46px", rotate: -90, filter: FILTERS.amber },
  { left: "84.4%", top: "46px", rotate: -90, filter: FILTERS.teal },
  { left: "88.0%", top: "46px", rotate: -90, filter: FILTERS.sky },
  { left: "91.6%", top: "46px", rotate: -90, filter: FILTERS.orange },
  { left: "95.2%", top: "46px", rotate: -90, filter: FILTERS.blue },

  // Row 2
  { left: "77.2%", top: "98px", rotate: -90, filter: FILTERS.blue },
  { left: "80.8%", top: "98px", rotate: -90, filter: FILTERS.green },
  { left: "88.0%", top: "98px", rotate: -90, filter: FILTERS.crimson },
  { left: "91.6%", top: "98px", rotate: -90, filter: FILTERS.teal },
  { left: "95.2%", top: "98px", rotate: -90, filter: FILTERS.amber },

  // Playful detached exact logo pieces drifting inward on the right (zero overlap)
  { left: "81.2%", top: "4px", rotate: -104, scale: 0.9, filter: FILTERS.sky },
  { left: "73.8%", top: "14px", rotate: -76, scale: 0.88, filter: FILTERS.green },
  { left: "71.4%", top: "92px", rotate: -100, scale: 0.86, filter: FILTERS.crimson },
  { left: "68.2%", top: "48px", rotate: -82, scale: 0.8, filter: FILTERS.amber },
];

export default function MastheadPuzzleArt() {
  const src = `${BASE_PATH}/assets/images/autismtruths-emblem-hd.png`;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
    >
      {[...LEFT_PIECES, ...RIGHT_PIECES].map((p, idx) => (
        <img
          key={idx}
          src={src}
          alt=""
          loading="eager"
          style={{
            left: p.left,
            top: p.top,
            transform: `rotate(${p.rotate}deg) scale(${p.scale ?? 1})`,
            filter: p.filter,
          }}
          className="absolute h-[66px] w-auto object-contain mix-blend-multiply"
        />
      ))}
    </div>
  );
}
