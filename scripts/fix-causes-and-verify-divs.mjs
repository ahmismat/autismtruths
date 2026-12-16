import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const causesPath = path.join(dir, "causes.json");
const causes = JSON.parse(fs.readFileSync(causesPath, "utf8"));
let html = causes.bodyHtml;

// 1. Remove the premature opening before General Information's list
const badOpen =
  '<h3 class="titlw_sub" id="sec-general-information-1">General Information</h3>\n<div class="at-block"><div class="at-split-list"><div class="at-split-main"><ul class="titlw_sub_list">';
const fixedOpen =
  '<h3 class="titlw_sub" id="sec-general-information-1">General Information</h3>\n<div class="at-block"><ul class="titlw_sub_list">';

if (html.includes(badOpen)) {
  html = html.replace(badOpen, fixedOpen);
} else {
  // Fallback whitespace-tolerant replacement
  html = html.replace(
    /(<h3 class="titlw_sub" id="sec-general-information-1">General Information<\/h3>\s*<div class="at-block">)<div class="at-split-list"><div class="at-split-main">(<ul class="titlw_sub_list">)/,
    "$1$2"
  );
}

// 2. Open at-split-list right before the Vaccines list (right before add_12.png)
html = html.replace(
  /(<span class="titlw_sub" id="sec-vaccines-9">Vaccines<\/span>\s*)(<ul class="titlw_sub_list">)/,
  '$1<div class="at-split-list"><div class="at-split-main">$2'
);

// 3. Fix the extra closing </div> right after add_12.png's </aside></div>
html = html.replace(
  /(<aside class="at-split-aside"><figure class="at-figure"><img src="\/assets\/images\/add_12\.png"[^>]*><\/figure><\/aside><\/div>)<\/div><\/div><\/div>/,
  "$1</div></div>"
);

causes.bodyHtml = html;
fs.writeFileSync(causesPath, JSON.stringify(causes, null, 2), "utf8");

// Re-verify ALL 136 pages for div balance inside at-split-list
let mismatches = 0;
for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const h = d.bodyHtml || "";
  const matches = [
    ...h.matchAll(
      /<div class="at-split-list"><div class="at-split-main">([\s\S]*?)<\/div><aside class="at-split-aside">/gi
    ),
  ];
  for (const m of matches) {
    const inner = m[1];
    const openDivs = (inner.match(/<div\b/gi) || []).length;
    const closeDivs = (inner.match(/<\/div>/gi) || []).length;
    if (openDivs !== closeDivs) {
      console.log(`MISMATCH in ${d.slug}: openDivs=${openDivs}, closeDivs=${closeDivs}`);
      mismatches++;
    }
  }
}
console.log("Fix applied. Total mismatches across all 136 pages:", mismatches);
