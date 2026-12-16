import React from "react";

interface AutismTruthsLogoProps {
  compact?: boolean;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function AutismTruthsLogo({ compact = false }: AutismTruthsLogoProps) {
  return (
    <div className="inline-flex items-center justify-center select-none">
      <img
        src={`${BASE_PATH}/assets/images/autismtruths-logo-hd.png`}
        alt="AutismTruths"
        className={`${
          compact ? "h-[52px] sm:h-[58px]" : "h-[96px] sm:h-[116px]"
        } w-auto object-contain block mix-blend-multiply`}
      />
    </div>
  );
}
