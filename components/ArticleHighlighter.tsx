"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

interface ArticleHighlighterProps {
  containerSelector?: string;
}

export default function ArticleHighlighter({
  containerSelector = ".at-content",
}: ArticleHighlighterProps) {
  const [term, setTerm] = useState("");
  const [matchCount, setMatchCount] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const marksRef = useRef<HTMLElement[]>([]);

  const clearHighlights = useCallback(() => {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    const marks = container.querySelectorAll("mark.at-hl");
    marks.forEach((mark) => {
      const parent = mark.parentNode;
      if (!parent) return;
      parent.replaceChild(document.createTextNode(mark.textContent || ""), mark);
      parent.normalize();
    });
    marksRef.current = [];
    setMatchCount(0);
    setActiveIndex(0);
  }, [containerSelector]);

  const applyHighlights = useCallback(
    (query: string, scrollToFirst = true) => {
      clearHighlights();
      const cleaned = query.trim();
      if (cleaned.length < 2) return;

      const container = document.querySelector(containerSelector);
      if (!container) return;

      const words = cleaned
        .split(/\s+/)
        .filter((w) => w.length >= 2)
        .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
      if (words.length === 0) return;

      const regex = new RegExp(`(${words.join("|")})`, "gi");
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      const textNodes: Text[] = [];
      let current = walker.nextNode();
      while (current) {
        const parentTag = current.parentElement?.tagName?.toLowerCase();
        if (
          parentTag &&
          parentTag !== "script" &&
          parentTag !== "style" &&
          parentTag !== "mark" &&
          current.nodeValue &&
          regex.test(current.nodeValue)
        ) {
          textNodes.push(current as Text);
        }
        regex.lastIndex = 0;
        current = walker.nextNode();
      }

      const createdMarks: HTMLElement[] = [];
      for (const node of textNodes) {
        const text = node.nodeValue || "";
        regex.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        let match: RegExpExecArray | null;
        while ((match = regex.exec(text)) !== null) {
          if (match.index > lastIdx) {
            frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
          }
          const mark = document.createElement("mark");
          mark.className = "at-hl";
          mark.textContent = match[0];
          frag.appendChild(mark);
          createdMarks.push(mark);
          lastIdx = match.index + match[0].length;
        }
        if (lastIdx < text.length) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx)));
        }
        node.parentNode?.replaceChild(frag, node);
      }

      marksRef.current = createdMarks;
      setMatchCount(createdMarks.length);
      if (createdMarks.length > 0) {
        setActiveIndex(0);
        createdMarks[0].classList.add("at-hl-active");
        if (scrollToFirst) {
          createdMarks[0].scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    },
    [clearHighlights, containerSelector]
  );

  // Auto-highlight when arriving from Search with ?hl=<query>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hl = params.get("hl") || "";
    if (hl) {
      setTerm(hl);
      // Slight delay to ensure article DOM is painted
      const id = window.setTimeout(() => applyHighlights(hl, true), 80);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [applyHighlights]);

  function jumpTo(nextIdx: number) {
    const marks = marksRef.current;
    if (marks.length === 0) return;
    const wrapped = (nextIdx + marks.length) % marks.length;
    marks.forEach((m) => m.classList.remove("at-hl-active"));
    marks[wrapped].classList.add("at-hl-active");
    marks[wrapped].scrollIntoView({ behavior: "smooth", block: "center" });
    setActiveIndex(wrapped);
  }

  function handleChange(val: string) {
    setTerm(val);
    applyHighlights(val, false);
  }

  return (
    <div
      role="search"
      aria-label="Find and highlight words in this article"
      className="mb-6 pb-4 border-b border-[#E5E5E5] flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-md">
        <label htmlFor="article-find-input" className="text-[12px] uppercase tracking-[0.1em] text-[#666666] shrink-0">
          Find in page:
        </label>
        <input
          id="article-find-input"
          type="search"
          value={term}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && matchCount > 0) {
              e.preventDefault();
              jumpTo(e.shiftKey ? activeIndex - 1 : activeIndex + 1);
            }
          }}
          placeholder="Highlight keywords..."
          className="flex-1 border-b border-[#CCCCCC] bg-transparent py-1 px-1.5 text-[14px] text-[#121212] placeholder:text-[#888888] focus:outline-none focus:border-[#121212]"
        />
      </div>

      {term.trim().length >= 2 && (
        <div className="flex items-center gap-2 text-[13px] text-[#444444]">
          <span>
            {matchCount > 0
              ? `${activeIndex + 1} of ${matchCount} matches`
              : "0 matches"}
          </span>
          {matchCount > 0 && (
            <>
              <button
                type="button"
                onClick={() => jumpTo(activeIndex - 1)}
                aria-label="Previous match"
                className="px-2 py-0.5 border border-[#CCCCCC] hover:border-[#121212] text-xs cursor-pointer"
              >
                &uarr;
              </button>
              <button
                type="button"
                onClick={() => jumpTo(activeIndex + 1)}
                aria-label="Next match"
                className="px-2 py-0.5 border border-[#CCCCCC] hover:border-[#121212] text-xs cursor-pointer"
              >
                &darr;
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setTerm("");
              clearHighlights();
            }}
            className="text-xs text-[#666666] hover:text-[#121212] underline cursor-pointer ml-1"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
