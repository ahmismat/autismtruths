import React from "react";

interface AutismTruthsLogoProps {
  compact?: boolean;
}

// Crisp symmetrical person-shaped crimson puzzle piece matching the original Autism Truths emblem
export const PERSONIFIED_PUZZLE_PATH =
  "M28.4 17.6C28.4 14.8 25.4 12.2 25.4 8.6C25.4 4.8 28.3 2.2 32 2.2C35.7 2.2 38.6 4.8 38.6 8.6C38.6 12.2 35.6 14.8 35.6 17.6H48.2C50.6 17.6 52.4 19.4 52.4 21.8V30.4C52.4 32.5 50.4 34 48.4 33.2C46.8 32.6 44.8 32.8 43.2 34C40.7 35.9 40.7 39.7 43.2 41.6C44.8 42.8 46.8 43 48.4 42.4C50.4 41.6 52.4 43.1 52.4 45.2V54.8C52.4 57.2 50.6 59 48.2 59H38.6C36.4 59 34.9 57.1 35.6 55C36.3 52.9 35.2 49.8 32 49.8C28.8 49.8 27.7 52.9 28.4 55C29.1 57.1 27.6 59 25.4 59H15.8C13.4 59 11.6 57.2 11.6 54.8V45.2C11.6 43.1 13.6 41.6 15.6 42.4C17.2 43 19.2 42.8 20.8 41.6C23.3 39.7 23.3 35.9 20.8 34C19.2 32.8 17.2 32.6 15.6 33.2C13.6 34 11.6 32.5 11.6 30.4V21.8C11.6 19.4 13.4 17.6 15.8 17.6H28.4Z";

export default function AutismTruthsLogo({ compact = false }: AutismTruthsLogoProps) {
  return (
    <div className="inline-flex items-center gap-3.5 select-none">
      {/* Crisp 2.5D Vector Crimson Puzzle Emblem matching the header puzzle craft */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${
          compact ? "w-9 h-9" : "w-14 h-14 sm:w-[62px] sm:h-[62px]"
        } shrink-0 drop-shadow-[0_4px_7px_rgba(180,18,18,0.28)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="at-logo-25d-red"
            x1="14"
            y1="2"
            x2="50"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F43030" />
            <stop offset="52%" stopColor="#DE1616" />
            <stop offset="100%" stopColor="#AF0E0E" />
          </linearGradient>
        </defs>
        {/* Subtle 2.5D bottom-edge thickness */}
        <g transform="translate(0 1.8)">
          <path d={PERSONIFIED_PUZZLE_PATH} fill="#8E0B0B" fillOpacity="0.45" />
        </g>
        {/* Main crisp 2D vector puzzle face */}
        <path
          d={PERSONIFIED_PUZZLE_PATH}
          fill="url(#at-logo-25d-red)"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>

      {/* Original Autism Truths Wordmark Font (Verdana Bold) in Crisp All-Red */}
      <span
        style={{
          fontFamily: "Verdana, Geneva, Tahoma, sans-serif",
          textShadow: "0 2px 0 rgba(255, 255, 255, 0.9), 0 3px 8px rgba(180, 18, 18, 0.14)",
        }}
        className={`font-bold tracking-[-0.02em] text-[#DE1616] leading-none ${
          compact ? "text-[22px] sm:text-[24px]" : "text-[32px] sm:text-[44px]"
        }`}
      >
        AutismTruths
      </span>
    </div>
  );
}
