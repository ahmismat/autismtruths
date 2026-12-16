import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

const TITLE_CASE_MAP = {
  "BEHAVIORAL AND EDUCATIONAL APPROACHES": "Behavioral and Educational Approaches",
  "IMMUNIZATION SAFETY REVIEW": "Immunization Safety Review",
  "INTERVENTION METHODS FOR YOUNG CHILDREN WITH AUTISM":
    "Intervention Methods for Young Children with Autism",
  "NEW YORK RESOURCES": "New York Resources",
};

let emptyDivsRemoved = 0;
let headingsPromoted = 0;
let allCapsFixed = 0;
let strayBrCleaned = 0;

for (const f of files) {
  const fp = path.join(dir, f);
  const d = JSON.parse(fs.readFileSync(fp, "utf8"));
  let html = d.bodyHtml || "";
  let changed = false;

  // 1. Remove empty <div class="at-block"></div> (iteratively in case nested)
  let prev;
  do {
    prev = html;
    html = html.replace(/<div\s+class="at-block">\s*<\/div>/gi, "");
  } while (html !== prev);
  if (html !== (d.bodyHtml || "")) {
    emptyDivsRemoved++;
    changed = true;
  }

  // 2. Promote <h5> / <h6> subheadings to semantic <h3> with .lessHeadingFont
  const beforeH = html;
  html = html.replace(/<h[56](\b[^>]*)>([\s\S]*?)<\/h[56]>/gi, (_, attrs, inner) => {
    const cleanInner = inner.trim();
    if (!cleanInner) return "";
    const hasClass = /\bclass="/i.test(attrs);
    const newAttrs = hasClass ? attrs : `${attrs} class="lessHeadingFont"`;
    return `<h3${newAttrs}>${cleanInner}</h3>`;
  });
  if (html !== beforeH) {
    headingsPromoted++;
    changed = true;
  }

  // 3. Convert 4 ALL-CAPS H2 headings to Editorial Title Case
  for (const [upper, proper] of Object.entries(TITLE_CASE_MAP)) {
    if (html.includes(upper)) {
      html = html.replaceAll(upper, proper);
      allCapsFixed++;
      changed = true;
    }
    if (d.title === upper) {
      d.title = proper;
      changed = true;
    }
  }

  // 4. Trim stray leading/trailing <br> inside <p> tags
  const beforeBr = html;
  html = html.replace(/<p(\b[^>]*)>(?:\s*<br\s*\/?>)+/gi, "<p$1>");
  html = html.replace(/(?:<br\s*\/?>\s*)+<\/p>/gi, "</p>");
  if (html !== beforeBr) {
    strayBrCleaned++;
    changed = true;
  }

  if (changed) {
    d.bodyHtml = html;
    fs.writeFileSync(fp, JSON.stringify(d, null, 2), "utf8");
  }
}

console.log({ emptyDivsRemoved, headingsPromoted, allCapsFixed, strayBrCleaned });
