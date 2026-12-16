import fs from "fs";
import path from "path";

const outDir = path.join(process.cwd(), "out");

function walkHtml(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, results);
    } else if (entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results;
}

const htmlFiles = walkHtml(outDir);
let brokenImages = [];
let brokenInternalLinks = [];
let brokenPdfs = [];
let jumpToSectionPages = [];
let emptyBlocks = [];
let legacyHeadings = [];
let unlinkedUrls = [];
let staleNotes = [];
let collapsedRefCount = 0;

for (const file of htmlFiles) {
  const rel = path.relative(outDir, file).replace(/\\/g, "/");
  if (rel === "404.html" || rel === "_not-found.html" || rel.startsWith("_not-found/")) continue;
  const html = fs.readFileSync(file, "utf8");

  if (html.includes("Jump to section")) {
    jumpToSectionPages.push(rel);
  }
  if (/<div class="at-block">\s*<\/div>/i.test(html)) {
    emptyBlocks.push(rel);
  }
  if (/<h[56]\b/i.test(html)) {
    legacyHeadings.push(rel);
  }
  if (/still under construction|Last Updated\s*:\s*October\s*30,\s*2008/i.test(html)) {
    staleNotes.push(rel);
  }
  collapsedRefCount += (html.match(/class="at-refs-collapse"/gi) || []).length;

  // Check for any unlinked plain-text URLs inside .at-content
  const contentMatch = html.match(/<div class="at-content">([\s\S]*?)<\/article>/i);
  if (contentMatch) {
    const tokens = contentMatch[1].match(/(<[^>]+>|[^<]+)/g) || [];
    let inA = 0;
    for (const tok of tokens) {
      if (tok.startsWith("<")) {
        if (/^<a\b/i.test(tok)) inA++;
        else if (/^<\/a>/i.test(tok)) inA = Math.max(0, inA - 1);
      } else if (inA === 0 && /\b(?:https?:\/\/|www\.)[^\s<>"'()]{4,}/i.test(tok)) {
        unlinkedUrls.push({ page: rel, sample: tok.trim().slice(0, 80) });
      }
    }
  }

  // Check all images
  for (const m of html.matchAll(/<img[^>]*src="([^"]+)"/gi)) {
    const src = m[1];
    if (src.startsWith("/")) {
      const target = path.join(outDir, decodeURIComponent(src));
      if (!fs.existsSync(target) || fs.statSync(target).size === 0) {
        brokenImages.push({ page: rel, src });
      }
    }
  }

  // Check all internal links & PDFs
  for (const m of html.matchAll(/href="(\/[^"#?]*)"/gi)) {
    const href = m[1];
    if (href.startsWith("/_next/") || href === "/favicon.ico" || href === "/") continue;
    const decoded = decodeURIComponent(href);
    if (decoded.toLowerCase().endsWith(".pdf")) {
      const target = path.join(outDir, decoded);
      if (!fs.existsSync(target)) {
        brokenPdfs.push({ page: rel, href });
      }
    } else if (!decoded.startsWith("/assets/")) {
      const asDir = path.join(outDir, decoded, "index.html");
      const asFile = path.join(outDir, decoded + ".html");
      const exact = path.join(outDir, decoded);
      if (!fs.existsSync(asDir) && !fs.existsSync(asFile) && !fs.existsSync(exact)) {
        brokenInternalLinks.push({ page: rel, href });
      }
    }
  }
}

console.log("=== FULL 147-PAGE STATIC SITE AUDIT ===");
console.log("Total HTML files audited:", htmlFiles.length);
console.log("Broken images:", brokenImages.length, brokenImages.slice(0, 5));
console.log("Broken internal links:", brokenInternalLinks.length, brokenInternalLinks.slice(0, 10));
console.log("Broken local PDFs:", brokenPdfs.length, brokenPdfs.slice(0, 5));
console.log("Jump to section occurrences:", jumpToSectionPages.length, jumpToSectionPages.slice(0, 5));
console.log("Empty at-block divs:", emptyBlocks.length);
console.log("Legacy h5/h6 headings:", legacyHeadings.length);
console.log("Unlinked plain-text URLs:", unlinkedUrls.length, unlinkedUrls.slice(0, 5));
console.log("Stale update/construction notes:", staleNotes.length, staleNotes);
console.log("Collapsed References drawers:", collapsedRefCount);
