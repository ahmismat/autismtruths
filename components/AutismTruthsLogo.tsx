import React from "react";

interface AutismTruthsLogoProps {
  compact?: boolean;
}

// Modernized crisp vector reconstruction of the original Autism Truths person-shaped puzzle piece:
// rounded head knob on top, wide shoulders, inward waist cutouts on left & right, arched standing legs below.
export const PERSONIFIED_PUZZLE_PATH =
  "M28.4 17.6C28.4 14.8 25.4 12.2 25.4 8.6C25.4 4.8 28.3 2.2 32 2.2C35.7 2.2 38.6 4.8 38.6 8.6C38.6 12.2 35.6 14.8 35.6 17.6H48.2C50.6 17.6 52.4 19.4 52.4 21.8V30.4C52.4 32.5 50.4 34 48.4 33.2C46.8 32.6 44.8 32.8 43.2 34C40.7 35.9 40.7 39.7 43.2 41.6C44.8 42.8 46.8 43 48.4 42.4C50.4 41.6 52.4 43.1 52.4 45.2V54.8C52.4 57.2 50.6 59 48.2 59H38.6C36.4 59 34.9 57.1 35.6 55C36.3 52.9 35.2 49.8 32 49.8C28.8 49.8 27.7 52.9 28.4 55C29.1 57.1 27.6 59 25.4 59H15.8C13.4 59 11.6 57.2 11.6 54.8V45.2C11.6 43.1 13.6 41.6 15.6 42.4C17.2 43 19.2 42.8 20.8 41.6C23.3 39.7 23.3 35.9 20.8 34C19.2 32.8 17.2 32.6 15.6 33.2C13.6 34 11.6 32.5 11.6 30.4V21.8C11.6 19.4 13.4 17.6 15.8 17.6H28.4Z";

export default function AutismTruthsLogo({ compact = false }: AutismTruthsLogoProps) {
  return (
    <div className="inline-flex items-center gap-4 select-none">
      {/* Modernized crisp vector of the original red person-shaped Autism Truths puzzle piece — sized symmetrically to the full lockup height */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${
          compact ? "w-10 h-10" : "w-16 h-16 sm:w-[70px] sm:h-[70px]"
        } shrink-0 drop-shadow-[0_4px_10px_rgba(216,22,22,0.24)]`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id="at-original-modern-red"
            x1="12"
            y1="2"
            x2="52"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F52222" />
            <stop offset="55%" stopColor="#DC1414" />
            <stop offset="100%" stopColor="#B30E0E" />
          </linearGradient>
        </defs>
        <path d={PERSONIFIED_PUZZLE_PATH} fill="url(#at-original-modern-red)" />
        <path
          d={PERSONIFIED_PUZZLE_PATH}
          stroke="#FFFFFF"
          strokeOpacity="0.38"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>

      {/* Original Autism Truths Wordmark Font (Verdana Bold) in Crisp Modernized All-Red */}
      <div className="inline-flex flex-col items-stretch justify-center leading-none">
        <span
          style={{
            fontFamily: "Verdana, Geneva, Tahoma, sans-serif",
            textShadow: "0 1px 0 rgba(255, 255, 255, 0.9), 0 2px 10px rgba(10, 90, 120, 0.14)",
          }}
          className={`font-bold tracking-[-0.02em] text-[#E01414] leading-[1.04] ${
            compact ? "text-[22px] sm:text-[24px]" : "text-[31px] sm:text-[42px]"
          }`}
        >
          AutismTruths
        </span>
        {!compact && (
          <span className="mt-2 pt-1.5 border-t border-[#121212]/12 flex items-center justify-between text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A6473] pl-[2px]">
            <span>Evidence-Based</span>
            <span
              className="w-1 h-1 rounded-full bg-[#E01414]/75 mx-1.5 shrink-0"
              aria-hidden="true"
            />
            <span>Autism Reference</span>
          </span>
        )}
      </div>
    </div>
  );
}
