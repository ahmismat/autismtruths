"use client";

import React, { useState } from "react";

export interface VideoItem {
  id: string;
  title: string;
  subtitle: string;
}

export const AUTISM_TRUTHS_VIDEOS: VideoItem[] = [
  {
    id: "RdawufR17ZA",
    title: "Autism Myths and Truths: Classification, Treatment, and Education",
    subtitle: "Dr. Ram Kairam — The College of New Rochelle",
  },
  {
    id: "Pao2iOoMbOQ",
    title: "Dr. Kairam Talks About Early Intensive Behavior Therapy",
    subtitle: "Autism Truths Official Channel (with Spanish translation)",
  },
  {
    id: "3WauPjUXQrI",
    title: "Dr. Kairam Describes Autistic Behavior Through a Case",
    subtitle: "Autism Truths Official Channel (with Spanish translation)",
  },
  {
    id: "QAIVsEEKc50",
    title: "Empowering Autistic Children — Dr. Ram Kairam & Rob Bernstein",
    subtitle: "World Autism Summit",
  },
];

export default function YouTubeSection({
  compact = false,
  hideHeader = false,
}: {
  compact?: boolean;
  hideHeader?: boolean;
}) {
  const [activeId, setActiveId] = useState(AUTISM_TRUTHS_VIDEOS[0].id);
  const current =
    AUTISM_TRUTHS_VIDEOS.find((v) => v.id === activeId) || AUTISM_TRUTHS_VIDEOS[0];

  return (
    <section aria-label="Dr. Ram Kairam Video Lectures" className={compact ? "" : "mt-10 pt-8 border-t border-[#121212]"}>
      {!hideHeader && (
        <div className="border-b border-[#121212] pb-2 mb-4 flex items-baseline justify-between gap-2">
          <h2 className="font-serif text-[22px] font-semibold text-[#121212] m-0">
            Video Lectures
          </h2>
          <a
            href="https://www.youtube.com/@autismtruths3959"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[12.5px] text-[#0A6C8F] hover:underline"
          >
            YouTube Channel ↗
          </a>
        </div>
      )}

      {/* Playable Embedded YouTube Player */}
      <div className="w-full aspect-video bg-[#121212] border border-[#E2E2E2] overflow-hidden">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${current.id}`}
          title={current.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>

      <div className="mt-3 pb-3 border-b border-[#E5E5E5]">
        <p className="font-serif text-[16px] text-[#121212] m-0">
          {current.title}
        </p>
        <p className="text-[13px] text-[#666666] m-0 mt-0.5">
          {current.subtitle}
        </p>
      </div>

      {/* Clean Playlist Selector */}
      <ul className="list-none m-0 p-0 divide-y divide-[#EFEFEF]">
        {AUTISM_TRUTHS_VIDEOS.map((video, idx) => {
          const isSelected = video.id === activeId;
          return (
            <li key={video.id}>
              <button
                type="button"
                onClick={() => setActiveId(video.id)}
                className={`w-full text-left py-2.5 px-3 flex items-start justify-between gap-3 text-[14px] transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#FAF9F5] text-[#0A6C8F] font-medium"
                    : "text-[#333333] hover:text-[#121212] hover:bg-[#FAF9F5]"
                }`}
              >
                <span>{video.title}</span>
                <span className="shrink-0 text-[11px] uppercase tracking-wider text-[#666666] mt-0.5">
                  {isSelected ? "Playing" : "Watch"}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
