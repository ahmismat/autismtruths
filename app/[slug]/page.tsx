import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SidebarAtoZ from "@/components/SidebarAtoZ";
import ContactForm from "@/components/ContactForm";
import ArticleComments from "@/components/ArticleComments";
import YouTubeSection from "@/components/YouTubeSection";
import ArticleHighlighter from "@/components/ArticleHighlighter";
import ThreeCircleMedallion from "@/components/ThreeCircleMedallion";
import {
  getAllPageIndex,
  getPageBySlug,
  getSidebarItems,
} from "@/lib/content";

export function generateStaticParams() {
  const pages = getAllPageIndex();
  return pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getPageBySlug(slug);
  if (!page) {
    return { title: "Page Not Found | Autism Truths" };
  }
  return {
    title: page.rawTitle,
    description: page.excerpt || `Autism Truths - ${page.title}`,
  };
}

export default async function SubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getPageBySlug(slug);
  if (!page) {
    notFound();
  }

  const sidebarItems = getSidebarItems();
  const isContact = slug === "contact_autism_truths";

  return (
    <div className="w-full bg-white">
      {/* Crisp NYT-Style Section Header with Signature 3-Circle Children Medallion */}
      <div className="w-full border-b border-[#E2E2E2] bg-[#FAF9F5]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-5 flex items-center justify-between gap-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3 text-[12px] uppercase tracking-[0.12em] text-[#666666] mb-1.5">
              <div>
                <Link href="/" className="hover:text-[#0A6C8F]">
                  Autism Truths
                </Link>{" "}
                / {page.section}
              </div>
              {!isContact && page.readMinutes && page.wordCount && page.wordCount > 120 && (
                <>
                  <span aria-hidden="true">&bull;</span>
                  <span>{page.readMinutes} min read</span>
                </>
              )}
            </div>
            <h1 className="font-serif text-[30px] sm:text-[36px] font-semibold text-[#121212] leading-tight m-0">
              {page.section}
            </h1>
          </div>
          <ThreeCircleMedallion />
        </div>
      </div>

      {/* Two-Column NYT Editorial Layout: Left A-to-Z Rail + Wide Clean Reading Column */}
      <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-10 items-start">
          <SidebarAtoZ items={sidebarItems} currentSlug={slug} />

          <article className="flex-1 min-w-0 w-full lg:border-l lg:border-[#E2E2E2] lg:pl-10">
            {isContact ? (
              <ContactForm />
            ) : (
              <>
                <ArticleHighlighter />
                {page.toc && page.toc.length >= 3 && (
                  <nav
                    aria-label="In this page"
                    className="mb-7 pb-5 border-b border-[#E5E5E5] bg-[#FAF9F5] p-4 border"
                  >
                    <p className="text-[12px] uppercase tracking-[0.1em] text-[#555555] m-0 mb-2.5">
                      Jump to section
                    </p>
                    <ul className="list-none m-0 p-0 flex flex-wrap gap-x-5 gap-y-2 text-[14px]">
                      {page.toc.map((item) => (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className="text-[#0A6C8F] hover:text-[#121212] hover:underline underline-offset-4"
                          >
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )}
                <div
                  className="at-content"
                  dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
                />
                {(slug === "ram_kairam_md" || slug === "what_is_autismtruths") && (
                  <YouTubeSection />
                )}
                {page.hasComments && <ArticleComments slug={slug} />}
              </>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
