import React from "react";
import Link from "next/link";
import SidebarAtoZ from "@/components/SidebarAtoZ";
import { getPageBySlug, getSidebarItems } from "@/lib/content";
import type { NavCategory } from "@/lib/navigation";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

function stripBasePath(href: string): string {
  if (BASE_PATH && href.startsWith(BASE_PATH + "/")) {
    return href.slice(BASE_PATH.length);
  }
  return href;
}

function extractPreviewLinks(html: string): { label: string; href: string; isPdf: boolean }[] {
  const results: { label: string; href: string; isPdf: boolean }[] = [];
  const seen = new Set<string>();

  // Grab expandable hub summaries first
  const expandMatches = [
    ...html.matchAll(
      /<summary class="at-hub-summary"><span class="at-res-title">([^<]+)<\/span>[\s\S]*?<a href="([^"]+)" class="at-hub-full-link"/gi
    ),
  ];
  for (const m of expandMatches) {
    const label = m[1].trim();
    const rawHref = m[2].trim();
    const href = stripBasePath(rawHref);
    if (label && href && !seen.has(href)) {
      seen.add(href);
      results.push({ label, href, isPdf: false });
    }
    if (results.length >= 3) return results;
  }

  // Fallback to direct resource rows
  const rowMatches = [
    ...html.matchAll(/<a href="([^"]+)"[^>]*class="at-res-title">([^<]+)<\/a>/gi),
  ];
  for (const m of rowMatches) {
    const rawHref = m[1].trim();
    const isPdf = rawHref.toLowerCase().endsWith(".pdf");
    const href = isPdf ? rawHref : stripBasePath(rawHref);
    const label = m[2].trim();
    if (label && href && !seen.has(href)) {
      seen.add(href);
      results.push({ label, href, isPdf });
    }
    if (results.length >= 3) return results;
  }

  return results;
}

function countResources(html: string): number {
  const expandCount = (html.match(/class="at-res-expand-item"/gi) || []).length;
  const rowCount = (html.match(/class="at-res-row"/gi) || []).length;
  return expandCount + rowCount;
}

function getThumbPosition(src: string): string {
  const name = src.split("/").pop() || "";
  if (
    [
      "RamKairam_MD_new.jpg",
      "add_12.png",
      "add_17.png",
      "add_23.png",
      "add_24.png",
    ].includes(name)
  ) {
    return "object-top";
  }
  if (name === "for-symptoms-care.jpg") {
    return "object-[58%_25%]";
  }
  return "object-center";
}

function extractFirstImage(html: string): string | null {
  const m = html.match(/<img[^>]*src="([^"]+)"/i);
  return m ? m[1] : null;
}

const HUB_SUMMARIES: Record<string, string> = {
  what_is_autismtruths:
    "Dr. Ram Kairam's mission to provide parents, caregivers, and clinicians with clear, scientifically validated autism information.",
  ram_kairam_md:
    "Biography, clinical credentials, pediatric neurology background, and decades of autism care led by Dr. Ram Kairam.",
  youtube:
    "Watch Dr. Ram Kairam's official Autism Truths YouTube video lectures on early behavioral therapy, clinical cases, and family empowerment.",
  contact_autism_truths:
    "Send a question, resource suggestion, or message directly to the Autism Truths editorial team.",
  whatIsAutism:
    "An overview of Autism Spectrum Disorder, its lifelong developmental profile, genetic foundations, and foundational medical guides.",
  SignsAndSymtoms:
    "Early warning signs, communication and social differences, sensory sensitivities, and diagnostic criteria for identifying autism.",
  causes:
    "What scientific research tells us about the genetic and environmental factors behind autism—and why vaccines do not cause autism.",
  Simon_Baron_Cohen:
    "Selected autism research, sibling recurrence studies, genetics reports, and clinical articles curated by Dr. Kairam.",
  co_morbid_conditions:
    "Medical guides on conditions commonly associated with autism, including epilepsy, GI symptoms, anxiety, and intellectual disability.",
  dms_v:
    "Updates on the DSM-5 diagnostic criteria for Autism Spectrum Disorder and commentary from the DSM-5 Task Force.",
  evidence_based:
    "Scientifically validated interventions including Applied Behavior Analysis (ABA), TEACCH, PECS, and NYS Department of Health clinical guidelines.",
  possible_benefit:
    "Emerging and complementary behavioral, developmental, and social-communication approaches with preliminary evidence.",
  unproven_dangerous:
    "Critical medical reviews of unproven or potentially harmful autism treatments, including chelation, secretin, and facilitated communication.",
  for_symptoms:
    "Clinical guidance on medications, dietary considerations, and managing specific behavioral or medical symptoms.",
  SummaryofTreatmentsforAutismRamKairamMD:
    "Dr. Ram Kairam's side-by-side reference charts categorizing autism treatments by scientific evidence, benefit, and safety.",
  early_intervention:
    "New York State Early Intervention Program (EI) guides for infants and toddlers under age three.",
  committee_for_preschool_education:
    "Essential guidance on the Committee for Preschool Special Education (CPSE) process for children ages three to five.",
  department_of_education_of_newyork_city:
    "NYC Department of Education special education guides, parent rights handbooks, and school placement resources.",
  individualized_education_plan:
    "Step-by-step IEP planning guides for children under and over age three, plus advocacy and legal resources.",
  managing:
    "Practical family guidance covering a new diagnosis, caregiver support, daily living skills, transitions, and helpful tools.",
  newyorkrespurces:
    "Curated directory of New York State and New York City autism clinics, advocacy organizations, and family services.",
  Autism_Support_Groups:
    "Local and national parent and caregiver support networks for families navigating autism.",
  AutismSpeaksDirectoryofResourcesinNY:
    "Comprehensive New York state directory of diagnostic centers, therapists, schools, and community programs.",
};

