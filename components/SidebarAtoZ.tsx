"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { SidebarItem } from "@/lib/content";

interface SidebarAtoZProps {
  items: SidebarItem[];
  currentSlug?: string;
}

export default function SidebarAtoZ({ items, currentSlug }: SidebarAtoZProps) {
  const [openMobile, setOpenMobile] = useState(false);
  const [filter, setFilter] = useState("");

  const filteredItems = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.label.toLowerCase().includes(q));
  }, [items, filter]);

  return (
    <aside
      aria-label="Autism: A to Z Directory"
      className="w-full lg:w-[250px] shrink-0"
    >
      <button
        type="button"
        onClick={() => setOpenMobile((v) => !v)}
        aria-expanded={openMobile}
        className="lg:hidden w-full flex items-center justify-between px-4 py-2.5 border border-[#121212] bg-[#FAF9F5] text-[#121212] text-[14px] mb-3"
      >
        <span>Autism: A to Z ({items.length})</span>
        <span>{openMobile ? "Hide" : "Browse"}</span>
      </button>

      <div
        className={`${openMobile ? "block" : "hidden"} lg:block bg-[#F2FAFE] border border-[#C6E5F5] p-4 rounded-[3px]`}
      >
        <div className="bg-[#DCF1FC] border-t-2 border-[#0A6C8F] px-3 py-2 mb-3 rounded-[2px]">
          <h2 className="font-serif text-[18px] font-semibold text-[#0A5A78] m-0">
            Autism: A to Z
          </h2>
        </div>

        <div className="mb-3">
          <label htmlFor="atoz-filter" className="sr-only">
            Filter A to Z topics
          </label>
          <input
            id="atoz-filter"
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter topics..."
            className="w-full border-b border-[#9CCBE2] bg-white/80 px-2.5 py-1.5 text-[13.5px] font-normal text-[#121212] placeholder:text-[#5B7C8D] focus:outline-none focus:border-[#0A6C8F]"
          />
        </div>

        <ul className="list-none m-0 p-0 max-h-[420px] lg:max-h-[780px] overflow-y-auto divide-y divide-[#D7ECF7]">
          {filteredItems.map((item, idx) => {
            const isPdf = item.href.toLowerCase().includes(".pdf");
            const isActive =
              !item.external &&
              !isPdf &&
              currentSlug &&
              item.href.replace(/^\/|\/$/g, "").toLowerCase() ===
                currentSlug.toLowerCase();

            const linkClass = `flex items-center justify-between gap-2 py-2 text-[13.5px] leading-[1.45] transition-colors ${
              isActive
                ? "text-[#A6006D] font-medium pl-2 border-l-2 border-[#DF772E]"
                : "font-normal text-[#333333] hover:text-[#0A6C8F]"
            }`;

            return (
              <li key={`${item.label}-${idx}`}>
                {item.external || isPdf ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] uppercase tracking-wider text-[#888888] shrink-0">
                      {isPdf ? "PDF" : "↗"}
                    </span>
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    onClick={() => setOpenMobile(false)}
                    className={linkClass}
                  >
                    <span>{item.label}</span>
                  </Link>
                )}
              </li>
            );
          })}
          {filteredItems.length === 0 && (
            <li className="py-4 text-[13px] text-[#666666]">
              No topics match &ldquo;{filter}&rdquo;
            </li>
          )}
        </ul>
      </div>
    </aside>
  );
}
