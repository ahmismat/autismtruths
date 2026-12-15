"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { HomepageData } from "@/lib/content";
import YouTubeSection from "./YouTubeSection";

interface HomepageHeroProps {
  data: HomepageData;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const MISSION_PILLARS = [
  {
    image: `${BASE_PATH}/assets/images/gallery-child-1.jpg`,
    kicker: "Understanding Autism",
    text: "Provide the community with the most up-to-date, scientific, evidence-based and accurate information to understand autism",
    href: "/whatIsAutism/",
    cta: "Read Overview",
  },
  {
    image: `${BASE_PATH}/assets/images/gallery-child-2.jpg`,
    kicker: "Evidence-Based Care",
    text: "Dispel myths and fallacies about fraudulent treatments, causes and cures for autism",
    href: "/evidence_based/",
    cta: "Explore Treatments",
  },
  {
    image: `${BASE_PATH}/assets/images/gallery-child-3.jpg`,
    kicker: "Verified Research",
    text: "Disseminate reliable and effective resources that will provide support for all information posted",
    href: "/causes/",
    cta: "Browse Resources",
  },
];

export default function HomepageHero({ data }: HomepageHeroProps) {
  const [heroIdx, setHeroIdx] = useState(0);

  const activePortrait =
    heroIdx === 0
      ? `${BASE_PATH}/assets/images/hero-child-1.jpg`
      : heroIdx === 1
      ? `${BASE_PATH}/assets/images/hero-child-2.jpg`
      : `${BASE_PATH}/assets/images/hero-child-3.jpg`;

  const activeAlt =
    heroIdx === 0
      ? "Smiling young boy in a blue striped shirt"
      : heroIdx === 1
      ? "Young girl looking thoughtfully in warm natural daylight"
      : "Young boy sitting reflectively in a green striped polo";

  return (
    <div className="w-full bg-white">
      {/* 1. Modern High-Res Recreation of the 3 Original Sky-Blue Autism Truths Hero Banners */}
      <section
        aria-label="Featured editorial banners"
        className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-6 pb-10 border-b border-[#121212]"
      >
        <div className="relative overflow-hidden rounded-2xl border border-[#7ABCE6] bg-gradient-to-r from-[#8ECAF0] via-[#BCE3FA] to-[#87C5ED] shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[420px]">
            {/* Left Side: Crisp Live Verbatim Banner Typography */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-center relative z-10">
              {heroIdx === 0 && (
                <div className="space-y-4">
                  <h1 className="font-serif text-[30px] sm:text-[38px] font-semibold text-[#0B3954] leading-tight m-0">
                    Welcome to AutismTruths.org
                  </h1>
                  <div className="text-[14.5px] sm:text-[15px] text-[#0E2A3A] space-y-1">
                    <p className="m-0 font-serif italic text-[15.5px] text-[#0B3954]">
                      Truth (noun):
                    </p>
                    <ol className="list-decimal pl-5 m-0 space-y-0.5 leading-relaxed">
                      <li>Sincerity in action, character and utterance</li>
                      <li>The state of being the case; the body of real things, events and facts</li>
                      <li>The body of true statement and propositions</li>
                      <li>The property (as of a statement) of being in accord with fact or reality; fidelity to an original or to a standard</li>
                    </ol>
                  </div>
                  <p className="text-[14.5px] sm:text-[15.5px] leading-[1.78] text-[#102E3F] m-0 max-w-[62ch]">
                    When treating, caring for or learning about autism, it is imperative that you equip yourself with current, reliable and up-to-date information. Too often, &ldquo;quacks&rdquo; and &ldquo;frauds&rdquo; disseminate information about &ldquo;treatments&rdquo;, &ldquo;causes&rdquo; and even &ldquo;cures&rdquo; that are inappropriate and even harmful to individuals with autism. The mission of this website, autismtruths.org, is to provide only the truth &ndash; scientifically accurate and evidence-based material &ndash; that will be of the best help and guidance when navigating this complex and life-long neurodevelopmental condition.
                  </p>
                </div>
              )}

              {heroIdx === 1 && (
                <div className="space-y-4">
                  <h1 className="font-serif text-[30px] sm:text-[38px] font-semibold text-[#0B3954] leading-tight m-0">
                    Learn the facts about autism
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="bg-white/65 border border-[#5B9EC9] px-3.5 py-2.5 text-[14.5px] text-[#0E2A3A]">
                      Autism affects 1 in 110 children.
                    </div>
                    <div className="bg-white/65 border border-[#5B9EC9] px-3.5 py-2.5 text-[14.5px] text-[#0E2A3A]">
                      Autism affects 1 in 70 boys.
                    </div>
                    <div className="bg-white/65 border border-[#5B9EC9] px-3.5 py-2.5 text-[14.5px] text-[#0E2A3A] sm:col-span-2">
                      The proportion of children and teens in the U.S. who have a developmental disability has increased 17% since the late 1990s.
                    </div>
                    <div className="bg-white/65 border border-[#5B9EC9] px-3.5 py-2.5 text-[14.5px] text-[#0E2A3A]">
                      The lifetime cost to care for an individual with autism is $3.2 million.
                    </div>
                    <div className="bg-white/65 border border-[#5B9EC9] px-3.5 py-2.5 text-[14.5px] text-[#0E2A3A]">
                      Among identical twins, if one child has an ASD, then the other will be affected about 60&ndash;96% of the time.
                    </div>
                    <div className="bg-white/65 border border-[#5B9EC9] px-3.5 py-2.5 text-[14.5px] text-[#0E2A3A]">
                      730,000 individuals between the ages of 0 to 21 are diagnosed with autism.
                    </div>
                    <div className="bg-white/65 border border-[#5B9EC9] px-3.5 py-2.5 text-[14.5px] text-[#0E2A3A]">
                      In non-identical twins, if one child has an ASD, then the other is affected about 0&ndash;24% of the time.
                    </div>
                  </div>
                  <p className="text-[12.5px] text-[#17425B] m-0">
                    All statistics are provided by the Centers for Disease Control
                  </p>
                </div>
              )}

              {heroIdx === 2 && (
                <div className="space-y-4">
                  <h1 className="font-serif text-[26px] sm:text-[32px] font-semibold text-[#0B3954] leading-tight m-0">
                    Understand scientific and evidence-based treatment options on Autismtruths.org
                  </h1>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-3">
                      <div className="bg-[#F6FBF7] border border-[#BBDAC4] p-4">
                        <h2 className="font-serif text-[16px] font-semibold text-[#1B6A30] mb-1.5 mt-0">
                          Recommended Treatment:
                        </h2>
                        <ul className="list-disc pl-4 space-y-0.5 text-[13.5px] text-[#102E3F] m-0">
                          <li>Applied Behavior Analysis or other Educational Interventions</li>
                          <li>TEACCH</li>
                          <li>Floortime/DIR</li>
                          <li>PECS</li>
                          <li>PRT</li>
                          <li>The SCERTS Model</li>
                          <li>Sensory Integration Therapy</li>
                          <li>Verbal Behavior Intervention</li>
                          <li>Verbal Behavior Therapy</li>
                          <li>Speech Therapy</li>
                        </ul>
                      </div>
                      <div className="bg-[#F6FBF7] border border-[#BBDAC4] px-4 py-3">
                        <h3 className="font-serif text-[15px] font-semibold text-[#B51D1D] mb-0.5 mt-0">
                          Medication:
                        </h3>
                        <p className="text-[13.5px] text-[#102E3F] m-0">Risperidone</p>
                      </div>
                    </div>
                    <div className="bg-[#FDF6F6] border border-[#E5BFBF] p-4">
                      <h2 className="font-serif text-[16px] font-semibold text-[#B51D1D] mb-1.5 mt-0">
                        High-risk, unknown benefits:
                      </h2>
                      <ul className="list-disc pl-4 space-y-0.5 text-[13.5px] text-[#102E3F] m-0">
                        <li>Withholding vaccinations</li>
                        <li>Chelation (Dimercaptosuccinic acid &ndash; DMSA)</li>
                        <li>Hyperbaric Oxygen Chamber Therapy</li>
                        <li>Digestive enzymes</li>
                        <li>Anti-fungal medications (nystatin, fluconazole, garlic oil, colloidal silver)</li>
                        <li>Minerals (iron, zinc)</li>
                        <li>High-dose vitamin A</li>
                        <li>Proteins/amino acids (carnosine, tetrahydrobiopterin, dimethylglycine)</li>
                        <li>Hormones: secretin</li>
                        <li>Lupron</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Side: Seamlessly Blended High-Res Upscaled Portrait with Subtle Puzzle Overlay */}
            <div className="lg:col-span-5 relative min-h-[300px] lg:min-h-full overflow-hidden">
              <img
                src={activePortrait}
                alt={activeAlt}
                className="w-full h-full object-cover object-top block"
              />
              {/* Soft left-edge sky-blue blend into the banner text area */}
              <div
                aria-hidden="true"
                className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#A5D7F5] to-transparent pointer-events-none"
              />
              {/* Subtle interlocking puzzle-piece texture overlay echoing the original banners */}
              <svg
                aria-hidden="true"
                className="absolute inset-0 w-full h-full opacity-[0.12] pointer-events-none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern id="puzzle-mesh" width="80" height="80" patternUnits="userSpaceOnUse">
                    <path
                      d="M0 40 H30 C30 32 50 32 50 40 H80 M40 0 V30 C48 30 48 50 40 50 V80"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#puzzle-mesh)" />
              </svg>
            </div>
          </div>
        </div>

        {/* Clean 3-Banner Selector Strip underneath */}
        <div
          className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
          role="tablist"
          aria-label="Hero feature banners"
        >
          {[
            { src: `${BASE_PATH}/assets/images/hero-child-1.jpg`, title: "Welcome & Mission", idx: 0 },
            { src: `${BASE_PATH}/assets/images/hero-child-2.jpg`, title: "Learn the Facts (CDC)", idx: 1 },
            { src: `${BASE_PATH}/assets/images/hero-child-3.jpg`, title: "Treatment Options", idx: 2 },
          ].map((tab) => {
            const isSelected = heroIdx === tab.idx;
            return (
              <button
                key={tab.title}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setHeroIdx(tab.idx)}
                className={`flex items-center gap-3 p-2.5 border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#121212] bg-[#FAF9F5]"
                    : "border-[#E2E2E2] bg-white hover:border-[#888888]"
                }`}
              >
                <div className="w-16 aspect-[4/3] overflow-hidden shrink-0 bg-[#EAF6FB]">
                  <img
                    src={tab.src}
                    alt={tab.title}
                    className="w-full h-full object-cover object-top block"
                  />
                </div>
                <span className="font-serif text-[15px] text-[#121212] truncate block">
                  {tab.title}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Three-Column NYT Editorial Feature Strip (Remastered Gallery Photos + Verbatim Mission Pillars) */}
      <section
        aria-label="Core mission pillars"
        className="max-w-[1380px] mx-auto px-4 sm:px-8 py-10 border-b border-[#E2E2E2]"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:divide-x md:divide-[#E2E2E2]">
          {MISSION_PILLARS.map((pillar, idx) => (
            <article
              key={pillar.kicker}
              className={`flex flex-col justify-between ${idx > 0 ? "md:pl-8" : ""}`}
            >
              <div>
                <div className="overflow-hidden border border-[#E5E5E5] bg-[#FAF9F5] mb-4 aspect-[4/3]">
                  <img
                    src={pillar.image}
                    alt={pillar.kicker}
                    className="w-full h-full object-cover object-top block"
                  />
                </div>
                <p className="text-[16px] leading-[1.7] text-[#1A1A1A] font-serif m-0">
                  {pillar.text}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#EFEFEF]">
                <Link
                  href={pillar.href}
                  className="text-[13.5px] text-[#0A6C8F] hover:text-[#C81919] hover:underline underline-offset-4"
                >
                  {pillar.cta} &rarr;
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Concise Two-Column Lower Spread: Simon Baron-Cohen Research + Playable Dr. Kairam YouTube Lectures */}
      <section
        aria-label="Featured research and video lectures"
        className="max-w-[1380px] mx-auto px-4 sm:px-8 py-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left 6 Cols: Simon Baron-Cohen Curated Research List */}
          <div className="lg:col-span-6">
            <div className="border-b border-[#121212] pb-2 mb-4 flex items-baseline justify-between">
              <h2 className="font-serif text-[22px] font-semibold text-[#121212] m-0">
                {data.tickerTitle}
              </h2>
              <Link
                href="/Simon_Baron_Cohen/"
                className="text-[12.5px] text-[#0A6C8F] hover:underline"
              >
                All Papers &rarr;
              </Link>
            </div>

            <ul className="list-none m-0 p-0 divide-y divide-[#EAEAEA]">
              {data.tickerItems.map((item, idx) => {
                const isPdf = item.href.toLowerCase().includes(".pdf");
                return (
                  <li key={`${item.label}-${idx}`} className="py-3.5 first:pt-1">
                    {item.external || isPdf ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-start justify-between gap-3 text-[15px] leading-relaxed text-[#1A1A1A] hover:text-[#0A6C8F]"
                      >
                        <span>{item.label}</span>
                        <span className="shrink-0 text-[11px] uppercase tracking-wider text-[#767676] group-hover:text-[#DF772E] mt-1">
                          PDF ↗
                        </span>
                      </a>
                    ) : (
                      <Link
                        href={item.href}
                        className="group flex items-start justify-between gap-3 text-[15px] leading-relaxed text-[#1A1A1A] hover:text-[#0A6C8F]"
                      >
                        <span>{item.label}</span>
                        <span className="shrink-0 text-[11px] uppercase tracking-wider text-[#767676] group-hover:text-[#DF772E] mt-1">
                          Read &rarr;
                        </span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right 6 Cols: Playable Dr. Ram Kairam YouTube Lectures */}
          <div className="lg:col-span-6 lg:border-l lg:border-[#E2E2E2] lg:pl-10">
            <YouTubeSection compact />
          </div>
        </div>
      </section>
    </div>
  );
}