function extractCleanProseIntro(html: string, slug: string): string {
  if (HUB_SUMMARIES[slug]) return HUB_SUMMARIES[slug];
  const pMatch = html.match(/<p[^>]*class="normalText"[^>]*>([\s\S]*?)<\/p>/i);
  if (pMatch) {
    const clean = pMatch[1]
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (clean.length > 30) return clean;
  }
  return "";
}

export default function SectionHubPage({ category }: { category: NavCategory }) {
  const sidebarItems = getSidebarItems();

  const cards = category.items.map((item) => {
    const slug = item.href.replace(/^\/|\/$/g, "");
    const page = getPageBySlug(slug);
    const html = page?.bodyHtml || "";
    const resourceCount = slug === "youtube" ? 4 : countResources(html);
    const previewLinks = extractPreviewLinks(html);
    const firstImage = extractFirstImage(html);
    const excerpt = extractCleanProseIntro(html, slug) || page?.excerpt || "";

    return {
      ...item,
      slug,
      excerpt,
      readMinutes: page?.readMinutes || 0,
      resourceCount,
      previewLinks,
      firstImage,
    };
  });

  return (
    <div className="w-full bg-white">
      {/* Crisp Colorful Section Header honoring the original Autism Truths palette */}
      <div
        style={{ backgroundColor: category.softBg, borderTopColor: category.color }}
        className="w-full border-t-2 border-b border-[#E2E2E2]"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-6 pb-4">
          <div className="flex flex-wrap items-center gap-3 text-[12px] tracking-[0.06em] text-[#666666] mb-1.5">
            <Link href="/" className="hover:text-[#0A6C8F]">
              Autism Truths
            </Link>
            <span aria-hidden="true">/</span>
            <span>{category.label}</span>
          </div>
          <h1 className="font-serif text-[32px] sm:text-[38px] font-semibold text-[#121212] leading-tight m-0">
            {category.label}
          </h1>
          <p className="mt-2 mb-0 text-[16px] text-[#4A4A4A] max-w-[68ch] leading-relaxed">
            {category.tagline}
          </p>

          <nav
            aria-label={`${category.label} topics`}
            className="mt-4 pt-3 border-t border-[#E6E3DA] flex flex-wrap items-center gap-x-6 gap-y-2"
          >
            <Link
              href={category.href}
              aria-current="page"
              style={{ borderBottomColor: category.color }}
              className="pb-1.5 text-[14px] font-semibold text-[#121212] border-b-2 transition-colors"
            >
              Overview
            </Link>
            {category.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="pb-1.5 text-[14px] font-normal text-[#555555] hover:text-[#121212] border-b-2 border-transparent transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Two-Column NYT Editorial Layout: Left A-to-Z Rail + Central Section Directory */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-10 items-start">
          <SidebarAtoZ items={sidebarItems} currentSlug="" />

          <div className="flex-1 min-w-0 w-full lg:border-l lg:border-[#E2E2E2] lg:pl-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cards.map((card) => (
                <section
                  key={card.href}
                  style={{ borderTopColor: category.color }}
                  className="bg-white border border-[#E2E2E2] border-t-2 p-6 flex flex-col justify-between transition-colors hover:bg-[#FCFBF8]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <h2 className="font-serif text-[21px] font-semibold text-[#121212] leading-snug m-0">
                          <Link
                            href={card.href}
                            className="hover:text-[#0A6C8F] transition-colors"
                          >
                            {card.label}
                          </Link>
                        </h2>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-[12px]">
                          <span
                            style={{ backgroundColor: category.softBg, color: category.color }}
                            className="inline-block px-2.5 py-0.5 rounded-[2px] font-semibold tracking-[0.02em]"
                          >
                            {card.slug === "youtube"
                              ? "4 playable video lectures"
                              : card.resourceCount > 0
                                ? `${card.resourceCount} ${card.resourceCount === 1 ? "resource" : "articles & guides"}`
                                : card.readMinutes > 0
                                  ? `${card.readMinutes} min read`
                                  : "Direct guide"}
                          </span>
                        </div>
                      </div>

                      {card.firstImage && (
                        <Link
                          href={card.href}
                          className="shrink-0 w-[88px] h-[88px] border border-[#DDD8CC] bg-[#FAF9F5] overflow-hidden block rounded-[2px]"
                          aria-hidden="true"
                          tabIndex={-1}
                        >
                          <img
                            src={card.firstImage}
                            alt=""
                            loading="lazy"
                            className={`w-full h-full object-cover ${getThumbPosition(card.firstImage)}`}
                          />
                        </Link>
                      )}
                    </div>

                    {card.excerpt && (
                      <p className="mt-3.5 mb-0 text-[14.5px] text-[#444444] leading-relaxed">
                        {card.excerpt}
                      </p>
                    )}

                    {card.previewLinks.length > 0 && (
                      <ul className="mt-4 pt-3 border-t border-[#EFEFEF] list-none m-0 p-0 space-y-1.5">
                        {card.previewLinks.map((pl) => (
                          <li key={pl.href} className="text-[13.5px] leading-snug">
                            {pl.isPdf ? (
                              <a
                                href={pl.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#0A6C8F] hover:text-[#121212] hover:underline underline-offset-2"
                              >
                                {pl.label} <span className="text-[11px] text-[#666666]">(PDF)</span>
                              </a>
                            ) : (
                              <Link
                                href={pl.href}
                                className="text-[#0A6C8F] hover:text-[#121212] hover:underline underline-offset-2"
                              >
                                {pl.label}
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="mt-4 pt-2">
                    <Link
                      href={card.href}
                      style={{ color: category.color }}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold hover:underline underline-offset-4"
                    >
                      <span>Open {card.label}</span>
                      <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
