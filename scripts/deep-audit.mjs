import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

const issues = {
  emptyP: [],
  tripleBr: [],
  inlineStyles: [],
  unpairedHeadingTags: [],
  strayEmptyDivs: [],
  duplicateTitleH2: [],
  allCapsHeadings: [],
  rawUrlsInText: [],
  tinyOrEmptyPages: [],
};

for (const f of files) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const html = d.bodyHtml || "";

  if (/<p[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/i.test(html)) {
    issues.emptyP.push(d.slug);
  }
  if (/(?:<br\s*\/?>\s*){3,}/i.test(html)) {
    issues.tripleBr.push(d.slug);
  }
  if (/style="[^"]+"/i.test(html)) {
    const m = html.match(/style="[^"]+"/gi) || [];
    issues.inlineStyles.push({ slug: d.slug, count: m.length, sample: m[0] });
  }
  if (/<h[56]\b/i.test(html)) {
    const m = html.match(/<h[56]\b[^>]*>/gi) || [];
    issues.unpairedHeadingTags.push({ slug: d.slug, count: m.length });
  }
  if (/<div class="at-block">\s*<\/div>/i.test(html)) {
    issues.strayEmptyDivs.push(d.slug);
  }
  const h2s = [...html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, "").trim()
  );
  if (h2s.length > 1) {
    issues.duplicateTitleH2.push({ slug: d.slug, h2s });
  }
  for (const h of h2s) {
    if (h.length > 8 && h === h.toUpperCase() && /[A-Z]/.test(h)) {
      issues.allCapsHeadings.push({ slug: d.slug, h });
    }
  }
  if ((d.wordCount || 0) < 25 && d.slug !== "contact_autism_truths") {
    issues.tinyOrEmptyPages.push({ slug: d.slug, wordCount: d.wordCount, title: d.title });
  }
}

console.log("=== DEEP-DIVE AUDIT SUMMARY ===");
console.log("emptyP:", issues.emptyP.length, issues.emptyP.slice(0, 10));
console.log("tripleBr:", issues.tripleBr.length, issues.tripleBr.slice(0, 10));
console.log("inlineStyles:", issues.inlineStyles.length, issues.inlineStyles.slice(0, 10));
console.log("h5/h6 tags:", issues.unpairedHeadingTags.length, issues.unpairedHeadingTags.slice(0, 10));
console.log("strayEmptyDivs:", issues.strayEmptyDivs.length, issues.strayEmptyDivs.slice(0, 10));
console.log("multiple H2s:", issues.duplicateTitleH2.length, issues.duplicateTitleH2.slice(0, 10));
console.log("ALL CAPS H2s:", issues.allCapsHeadings.length, issues.allCapsHeadings);
console.log("tiny pages (<25w):", issues.tinyOrEmptyPages.length, issues.tinyOrEmptyPages);
