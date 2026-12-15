import React from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export default function ThreeCircleMedallion() {
  return (
    <div
      className="hidden sm:flex items-center -space-x-3 shrink-0"
      aria-hidden="true"
    >
      <div className="w-[68px] h-[68px] rounded-full overflow-hidden border-[3px] border-white ring-1 ring-[#D4D4D4] shadow-sm relative z-30 bg-[#FAF9F5]">
        <img
          src={`${BASE_PATH}/assets/images/medallion-1.png`}
          alt=""
          className="w-full h-full object-cover scale-[1.18] block"
        />
      </div>
      <div className="w-[58px] h-[58px] rounded-full overflow-hidden border-[3px] border-white ring-1 ring-[#D4D4D4] shadow-sm relative z-20 translate-y-2 bg-[#FAF9F5]">
        <img
          src={`${BASE_PATH}/assets/images/medallion-2.png`}
          alt=""
          className="w-full h-full object-cover scale-[1.18] block"
        />
      </div>
      <div className="w-[64px] h-[64px] rounded-full overflow-hidden border-[3px] border-white ring-1 ring-[#D4D4D4] shadow-sm relative z-10 -translate-y-1 bg-[#FAF9F5]">
        <img
          src={`${BASE_PATH}/assets/images/medallion-3.png`}
          alt=""
          className="w-full h-full object-cover scale-[1.18] block"
        />
      </div>
    </div>
  );
}
