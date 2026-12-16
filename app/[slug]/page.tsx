import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SidebarAtoZ from "@/components/SidebarAtoZ";
import ContactForm from "@/components/ContactForm";
import ArticleComments from "@/components/ArticleComments";
import ArticleHighlighter from "@/components/ArticleHighlighter";
import {
  getAllPageIndex,
  getPageBySlug,
  getSidebarItems,
} from "@/lib/content";
import { PRIMARY_NAV } from "@/lib/navigation";

function getSectionCategory(section: string, slug: string) {
  const normalized = section.toLowerCase();
  if (slug === "contact_autism_truths" || normalized.includes("about") || normalized.includes("contact")) {
    return PRIMARY_NAV.find((c) => c.id === "about") || null;
  }
  if (normalized.includes("understanding")) {
    return PRIMARY_NAV.find((c) => c.id === "understanding") || null;
  }
  if (normalized.includes("treatment")) {
    return PRIMARY_NAV.find((c) => c.id === "treatments") || null;
  }
  if (normalized.includes("education")) {
    return PRIMARY_NAV.find((c) => c.id === "education") || null;
  }
  if (normalized.includes("family")) {
    return PRIMARY_NAV.find((c) => c.id === "family") || null;
  }
  return (
    PRIMARY_NAV.find((c) =>
      c.items.some((item) => item.href.replace(/^\/|\/$/g, "") === slug)
    ) || null
  );
}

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
  const category = getSectionCategory(page.section, slug);
  const displaySection = category ? category.label : page.section;

  return (
    <div className="w-full bg-white">
      {/* Crisp Section Header tinted with the original Autism Truths section palette */}
      <div
        style={{
          backgroundColor: category ? category.softBg : "#FAF9F5",
          borderTopColor: category ? category.color : "#0A6C8F",
        }}
        className="w-full border-t-2 border-b border-[#E2E2E2]"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-5 pb-4">
          <div className="flex flex-wrap items-center gap-3 text-[12px] tracking-[0.06em] text-[#666666] mb-1.5">
            <div>
              <Link href="/" className="hover:text-[#0A6C8F]">
                Autism Truths
              </Link>{" "}
              /{" "}
              {category ? (
                <Link href={category.href} className="hover:text-[#0A6C8F]">
                  {displaySection}
                </Link>
              ) : (
                displaySection
              )}
            </div>
            {!isContact && page.readMinutes && page.wordCount && page.wordCount > 120 && (
              <>
                <span aria-hidden="true">&bull;</span>
                <span>{page.readMinutes} min read</span>
              </>
            )}
          </div>
          <h1 className="font-serif text-[30px] sm:text-[36px] font-semibold text-[#121212] leading-tight m-0">
            {displaySection}
          </h1>

          {category && category.items.length > 1 && (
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
                const itemSlug = item.href.replace(/^\/|\/$/g, "");
                const isActive = itemSlug === slug;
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
          )}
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
                <div
                  className="at-content"
                  dangerouslySetInnerHTML={{ __html: page.bodyHtml }}
                />
                {page.hasComments && <ArticleComments slug={slug} />}
              </>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
