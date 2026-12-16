"use client";

import React, { useState } from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const CIRCLES = [
  {
    src: `${BASE_PATH}/assets/images/medallion-1.png`,
    label: "Smiling child portrait",
    ring: "#0A6C8F",
    size: "w-[68px] h-[68px]",
    basePos: "translate-y-1",
    spreadHover: "group-hover/medallion:-translate-x-2.5 group-hover/medallion:translate-y-0.5",
    z: "z-30",
  },
  {
    src: `${BASE_PATH}/assets/images/medallion-2.png`,
    label: "Children drawing together",
    ring: "#DF772E",
    size: "w-[58px] h-[58px]",
    basePos: "translate-y-3",
    spreadHover: "group-hover/medallion:translate-y-4",
    z: "z-20",
  },
  {
    src: `${BASE_PATH}/assets/images/medallion-3.png`,
    label: "Child studying attentively",
    ring: "#A6006D",
    size: "w-[64px] h-[64px]",
    basePos: "translate-y-0.5",
    spreadHover: "group-hover/medallion:translate-x-2.5 group-hover/medallion:translate-y-1",
    z: "z-10",
  },
];

export default function ThreeCircleMedallion() {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [pulseKey, setPulseKey] = useState<number>(0);
  const [pulseColor, setPulseColor] = useState<string>("#0A6C8F");

  function handleCircleClick(idx: number, ring: string) {
    setActiveIdx((prev) => (prev === idx ? null : idx));
    setPulseColor(ring);
    setPulseKey((k) => k + 1);
  }

  return (
    <div className="hidden sm:inline-flex items-center relative mt-2 px-4 py-2.5 rounded-full bg-[#FAF9F5] border border-[#E2E2E2] group/medallion">
      {/* Fluid subtle arc positioned lower behind the 3 circles */}
      <svg
        viewBox="0 0 184 92"
        fill="none"
        aria-hidden="true"
        className="absolute left-1 top-1.5 w-[176px] h-[88px] pointer-events-none transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/medallion:scale-[1.04]"
      >
        <path
          d="M12 72 C 50 18, 130 20, 170 62"
          stroke="#0A6C8F"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        <circle cx="18" cy="24" r="2.5" fill="#DF772E" fillOpacity="0.6" />
        <circle cx="166" cy="26" r="2.2" fill="#A6006D" fillOpacity="0.55" />
      </svg>

      {/* Soft fluid local halo pulse on click */}
      {pulseKey > 0 && (
        <span
          key={pulseKey}
          aria-hidden="true"
          style={{ borderColor: pulseColor }}
          className="at-medallion-pulse pointer-events-none"
        />
      )}

      <div className="relative flex items-center -space-x-3 pb-1">
        {CIRCLES.map((c, idx) => {
          const isFocused = activeIdx === idx;
          return (
            <button
              key={c.src}
              type="button"
              aria-label={c.label}
              aria-pressed={isFocused}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              onClick={() => handleCircleClick(idx, c.ring)}
              style={{
                boxShadow: isFocused
                  ? `0 12px 26px -8px rgba(18,18,18,0.26), 0 0 0 2px ${c.ring}`
                  : "0 2px 8px rgba(18,18,18,0.1)",
              }}
              className={`${c.size} ${c.basePos} ${c.spreadHover} ${
                isFocused ? "z-40 !scale-[1.12] !-translate-y-0.5" : c.z
              } relative rounded-full overflow-hidden border-[3px] border-white ring-1 ring-[#121212]/10 bg-[#FAF9F5] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] block cursor-pointer`}
            >
              <img
                src={c.src}
                alt={c.label}
                className="w-full h-full object-cover scale-[1.18] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/medallion:scale-[1.24] block"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
