import React from "react";

interface AutismTruthsLogoProps {
  compact?: boolean;
}

export default function AutismTruthsLogo({ compact = false }: AutismTruthsLogoProps) {
  return (
    <div className="inline-flex items-center gap-3.5 select-none group">
      {/* Modernized crisp vector version of the original red Autism Truths puzzle piece */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${compact ? "w-9 h-9" : "w-14 h-14 sm:w-16 sm:h-16"} shrink-0 transition-transform duration-300 group-hover:scale-105`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="at-puzzle-red" x1="12" y1="8" x2="54" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E62B2B" />
            <stop offset="100%" stopColor="#B81414" />
          </linearGradient>
        </defs>
        <path
          d="M27.5 15.5C27.5 12.2 24.8 9 24.8 6.8C24.8 3.9 27.6 2 32 2C36.4 2 39.2 3.9 39.2 6.8C39.2 9 36.5 12.2 36.5 15.5H48C50.2 15.5 52 17.3 52 19.5V29.2C52 31.3 50.1 32.8 48.2 32.1C46.5 31.5 44.6 31.6 43 32.8C40.6 34.6 40.6 38.4 43 40.2C44.6 41.4 46.5 41.5 48.2 40.9C50.1 40.2 52 41.7 52 43.8V54C52 56.2 50.2 58 48 58H37.8C35.7 58 34.2 56.1 34.9 54.2C35.5 52.5 35.4 50.6 34.2 49C32.4 46.6 28.6 46.6 26.8 49C25.6 50.6 25.5 52.5 26.1 54.2C26.8 56.1 25.3 58 23.2 58H16C13.8 58 12 56.2 12 54V43.8C12 41.7 13.9 40.2 15.8 40.9C17.5 41.5 19.4 41.4 21 40.2C23.4 38.4 23.4 34.6 21 32.8C19.4 31.6 17.5 31.5 15.8 32.1C13.9 32.8 12 31.3 12 29.2V19.5C12 17.3 13.8 15.5 16 15.5H27.5Z"
          fill="url(#at-puzzle-red)"
        />
        <path
          d="M27.5 15.5C27.5 12.2 24.8 9 24.8 6.8C24.8 3.9 27.6 2 32 2C36.4 2 39.2 3.9 39.2 6.8C39.2 9 36.5 12.2 36.5 15.5H48C50.2 15.5 52 17.3 52 19.5V29.2C52 31.3 50.1 32.8 48.2 32.1C46.5 31.5 44.6 31.6 43 32.8C40.6 34.6 40.6 38.4 43 40.2C44.6 41.4 46.5 41.5 48.2 40.9C50.1 40.2 52 41.7 52 43.8V54C52 56.2 50.2 58 48 58H37.8C35.7 58 34.2 56.1 34.9 54.2C35.5 52.5 35.4 50.6 34.2 49C32.4 46.6 28.6 46.6 26.8 49C25.6 50.6 25.5 52.5 26.1 54.2C26.8 56.1 25.3 58 23.2 58H16C13.8 58 12 56.2 12 54V43.8C12 41.7 13.9 40.2 15.8 40.9C17.5 41.5 19.4 41.4 21 40.2C23.4 38.4 23.4 34.6 21 32.8C19.4 31.6 17.5 31.5 15.8 32.1C13.9 32.8 12 31.3 12 29.2V19.5C12 17.3 13.8 15.5 16 15.5H27.5Z"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-serif font-extrabold tracking-[-0.03em] text-[#C81919] ${
            compact ? "text-[22px] sm:text-[24px]" : "text-[31px] sm:text-[40px]"
          }`}
        >
          Autism<span className="text-[#0A5A78]">Truths</span>
        </span>
        {!compact && (
          <span className="mt-1.5 text-[10.5px] sm:text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#4E6B7A]">
            Evidence-Based Autism Reference
          </span>
        )}
      </div>
    </div>
  );
}
