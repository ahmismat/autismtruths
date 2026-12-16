import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");

// Check & fix any at-split-list that accidentally spanned multiple <ul class="titlw_sub_list">
let fixedPages = 0;

for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const fp = path.join(dir, f);
  const d = JSON.parse(fs.readFileSync(fp, "utf8"));
  let html = d.bodyHtml || "";
  if (!html.includes("at-split-list")) continue;

  const markerStart = '<div class="at-split-list"><div class="at-split-main">';
  const markerEnd = '</div><aside class="at-split-aside">';

  let changed = false;
  let searchFrom = 0;

  while (true) {
    const startIdx = html.indexOf(markerStart, searchFrom);
    if (startIdx === -1) break;
    const endIdx = html.indexOf(markerEnd, startIdx);
    if (endIdx === -1) break;

    const inner = html.slice(startIdx + markerStart.length, endIdx);
    const ulMatches = [...inner.matchAll(/<ul\s+class="titlw_sub_list"[^>]*>/gi)];

    if (ulMatches.length > 1) {
      // Move markerStart right before the LAST <ul class="titlw_sub_list"> inside inner!
      const lastUl = ulMatches[ulMatches.length - 1];
      const beforeLastUl = inner.slice(0, lastUl.index);
      const fromLastUl = inner.slice(lastUl.index);
      const newSegment = beforeLastUl + markerStart + fromLastUl;

      html = html.slice(0, startIdx) + newSegment + html.slice(endIdx);
      console.log(`Fixed MULTI-UL (${ulMatches.length} ULs) in ${d.slug}`);
      changed = true;
      searchFrom = startIdx + newSegment.length + markerEnd.length;
    } else {
      searchFrom = endIdx + markerEnd.length;
    }
  }

  if (changed) {
    d.bodyHtml = html;
    fs.writeFileSync(fp, JSON.stringify(d, null, 2), "utf8");
    fixedPages++;
  }
}

console.log("Total pages fixed:", fixedPages);
