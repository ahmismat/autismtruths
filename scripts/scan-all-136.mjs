import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const PAGES_DIR = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json")).sort();

const pagesWithTables = [];
const pagesWithBrWalls = [];
const pagesWithLowercaseStart = [];
const pagesWithLongP = [];
const pagesWithDuplicateH2 = [];

for (const f of files) {
  const p = JSON.parse(fs.readFileSync(path.join(PAGES_DIR, f), "utf8"));
  const html = p.bodyHtml || "";
  const $ = cheerio.load(`<div id="__r__">${html}</div>`, null, false);
  const $r = $("#__r__");

  const tableCount = $r.find("table").length;
  if (tableCount > 0) {
    pagesWithTables.push({ slug: p.slug, tables: tableCount });
  }

  const brCount = $r.find("br").length;
  if (brCount >= 6) {
    pagesWithBrWalls.push({ slug: p.slug, brs: brCount });
  }

  $r.find("p").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t.length > 20 && /^[a-z]/.test(t) && !/^(http|www\.|e\.g\.|i\.e\.)/.test(t)) {
      pagesWithLowercaseStart.push({ slug: p.slug, sample: t.slice(0, 80) });
    }
    if (t.length > 1400) {
      pagesWithLongP.push({ slug: p.slug, len: t.length });
    }
  });

  const h2s = $r.find("h2").map((_, el) => $(el).text().trim()).get();
  if (h2s.length >= 2 && h2s[0] === h2s[1]) {
    pagesWithDuplicateH2.push({ slug: p.slug, h2: h2s[0] });
  }
}

console.log("Total pages:", files.length);
console.log("Pages with <table>:", pagesWithTables.length, pagesWithTables);
console.log("Pages with >=6 <br> tags:", pagesWithBrWalls.length, pagesWithBrWalls.slice(0, 20));
console.log("Paragraphs starting lowercase:", pagesWithLowercaseStart.length, pagesWithLowercaseStart.slice(0, 20));
console.log("Very long <p> (>1400 chars):", pagesWithLongP.length, pagesWithLongP.slice(0, 15));
console.log("Duplicate H2:", pagesWithDuplicateH2.length, pagesWithDuplicateH2);
