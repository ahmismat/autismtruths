import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import SidebarAtoZ from "@/components/SidebarAtoZ";
import YouTubeSection from "@/components/YouTubeSection";
import { getSidebarItems } from "@/lib/content";
import { PRIMARY_NAV } from "@/lib/navigation";

const category = PRIMARY_NAV.find((c) => c.id === "about")!;

export const metadata: Metadata = {
  title: "YouTube Video Lectures | Autism Truths",
  description:
    "Watch Dr. Ram Kairam's official Autism Truths video lectures on autism classification, early intensive behavioral therapy, and empowering autistic children.",
};

export default function YouTubeLecturesPage() {
  const sidebarItems = getSidebarItems();

  return (
    <div className="w-full bg-white">
      {/* Crisp Section Header tinted with the original About Autism Truths palette */}
      <div
        style={{ backgroundColor: category.softBg, borderTopColor: category.color }}
        className="w-full border-t-2 border-b border-[#E2E2E2]"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-5 pb-4">
          <div className="flex flex-wrap items-center gap-3 text-[12px] tracking-[0.06em] text-[#666666] mb-1.5">
            <Link href="/" className="hover:text-[#0A6C8F]">
              Autism Truths
            </Link>
            <span aria-hidden="true">/</span>
            <Link href={category.href} className="hover:text-[#0A6C8F]">
              {category.label}
            </Link>
          </div>
          <h1 className="font-serif text-[30px] sm:text-[36px] font-semibold text-[#121212] leading-tight m-0">
            {category.label}
          </h1>

          <nav
            aria-label={`${category.label} topics`}
            className="mt-4 pt-3 border-t border-[#E6E3DA] flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <Link
              href={category.href}
              className="pb-1.5 text-[14px] font-normal text-[#555555] hover:text-[#121212] border-b-2 border-transparent transition-colors"
            >
              Overview
            </Link>
            {category.items.map((item) => {
              const isActive = item.href === "/youtube/";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  style={{
                    borderBottomColor: isActive ? category.color : "transparent",
                  }}
                  className={`pb-1.5 text-[14px] border-b-2 transition-colors ${
                    isActive
                      ? "font-semibold text-[#121212]"
                      : "font-normal text-[#555555] hover:text-[#121212]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Two-Column NYT Editorial Layout: Left A-to-Z Rail + Dedicated Video Lectures */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-10 items-start">
          <SidebarAtoZ items={sidebarItems} currentSlug="" />

          <article className="flex-1 min-w-0 w-full lg:border-l lg:border-[#E2E2E2] lg:pl-10">
            <div className="mb-7 pb-5 border-b border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
              <div>
                <h2 className="font-serif text-[28px] font-semibold text-[#121212] leading-tight m-0">
                  YouTube Video Lectures
                </h2>
                <p className="mt-2.5 mb-0 text-[16px] text-[#363636] max-w-[60ch] leading-relaxed">
                  Educational presentations and clinical talks by Dr. Ram Kairam from the
                  official Autism Truths YouTube channel, covering autism classification,
                  early intensive behavioral therapy, case discussions, and family guidance.
                </p>
              </div>

              <a
                href="https://www.youtube.com/@autismtruths3959"
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center justify-center gap-3 px-5 py-3.5 bg-[#C81919] hover:bg-[#A11212] text-white text-[15px] font-semibold tracking-[0.01em] rounded-none border border-[#A11212] shadow-sm transition-colors"
              >
                <span
                  className="inline-flex items-center justify-center w-6 h-6 bg-white text-[#C81919] rounded-[2px] shrink-0"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d="M8 5.14v14l11-7-11-7z" />
                  </svg>
                </span>
                <span>Open YouTube Channel</span>
                <span aria-hidden="true">&#8599;</span>
              </a>
            </div>

            <YouTubeSection compact hideHeader />
          </article>
        </div>
      </div>
    </div>
  );
}
