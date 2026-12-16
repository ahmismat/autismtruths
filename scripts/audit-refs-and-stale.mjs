import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

const refPages = [];
const staleNotices = [];

for (const f of files) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const html = d.bodyHtml || "";

  // 1. Find References / Citations / Sources / Footnotes headings
  const refMatches = [
    ...html.matchAll(
      /<(?:h[234]|p|div|strong|b)[^>]*>\s*(?:<[^>]+>\s*)*(References|Bibliography|Citations|Footnotes|Works Cited|Sources|Selected References|References\s*and\s*Notes|Reference List|Additional Resources|Related Links|External Links)\s*:?\s*(?:<\/[^>]+>\s*)*<\/(?:h[234]|p|div|strong|b)>/gi
    ),
  ];
  if (refMatches.length > 0) {
    refPages.push({
      slug: d.slug,
      headings: refMatches.map((m) => m[1]),
      tailLen: html.length - refMatches[refMatches.length - 1].index,
    });
  }

  // 2. Find stale "updated later / coming soon / under construction / not yet" phrases
  const plain = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const staleRegex =
    /(?:will be updated|under construction|coming soon|to be added|being updated|not yet available|check back soon|updated soon|page is being|this section will be|last updated|page last reviewed|last reviewed|last modified)[^.!?]{0,140}[.!?]?/gi;
  const sm = [...plain.matchAll(staleRegex)];
  if (sm.length > 0) {
    staleNotices.push({ slug: d.slug, matches: sm.map((m) => m[0].trim()) });
  }
}

console.log("=== PAGES WITH REFERENCES/SOURCES HEADINGS (" + refPages.length + ") ===");
for (const r of refPages) {
  console.log(`${r.slug.padEnd(55)} headings=${JSON.stringify(r.headings)} tailChars=${r.tailLen}`);
}
console.log("\n=== PAGES WITH STALE/UPDATE NOTICES (" + staleNotices.length + ") ===");
for (const s of staleNotices) {
  console.log(`${s.slug}:`);
  for (const m of s.matches) console.log("   -", m);
}
