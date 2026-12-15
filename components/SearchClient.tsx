"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";

interface SearchDoc {
  slug: string;
  title: string;
  section: string;
  heading: string;
  excerpt: string;
  text: string;
}

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderHighlighted(text: string, terms: string[]) {
  if (!terms.length) return text;
  const regex = new RegExp(`(${terms.map(escapeRegExp).join("|")})`, "gi");
  const parts = text.split(regex);
  return parts.map((part, i) =>
    terms.some((t) => part.toLowerCase() === t.toLowerCase()) ? (
      <mark key={i} className="bg-[#FFF0A6] text-[#121212] px-0.5 rounded-[2px]">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

function getContextualSnippet(text: string, terms: string[], fallback: string) {
  if (!terms.length || !text) return fallback;
  const lower = text.toLowerCase();
  let firstPos = -1;
  for (const t of terms) {
    const idx = lower.indexOf(t.toLowerCase());
    if (idx !== -1 && (firstPos === -1 || idx < firstPos)) {
      firstPos = idx;
    }
  }
  if (firstPos === -1) return fallback;
  const start = Math.max(0, firstPos - 90);
  const end = Math.min(text.length, firstPos + 190);
  return (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
}

export default function SearchClient() {
  const [query, setQuery] = useState("");
  const [docs, setDocs] = useState<SearchDoc[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q") || "";
    setQuery(initialQ);

    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    fetch(`${base}/assets/search-index.json`)
      .then((res) => res.json())
      .then((data: SearchDoc[]) => {
        setDocs(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const terms = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter((t) => t.length >= 2),
    [query]
  );

  const results = useMemo(() => {
    if (!terms.length) return docs;
    return docs
      .map((doc) => {
        const haystack = `${doc.title} ${doc.section} ${doc.heading} ${doc.text}`.toLowerCase();
        if (!terms.every((t) => haystack.includes(t))) return null;
        let count = 0;
        for (const t of terms) {
          const matches = haystack.match(new RegExp(escapeRegExp(t), "g"));
          count += matches ? matches.length : 0;
        }
        return { doc, count };
      })
      .filter((x): x is { doc: SearchDoc; count: number } => x !== null)
      .sort((a, b) => b.count - a.count)
      .map((x) => x.doc);
  }, [docs, terms]);

  return (
    <div className="w-full bg-white min-h-[540px]">
      <div className="w-full border-b border-[#E2E2E2] bg-[#FAF9F5]">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-7">
          <h1 className="font-serif text-[32px] font-semibold text-[#121212] m-0">
            Search Autism Truths
          </h1>
          <p className="text-[15px] text-[#555555] m-0 mt-1">
            Type any keyword to see highlighted matches across all {docs.length || 136} articles. Opening a result highlights every match inside the article.
          </p>

          <div className="mt-5 flex items-center gap-3 max-w-2xl">
            <label htmlFor="search-page-input" className="sr-only">
              Search articles
            </label>
            <input
              id="search-page-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search keywords (e.g., ABA, genetics, IEP, speech, vaccines)..."
              className="flex-1 border border-[#121212] bg-white px-4 py-2.5 text-[15px] text-[#121212] placeholder:text-[#767676] focus:outline-none focus:ring-2 focus:ring-[#0A6C8F]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="px-4 py-2.5 border border-[#CCCCCC] bg-white text-[13px] text-[#333333] hover:border-[#121212] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-[1100px] mx-auto px-4 sm:px-8 py-8">
        {loading ? (
          <p className="text-[15px] text-[#666666]">Loading search index…</p>
        ) : (
          <>
            <p className="text-[13px] uppercase tracking-[0.08em] text-[#666666] pb-3 border-b border-[#121212] mb-4">
              Showing {results.length} {results.length === 1 ? "result" : "results"}
              {query.trim() ? ` for “${query.trim()}”` : " (all pages)"}
            </p>

            {results.length === 0 ? (
              <div className="bg-[#FAF9F5] border border-[#E2E2E2] p-6 text-[15px] text-[#363636]">
                No matching pages found. Try another keyword or browse{" "}
                <Link href="/whatIsAutism/" className="text-[#0A6C8F] underline">
                  Understanding Autism
                </Link>
                .
              </div>
            ) : (
              <ul className="divide-y divide-[#EAEAEA] list-none m-0 p-0">
                {results.map((doc) => {
                  const snippet = getContextualSnippet(doc.text, terms, doc.excerpt);
                  const href = query.trim()
                    ? `/${doc.slug}/?hl=${encodeURIComponent(query.trim())}`
                    : `/${doc.slug}/`;
                  return (
                    <li key={doc.slug} className="py-5">
                      <span className="text-[11px] uppercase tracking-[0.12em] text-[#0A6C8F]">
                        {doc.section}
                      </span>
                      <div className="mt-1">
                        <Link
                          href={href}
                          className="font-serif text-[20px] font-semibold text-[#121212] hover:text-[#0A6C8F] hover:underline"
                        >
                          {renderHighlighted(doc.title, terms)}
                        </Link>
                      </div>
                      {snippet && (
                        <p className="mt-2 text-[14.5px] leading-relaxed text-[#444444] m-0 max-w-[74ch]">
                          {renderHighlighted(snippet, terms)}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}
