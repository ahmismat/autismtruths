import fs from "fs";
import path from "path";

const pagesDir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(pagesDir).filter((f) => f.endsWith(".json"));

let emptyH3Removed = 0;
let splitIntroCount = 0;
let splitListCount = 0;
let articleImgFixed = 0;

function cleanFigureInner(figHtml) {
  // Strip stray <span> and <br> wrappers inside <figure class="at-figure">
  const imgMatch = figHtml.match(/<img[^>]*>/i);
  if (!imgMatch) return figHtml;
  return `<figure class="at-figure">${imgMatch[0]}</figure>`;
}

for (const file of files) {
  const fullPath = path.join(pagesDir, file);
  const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  let html = data.bodyHtml || "";
  let changed = false;

  // 1. Remove empty <h3 class="titlw_sub"></h3>
  const beforeH3 = html;
  html = html.replace(/<h3\s+class="titlw_sub"[^>]*>\s*<\/h3>/gi, "");
  if (html !== beforeH3) {
    emptyH3Removed++;
    changed = true;
  }

  // 2. Normalize section on TreatmentforAutism & fix causes typo
  if (data.slug === "TreatmentforAutism" && data.section !== "Treatments") {
    data.section = "Treatments";
    changed = true;
  }
  if (data.slug === "causes" && html.includes("not cause autism. S. vaccine court")) {
    html = html.replace("not cause autism. S. vaccine court", "not cause autism. A U.S. vaccine court");
    changed = true;
  }
  if (data.slug === "causes" && html.includes("NOT cause autism. S. vaccine court")) {
    html = html.replace("NOT cause autism. S. vaccine court", "NOT cause autism. A U.S. vaccine court");
    changed = true;
  }

  // Skip already-structured bio grid page (Dr. Ram Kairam)
  if (data.slug === "ram_kairam_md") {
    if (changed) {
      data.bodyHtml = html;
      fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), "utf8");
    }
    continue;
  }

  // Only process pages that have images and aren't already fully paired
  if (html.includes("<img")) {
    const beforeLayout = html;

    // 3A. PECS small icon images (1.jpg - 4.jpg)
    if (data.slug === "PECS") {
      if (!html.includes("at-pecs-icon")) {
        html = html.replace(
          /<img(\s+src="\/assets\/images\/[1-4]\.jpg"[^>]*)>/gi,
          '<img class="at-pecs-icon"$1>'
        );
        articleImgFixed++;
      }
    } else {
      // 3B0. Pattern: <ul class="titlw_sub_list">...</ul></div> followed by <figure class="at-figure">...</figure>
      html = html.replace(
        /(<ul\s+class="titlw_sub_list"[^>]*>[\s\S]*?<\/ul>)\s*<\/div>\s*(<figure\s+class="at-figure"[^>]*>[\s\S]*?<\/figure>)/gi,
        (_, ulTag, figTag) => {
          splitListCount++;
          return `<div class="at-split-list"><div class="at-split-main">${ulTag}</div><aside class="at-split-aside">${cleanFigureInner(figTag)}</aside></div></div>`;
        }
      );

      if (!html.includes("at-split-intro") && !html.includes("at-split-list")) {
      // 3B. Pattern: <p class="normalText">...</p> followed by <figure class="at-figure">...</figure>
      html = html.replace(
        /(<p\b[^>]*>[\s\S]*?<\/p>)\s*(<figure\s+class="at-figure"[^>]*>[\s\S]*?<\/figure>)/gi,
        (_, pTag, figTag) => {
          splitIntroCount++;
          return `<div class="at-split-intro"><div class="at-split-text">${pTag}</div>${cleanFigureInner(figTag)}</div>`;
        }
      );

      // 3C. Pattern: <ul class="titlw_sub_list">...</ul> followed by <figure class="at-figure">...</figure>
      html = html.replace(
        /(<ul\s+class="titlw_sub_list"[^>]*>[\s\S]*?<\/ul>)\s*(<figure\s+class="at-figure"[^>]*>[\s\S]*?<\/figure>)/gi,
        (_, ulTag, figTag) => {
          splitListCount++;
          return `<div class="at-split-list"><div class="at-split-main">${ulTag}</div><aside class="at-split-aside">${cleanFigureInner(figTag)}</aside></div>`;
        }
      );

      // 3D. Pattern: <figure class="at-figure">...</figure> followed by <ul class="titlw_sub_list">...</ul>
      html = html.replace(
        /(<figure\s+class="at-figure"[^>]*>[\s\S]*?<\/figure>)\s*(<ul\s+class="titlw_sub_list"[^>]*>[\s\S]*?<\/ul>)/gi,
        (_, figTag, ulTag) => {
          splitListCount++;
          return `<div class="at-split-list"><div class="at-split-main">${ulTag}</div><aside class="at-split-aside">${cleanFigureInner(figTag)}</aside></div>`;
        }
      );

      // 3E. Pattern: Standalone <figure class="at-figure">...</figure> followed by <div class="at-block"><p ...>...</p> (e.g., autism1)
      html = html.replace(
        /(<figure\s+class="at-figure"[^>]*>[\s\S]*?<\/figure>)\s*<div class="at-block">\s*(<p\b[^>]*>[\s\S]*?<\/p>)/gi,
        (_, figTag, pTag) => {
          splitIntroCount++;
          return `<div class="at-block"><div class="at-split-intro"><div class="at-split-text">${pTag}</div>${cleanFigureInner(figTag)}</div>`;
        }
      );

      // 3F. Pattern: <p class="normalText"><img ...></p> followed by <p class="normalText">...</p> (e.g., GeneExpressionCouldPinpointAutism, Variantsassociated)
      html = html.replace(
        /<p\b[^>]*>\s*(<img[^>]*>)\s*(?:<br\s*\/?>\s*<b>Enlarge the illustration<\/b>\s*)?<\/p>\s*(<p\b[^>]*>[\s\S]*?<\/p>)/gi,
        (_, imgTag, nextP) => {
          articleImgFixed++;
          return `<div class="at-split-intro"><div class="at-split-text">${nextP}</div><figure class="at-figure">${imgTag}</figure></div>`;
        }
      );

      // 3G. Pattern: <p class="normalText"><img ...> Some text...</p> (inline photo inside article paragraph)
      html = html.replace(
        /<p(\b[^>]*)>\s*(<img[^>]*>)\s*([\s\S]*?)<\/p>/gi,
        (match, pAttrs, imgTag, restText) => {
          const cleanRest = restText.replace(/<br\s*\/?>\s*<b>Enlarge the illustration<\/b>/gi, "").trim();
          if (!cleanRest) {
            return `<figure class="at-figure">${imgTag}</figure>`;
          }
          articleImgFixed++;
          return `<div class="at-split-intro"><div class="at-split-text"><p${pAttrs}>${cleanRest}</p></div><figure class="at-figure">${imgTag}</figure></div>`;
        }
      );

      // 3H. Pattern: Workshopreport (<p>Workshop organizers...</p> <img ...>)
      html = html.replace(
        /(<p\b[^>]*>[\s\S]*?<\/p>)\s*(<img[^>]*>)/gi,
        (_, pTag, imgTag) => {
          articleImgFixed++;
          return `<div class="at-split-intro"><div class="at-split-text">${pTag}</div><figure class="at-figure">${imgTag}</figure></div>`;
        }
      );

      // 3I. Pattern: Chromosomes (<p>...</p> followed by standalone <figure class="at-figure"> created above)
      html = html.replace(
        /(<p\b[^>]*>[\s\S]*?<\/p>)\s*(<figure\s+class="at-figure"[^>]*>[\s\S]*?<\/figure>)/gi,
        (_, pTag, figTag) => {
          splitIntroCount++;
          return `<div class="at-split-intro"><div class="at-split-text">${pTag}</div>${cleanFigureInner(figTag)}</div>`;
        }
      );
      }
    }

    if (html !== beforeLayout) {
      changed = true;
    }
  }

  if (changed) {
    data.bodyHtml = html;
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2), "utf8");
  }
}

console.log({ emptyH3Removed, splitIntroCount, splitListCount, articleImgFixed });
