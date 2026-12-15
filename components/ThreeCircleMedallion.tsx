"use client";

import React, { useState } from "react";
import Link from "next/link";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const CIRCLES = [
  {
    src: `${BASE_PATH}/assets/images/medallion-1.png`,
    label: "Understanding Autism",
    href: "/whatIsAutism/",
    ring: "#0A6C8F",
    size: "w-[68px] h-[68px]",
    basePos: "translate-y-0",
    spreadHover: "group-hover/medallion:-translate-x-2 group-hover/medallion:-rotate-3",
    z: "z-30",
  },
  {
    src: `${BASE_PATH}/assets/images/medallion-2.png`,
    label: "Evidence-Based Treatments",
    href: "/evidence_based/",
    ring: "#DF772E",
    size: "w-[58px] h-[58px]",
    basePos: "translate-y-2.5",
    spreadHover: "group-hover/medallion:translate-y-3.5 group-hover/medallion:rotate-2",
    z: "z-20",
  },
  {
    src: `${BASE_PATH}/assets/images/medallion-3.png`,
    label: "Family Support",
    href: "/managing/",
    ring: "#A6006D",
    size: "w-[64px] h-[64px]",
    basePos: "-translate-y-1",
    spreadHover: "group-hover/medallion:translate-x-2 group-hover/medallion:rotate-3",
    z: "z-10",
  },
];

export default function ThreeCircleMedallion() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="hidden sm:flex items-center relative py-1 pr-2 group/medallion">
      {/* Subtle abstract orbital arc behind the 3 circles */}
      <svg
        viewBox="0 0 180 86"
        fill="none"
        aria-hidden="true"
        className="absolute -left-2 -top-1 w-[178px] h-[86px] pointer-events-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/medallion:scale-105"
      >
        <path
          d="M14 66 C 48 6, 128 8, 166 56"
          stroke="#0A6C8F"
          strokeOpacity="0.22"
          strokeWidth="1.25"
          strokeDasharray="4 4"
        />
        <circle cx="18" cy="18" r="3" fill="#DF772E" fillOpacity="0.55" />
        <circle cx="162" cy="20" r="2.5" fill="#A6006D" fillOpacity="0.5" />
        <circle cx="96" cy="78" r="2.5" fill="#0A6C8F" fillOpacity="0.45" />
      </svg>

      <div className="relative flex items-center -space-x-3">
        {CIRCLES.map((c, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <Link
              key={c.src}
              href={c.href}
              title={c.label}
              aria-label={c.label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                boxShadow: isHovered
                  ? `0 10px 24px -6px rgba(18,18,18,0.28), 0 0 0 2.5px ${c.ring}`
                  : undefined,
              }}
              className={`${c.size} ${c.basePos} ${c.spreadHover} ${
                isHovered ? "z-40 !scale-[1.16] !-translate-y-1.5" : c.z
              } relative rounded-full overflow-hidden border-[3px] border-white ring-1 ring-[#D4D4D4] bg-[#FAF9F5] transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] block`}
            >
              <img
                src={c.src}
                alt={c.label}
                className="w-full h-full object-cover scale-[1.18] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/medallion:scale-[1.24] block"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
