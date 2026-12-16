import React from "react";

interface AutismTruthsLogoProps {
  compact?: boolean;
}

// Unified 2.5D jigsaw puzzle emblem matching the exact geometry, sheen, and craft of the masthead puzzles
export const PERSONIFIED_PUZZLE_PATH =
  "M28.4 17.6C28.4 14.8 25.4 12.2 25.4 8.6C25.4 4.8 28.3 2.2 32 2.2C35.7 2.2 38.6 4.8 38.6 8.6C38.6 12.2 35.6 14.8 35.6 17.6H48.2C50.6 17.6 52.4 19.4 52.4 21.8V30.4C52.4 32.5 50.4 34 48.4 33.2C46.8 32.6 44.8 32.8 43.2 34C40.7 35.9 40.7 39.7 43.2 41.6C44.8 42.8 46.8 43 48.4 42.4C50.4 41.6 52.4 43.1 52.4 45.2V54.8C52.4 57.2 50.6 59 48.2 59H38.6C36.4 59 34.9 57.1 35.6 55C36.3 52.9 35.2 49.8 32 49.8C28.8 49.8 27.7 52.9 28.4 55C29.1 57.1 27.6 59 25.4 59H15.8C13.4 59 11.6 57.2 11.6 54.8V45.2C11.6 43.1 13.6 41.6 15.6 42.4C17.2 43 19.2 42.8 20.8 41.6C23.3 39.7 23.3 35.9 20.8 34C19.2 32.8 17.2 32.6 15.6 33.2C13.6 34 11.6 32.5 11.6 30.4V21.8C11.6 19.4 13.4 17.6 15.8 17.6H28.4Z";

export default function AutismTruthsLogo({ compact = false }: AutismTruthsLogoProps) {
  return (
    <div className="inline-flex items-center gap-3.5 select-none">
      {/* Unified 2.5D Vector Emblem: interlocking crimson person-piece + subtle cobalt accent shadow matching the masthead */}
      <svg
        viewBox="0 0 68 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${
          compact ? "w-10 h-10" : "w-15 h-15 sm:w-[66px] sm:h-[66px]"
        } shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <filter id="at-emblem-shadow" x="-15%" y="-15%" width="130%" height="135%">
            <feDropShadow dx="0" dy="2.4" stdDeviation="2.2" floodColor="#0A3A52" floodOpacity="0.18" />
          </filter>
          <linearGradient id="at-emblem-sheen" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.3" />
            <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        <g transform="translate(2 2)" filter="url(#at-emblem-shadow)">
          {/* Unified vibrant crimson fill matching the exact 5-color site palette */}
          <path
            d={PERSONIFIED_PUZZLE_PATH}
            fill="#E01E26"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d={PERSONIFIED_PUZZLE_PATH} fill="url(#at-emblem-sheen)" />
        </g>
      </svg>

      {/* Clean Modernized Original Wordmark harmonized with the unified vibrant palette */}
      <span
        style={{
          fontFamily: "Verdana, Geneva, Tahoma, sans-serif",
        }}
        className={`font-bold tracking-[-0.025em] leading-none ${
          compact ? "text-[22px] sm:text-[24px]" : "text-[32px] sm:text-[44px]"
        }`}
      >
        <span className="text-[#E01E26]">Autism</span>
        <span className="text-[#0086C9]">Truths</span>
      </span>
    </div>
  );
}
