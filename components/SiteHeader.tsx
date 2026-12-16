"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PRIMARY_NAV } from "@/lib/navigation";
import AutismTruthsLogo, { PERSONIFIED_PUZZLE_PATH } from "./AutismTruthsLogo";

interface SearchDoc {
  slug: string;
  title: string;
  section: string;
  excerpt: string;
  text: string;
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightInline(text: string, terms: string[]) {
  if (!terms.length) return text;
  const regex = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  return text.split(regex).map((part, i) =>
    terms.some((t) => part.toLowerCase() === t.toLowerCase()) ? (
      <mark key={i} className="bg-[#FFF0A6] text-[#121212] px-0.5 rounded-[2px]">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function makeSnippet(text: string, terms: string[], fallback: string) {
  if (!terms.length || !text) return fallback.slice(0, 120);
  const lower = text.toLowerCase();
  const idx = lower.indexOf(terms[0]);
  if (idx === -1) return fallback.slice(0, 120);
  const start = Math.max(0, idx - 40);
  const end = Math.min(text.length, idx + 95);
  return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
}

export default function SiteHeader() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [searchDocs, setSearchDocs] = useState<SearchDoc[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  function handleLogoClick(e: React.MouseEvent) {
    e.preventDefault();
    if (refreshing) return;
    setRefreshing(true);
    setShowSuggestions(false);
    setOpenMenu(null);
    setMobileOpen(false);
    window.setTimeout(() => {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      router.push("/");
    }, 350);
    window.setTimeout(() => setRefreshing(false), 1050);
  }

  // Lazy-load search index on first focus so live Ctrl+F-style recommendations are instant
  function ensureSearchIndex() {
    if (searchDocs.length > 0) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    fetch(`${base}/assets/search-index.json`)
      .then((r) => r.json())
      .then((data: SearchDoc[]) => setSearchDocs(data))
      .catch(() => {});
  }

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const terms = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter((t) => t.length >= 2),
    [query]
  );

  const suggestions = useMemo(() => {
    if (!terms.length || searchDocs.length === 0) return [];
    const matches: SearchDoc[] = [];
    for (const doc of searchDocs) {
      const hay = `${doc.title} ${doc.section} ${doc.text}`.toLowerCase();
      if (terms.every((t) => hay.includes(t))) {
        matches.push(doc);
        if (matches.length >= 6) break;
      }
    }
    return matches;
  }, [searchDocs, terms]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setShowSuggestions(false);
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/search/");
      return;
    }
    router.push(`/search/?q=${encodeURIComponent(trimmed)}`);
    setMobileOpen(false);
  }

  return (
    <header className="w-full bg-white relative">
      {/* Clean Static Editorial Overlay on Logo Click (~1s hold) */}
      {refreshing && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[100] pointer-events-none flex flex-col bg-[#FAF9F5] at-editorial-hold"
        >
          <div className="h-[3px] w-full flex shrink-0">
            <div className="flex-1 bg-[#DF772E]" />
            <div className="flex-1 bg-[#0A6C8F]" />
            <div className="flex-1 bg-[#0E7C7B]" />
            <div className="flex-1 bg-[#1F6B24]" />
            <div className="flex-1 bg-[#A6006D]" />
          </div>
          <div className="flex-1 flex flex-col items-center justify-center gap-3">
            <svg viewBox="0 0 64 64" fill="none" className="w-16 h-16">
              <path d={PERSONIFIED_PUZZLE_PATH} fill="#C81919" />
            </svg>
            <span
              style={{ fontFamily: 'var(--font-montserrat), Verdana, sans-serif' }}
              className="font-extrabold text-[22px] tracking-[-0.015em] text-[#D81616]"
            >
              AutismTruths
            </span>
          </div>
          <div className="h-[1px] w-full bg-[#121212] shrink-0" />
        </div>
      )}

      {/* Slim 3px 5-color puzzle accent line */}
      <div className="h-[3px] w-full flex">
        <div className="flex-1 bg-[#DF772E]" />
        <div className="flex-1 bg-[#0A6C8F]" />
        <div className="flex-1 bg-[#0E7C7B]" />
        <div className="flex-1 bg-[#1F6B24]" />
        <div className="flex-1 bg-[#A6006D]" />
      </div>

      {/* Top Editorial Utility Row */}
      <div className="bg-white">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 py-2 flex items-center justify-between gap-4 text-[13px] font-normal text-[#555555]">
          <div className="hidden md:flex items-center gap-4">
            <Link href="/" className="hover:text-[#121212] transition-colors">
              Home
            </Link>
            <span className="text-[#CCCCCC]" aria-hidden="true">|</span>
            <Link href="/ram_kairam_md/" className="hover:text-[#121212] transition-colors">
              Ram Kairam, MD
            </Link>
            <span className="text-[#CCCCCC]" aria-hidden="true">|</span>
            <Link href="/contact_autism_truths/" className="hover:text-[#121212] transition-colors">
              Contact
            </Link>
          </div>

          {/* Live Keyword Search with Highlighted Recommendations Dropdown */}
          <div ref={searchBoxRef} className="relative ml-auto">
            <form
              onSubmit={handleSearch}
              role="search"
              aria-label="Site search"
              className="flex items-center border-b border-[#CCCCCC] focus-within:border-[#121212]"
            >
              <label htmlFor="site-search-input" className="sr-only">
                Search Autism Truths
              </label>
              <input
                id="site-search-input"
                type="search"
                value={query}
                onFocus={() => {
                  ensureSearchIndex();
                  setShowSuggestions(true);
                }}
                onChange={(e) => {
                  ensureSearchIndex();
                  setQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Search & highlight keywords..."
                className="w-44 sm:w-64 py-1 px-1.5 text-[13.5px] font-normal bg-transparent text-[#121212] placeholder:text-[#767676] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="px-2 py-1 text-[12px] uppercase tracking-[0.08em] text-[#121212] hover:text-[#0A6C8F] transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>

            {showSuggestions && terms.length > 0 && (
              <div className="absolute right-0 top-full mt-1.5 w-[320px] sm:w-[420px] bg-white border border-[#121212] shadow-xl z-50">
                {suggestions.length === 0 ? (
                  <div className="p-3.5 text-[13px] text-[#666666]">
                    No articles match &ldquo;{query.trim()}&rdquo;
                  </div>
                ) : (
                  <>
                    <ul className="list-none m-0 p-0 divide-y divide-[#EFEFEF] max-h-[360px] overflow-y-auto">
                      {suggestions.map((doc) => (
                        <li key={doc.slug}>
                          <Link
                            href={`/${doc.slug}/?hl=${encodeURIComponent(query.trim())}`}
                            onClick={() => setShowSuggestions(false)}
                            className="block px-4 py-3 hover:bg-[#FAF9F5] transition-colors"
                          >
                            <span className="text-[10.5px] uppercase tracking-[0.1em] text-[#0A6C8F] block">
                              {doc.section}
                            </span>
                            <span className="font-serif text-[15px] text-[#121212] block mt-0.5">
                              {highlightInline(doc.title, terms)}
                            </span>
                            <span className="text-[12.5px] text-[#555555] block mt-1 leading-snug">
                              {highlightInline(makeSnippet(doc.text, terms, doc.excerpt), terms)}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="border-t border-[#E5E5E5] bg-[#FAF9F5] px-4 py-2 text-right">
                      <button
                        type="button"
                        onClick={handleSearch}
                        className="text-[12px] text-[#0A6C8F] hover:underline cursor-pointer"
                      >
                        View all results for &ldquo;{query.trim()}&rdquo; &rarr;
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="lg:hidden px-3 py-1 border border-[#121212] text-[12px] uppercase tracking-[0.08em] text-[#121212]"
          >
            {mobileOpen ? "Close" : "Sections"}
          </button>
        </div>
      </div>

      {/* Centered Masthead — Full-Bleed Vibrant Colorful Puzzle Backdrop on Pure White */}
      <div
        className="relative overflow-hidden bg-white"
        style={{
          backgroundImage: `url('${process.env.NEXT_PUBLIC_BASE_PATH || ""}/assets/images/masthead-puzzle-bg.jpg')`,
          backgroundSize: "100% auto",
          backgroundPosition: "center center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Soft vertical white fade top & bottom so puzzle pieces blend seamlessly with zero hard cutoffs */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to bottom, #ffffff 0%, rgba(255,255,255,0) 20%, rgba(255,255,255,0) 80%, #ffffff 100%)",
          }}
        />
        {/* Soft white center shield on mobile so logo stays crisp over the puzzle pieces */}
        <div
          aria-hidden="true"
          className="absolute inset-0 md:hidden pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 78% 92% at 50% 50%, rgba(255, 255, 255, 0.96) 55%, rgba(255, 255, 255, 0.2) 100%)",
          }}
        />
        <div className="relative z-20 max-w-[1380px] mx-auto px-4 sm:px-8 py-9 sm:py-11 flex items-center justify-center">
          <Link
            href="/"
            onClick={handleLogoClick}
            className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A6C8F] rounded"
          >
            <AutismTruthsLogo />
          </Link>
        </div>
      </div>

      {/* Desktop Double-Rule Editorial Navigation Bar */}
      <nav
        aria-label="Primary navigation"
        className="hidden lg:block w-full border-t border-[#121212] border-b-[3px] border-double border-b-[#121212] bg-white"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8">
          <ul className="flex items-center justify-center gap-8 list-none m-0 p-0">
            {PRIMARY_NAV.map((cat) => {
              const isOpen = openMenu === cat.id;
              return (
                <li
                  key={cat.id}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(cat.id)}
                  onMouseLeave={() => setOpenMenu(null)}
                >
                  <Link
                    href={cat.href}
                    onFocus={() => setOpenMenu(cat.id)}
                    style={{
                      borderBottomColor: isOpen ? cat.color : "transparent",
                    }}
                    className="flex items-center gap-2 py-3 text-[14px] font-normal text-[#121212] hover:text-[#0A6C8F] border-b-2 transition-colors"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-3.5 h-3.5 shrink-0"
                      fill={cat.color}
                      aria-hidden="true"
                    >
                      <path d="M10.5 4.5a2 2 0 1 1 3 0V6h4a1.5 1.5 0 0 1 1.5 1.5v3.2a2 2 0 1 0 0 2.6V17.5A1.5 1.5 0 0 1 17.5 19H14v-1.2a2 2 0 1 0-4 0V19H6.5A1.5 1.5 0 0 1 5 17.5v-4.2a2 2 0 1 1 0-2.6V7.5A1.5 1.5 0 0 1 6.5 6h4V4.5Z" />
                    </svg>
                    <span>{cat.label}</span>
                  </Link>

                  {isOpen && (
                    <div className="absolute left-0 top-full z-50 min-w-[260px] pt-0.5">
                      <ul
                        style={{ borderTopColor: cat.color }}
                        className="bg-white border border-[#DCDCDC] border-t-2 shadow-lg py-2 list-none m-0"
                      >
                        {cat.items.map((item) => (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setOpenMenu(null)}
                              className="block px-4 py-2 text-[14px] font-normal text-[#222222] hover:bg-[#FAF9F5] hover:text-[#0A6C8F] transition-colors"
                            >
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-b border-[#121212] bg-[#FAF9F5] px-4 py-3"
        >
          <ul className="divide-y divide-[#E5E5E5] list-none m-0 p-0">
            {PRIMARY_NAV.map((cat) => {
              const expanded = mobileExpanded === cat.id;
              return (
                <li key={cat.id} className="py-2">
                  <div className="flex items-center justify-between">
                    <Link
                      href={cat.href}
                      onClick={() => setMobileOpen(false)}
                      className="text-[15px] font-medium text-[#121212]"
                    >
                      {cat.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setMobileExpanded(expanded ? null : cat.id)}
                      aria-expanded={expanded}
                      aria-label={`Toggle ${cat.label} submenu`}
                      className="px-2.5 py-0.5 text-sm text-[#555555]"
                    >
                      {expanded ? "−" : "+"}
                    </button>
                  </div>
                  {expanded && (
                    <ul className="mt-2 space-y-1.5 list-none m-0 pl-3 border-l-2 border-[#DF772E]">
                      {cat.items.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className="block py-1 text-[14px] font-normal text-[#363636] hover:text-[#0A6C8F]"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
