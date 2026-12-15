"use client";

import React, { useState } from "react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const CIRCLES = [
  {
    src: `${BASE_PATH}/assets/images/medallion-1.png`,
    label: "Play teal ripple",
    ring: "#0A6C8F",
    size: "w-[68px] h-[68px]",
    basePos: "translate-y-0",
    spreadHover: "group-hover/medallion:-translate-x-2 group-hover/medallion:-rotate-3",
    z: "z-30",
  },
  {
    src: `${BASE_PATH}/assets/images/medallion-2.png`,
    label: "Play terracotta ripple",
    ring: "#DF772E",
    size: "w-[58px] h-[58px]",
    basePos: "translate-y-2",
    spreadHover: "group-hover/medallion:translate-y-3 group-hover/medallion:rotate-2",
    z: "z-20",
  },
  {
    src: `${BASE_PATH}/assets/images/medallion-3.png`,
    label: "Play magenta ripple",
    ring: "#A6006D",
    size: "w-[64px] h-[64px]",
    basePos: "-translate-y-1",
    spreadHover: "group-hover/medallion:translate-x-2 group-hover/medallion:rotate-3",
    z: "z-10",
  },
];

interface RippleState {
  id: number;
  x: number;
  y: number;
  color: string;
}

export default function ThreeCircleMedallion() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [ripples, setRipples] = useState<RippleState[]>([]);

  function triggerRipple(e: React.MouseEvent<HTMLButtonElement>, color: string) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev, { id, x, y, color }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 950);
  }

  return (
    <>
      <div className="hidden sm:inline-flex items-center relative px-3.5 py-2 rounded-full bg-[#094D68]/[0.06] border border-[#0A6C8F]/25 group/medallion">
        {/* Subtle abstract orbital arc behind the 3 circles */}
        <svg
          viewBox="0 0 180 86"
          fill="none"
          aria-hidden="true"
          className="absolute left-1 top-0 w-[172px] h-[84px] pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/medallion:scale-105"
        >
          <path
            d="M14 66 C 48 6, 128 8, 166 56"
            stroke="#0A6C8F"
            strokeOpacity="0.28"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <circle cx="18" cy="18" r="3" fill="#DF772E" fillOpacity="0.65" />
          <circle cx="162" cy="20" r="2.5" fill="#A6006D" fillOpacity="0.6" />
        </svg>

        <div className="relative flex items-center -space-x-3">
          {CIRCLES.map((c, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <button
                key={c.src}
                type="button"
                aria-label={c.label}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={(e) => triggerRipple(e, c.ring)}
                style={{
                  boxShadow: isHovered
                    ? `0 10px 24px -6px rgba(18,18,18,0.32), 0 0 0 2.5px ${c.ring}`
                    : "0 3px 10px rgba(9,77,104,0.16)",
                }}
                className={`${c.size} ${c.basePos} ${c.spreadHover} ${
                  isHovered ? "z-40 !scale-[1.16] !-translate-y-1.5" : c.z
                } relative rounded-full overflow-hidden border-[3px] border-white ring-1 ring-[#121212]/15 bg-[#FAF9F5] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] block cursor-pointer active:scale-95`}
              >
                <img
                  src={c.src}
                  alt=""
                  className="w-full h-full object-cover scale-[1.18] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/medallion:scale-[1.24] block"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* Full-viewport expanding concentric circle ripple overlay */}
      {ripples.length > 0 && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
        >
          {ripples.map((r) => (
            <React.Fragment key={r.id}>
              <span
                className="at-page-ripple"
                style={{
                  left: r.x,
                  top: r.y,
                  borderColor: r.color,
                  backgroundColor: `${r.color}18`,
                }}
              />
              <span
                className="at-page-ripple at-page-ripple-delay"
                style={{
                  left: r.x,
                  top: r.y,
                  borderColor: r.color,
                }}
              />
            </React.Fragment>
          ))}
        </div>
      )}
    </>
  );
}
