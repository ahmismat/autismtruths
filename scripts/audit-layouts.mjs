import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

const sections = {};
const pagesWithFigs = [];
const pagesWithTables = [];
const hubPages = [];

for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const sec = data.section || "NONE";
  sections[sec] = (sections[sec] || 0) + 1;
  const html = data.bodyHtml || "";
  const figMatches = [...html.matchAll(/<figure[^>]*>[\s\S]*?<\/figure>/gi)];
  const imgMatches = [...html.matchAll(/<img[^>]*src="([^"]+)"[^>]*>/gi)];
  const isHub = html.includes("titlw_sub_list") || html.includes("at-hub-expand");
  if (isHub) {
    hubPages.push({ slug: data.slug, title: data.title, section: sec, imgs: imgMatches.map((m) => path.basename(m[1])) });
  }
  if (figMatches.length > 0 || imgMatches.length > 0) {
    const imgs = imgMatches.map((m) => path.basename(m[1]));
    const inBio = html.includes("at-bio-grid");
    const inGrid = html.includes("at-figure-grid");
    const endsWithFig = /<figure[^>]*>[\s\S]*?<\/figure>\s*(?:<\/div>\s*)*$/i.test(html.trim());
    pagesWithFigs.push({
      slug: data.slug,
      section: sec,
      figCount: figMatches.length,
      imgCount: imgMatches.length,
      imgs,
      inBio,
      inGrid,
      isHub,
      endsWithFig,
    });
  }
  const tblMatches = [...html.matchAll(/<table(?![^>]*at-data-table)[^>]*>/gi)];
  if (tblMatches.length > 0) {
    pagesWithTables.push({ slug: data.slug, count: tblMatches.length });
  }
}

console.log("=== SECTIONS ===");
console.log(sections);
console.log("\n=== HUB PAGES (" + hubPages.length + ") ===");
for (const h of hubPages) {
  console.log(`${h.slug} | [${h.section}] | "${h.title}" | imgs=${JSON.stringify(h.imgs)}`);
}
console.log("\n=== PAGES WITH FIGURES/IMAGES (" + pagesWithFigs.length + ") ===");
for (const p of pagesWithFigs) {
  console.log(`${p.slug} [${p.section}] hub=${p.isHub} endsWithFig=${p.endsWithFig} bio=${p.inBio} grid=${p.inGrid} figs=${p.figCount} imgs=${JSON.stringify(p.imgs)}`);
}
console.log("\n=== PAGES WITH NON-DATA TABLES (" + pagesWithTables.length + ") ===");
console.log(pagesWithTables);
