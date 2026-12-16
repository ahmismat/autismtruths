import React from "react";

interface AutismTruthsLogoProps {
  compact?: boolean;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function AutismTruthsLogo({ compact = false }: AutismTruthsLogoProps) {
  return (
    <div
      className={`inline-flex ${
        compact ? "flex-row items-center gap-2.5" : "flex-col items-center gap-1"
      } select-none`}
    >
      <img
        src={`${BASE_PATH}/assets/images/autismtruths-emblem-hd.png`}
        alt=""
        aria-hidden="true"
        className={`${
          compact ? "h-[42px] sm:h-[46px]" : "h-[68px] sm:h-[78px]"
        } w-auto object-contain block mix-blend-multiply`}
      />
      <span
        style={{
          WebkitTextStroke: compact ? "2.4px #FFFFFF" : "4px #FFFFFF",
          paintOrder: "stroke fill",
          filter: "drop-shadow(0 2px 3px rgba(24, 43, 58, 0.26))",
        }}
        className={`font-serif font-bold tracking-[-0.025em] text-[#D9433E] leading-none ${
          compact ? "text-[22px] sm:text-[24px]" : "text-[34px] sm:text-[42px]"
        }`}
      >
        AutismTruths
      </span>
    </div>
  );
}
