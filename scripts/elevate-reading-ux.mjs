import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const PAGES_DIR = path.join(ROOT, "content", "pages");

function slugifyId(text, idx) {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base ? `sec-${base}-${idx}` : `sec-${idx}`;
}

function splitLongText(text) {
  // Split long plain-text paragraphs cleanly every ~3-4 sentences (~450-580 chars) without losing a single word
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g);
  if (!sentences || sentences.length <= 4) return [text];

  const chunks = [];
  let buf = "";
  let count = 0;

  for (const s of sentences) {
    buf += s;
    count++;
    if ((buf.length >= 460 && count >= 3) || count >= 5) {
      chunks.push(buf.trim());
      buf = "";
      count = 0;
    }
  }
  if (buf.trim()) {
    if (chunks.length > 0 && buf.trim().length < 140) {
      chunks[chunks.length - 1] += " " + buf.trim();
    } else {
      chunks.push(buf.trim());
    }
  }
  return chunks;
}

function main() {
  const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json")).sort();

  // Pass 1: Split long wall-of-text paragraphs & compute clean previews + TOC + read time for every page
  const pagePreviewMap = new Map();

  for (const f of files) {
    const fp = path.join(PAGES_DIR, f);
    const page = JSON.parse(fs.readFileSync(fp, "utf8"));
    const $ = cheerio.load(`<div id="__r__">${page.bodyHtml || ""}</div>`, null, false);
    const $r = $("#__r__");

    // Break up mega-paragraphs (> 620 chars) that contain only plain text (no inline HTML links/images)
    $r.find("p").each((_, el) => {
      const $p = $(el);
      if ($p.closest(".at-bio-grid, table, details").length > 0) return;
      if ($p.children().length > 0) return;
      const text = $p.text().replace(/\s+/g, " ").trim();
      if (text.length < 620) return;

      const parts = splitLongText(text);
      if (parts.length > 1) {
        const html = parts.map((part) => `<p class="normalText">${part}</p>`).join("\n");
        $p.replaceWith(html);
      }
    });

    // Build clean TOC from h3 / .titlw_sub headings (when >= 3 sections exist)
    const toc = [];
    let hIdx = 0;
    $r.find("h3, .titlw_sub").each((_, el) => {
      const $h = $(el);
      const label = $h.text().replace(/\s+/g, " ").trim();
      if (!label || label.length < 3 || label.length > 90) return;
      const id = slugifyId(label, ++hIdx);
      $h.attr("id", id);
      toc.push({ id, label });
    });

    // Extract first 2-3 clean paragraphs for inline hub expansion
    const previewParas = [];
    $r.find("p").each((_, el) => {
      if (previewParas.length >= 2) return;
      const t = $(el).text().replace(/\s+/g, " ").trim();
      if (t.length >= 60) {
        previewParas.push(t.length > 420 ? t.slice(0, 415).trim() + "…" : t);
      }
    });

    const plainText = $r.text().replace(/\s+/g, " ").trim();
    const words = plainText.split(/\s+/).filter(Boolean).length;
    const readMinutes = Math.max(1, Math.round(words / 220));

    page.bodyHtml = ($r.html() || "").trim();
    page.wordCount = words;
    page.readMinutes = readMinutes;
    page.toc = toc.length >= 3 ? toc.slice(0, 10) : [];

    pagePreviewMap.set(page.slug.toLowerCase(), {
      title: page.title,
      readMinutes,
      paragraphs: previewParas,
    });

    fs.writeFileSync(fp, JSON.stringify(page, null, 2));
  }

  // Pass 2: Upgrade internal article links inside hub lists into expandable inline readers (<details>)
  let upgradedExpanders = 0;
  for (const f of files) {
    const fp = path.join(PAGES_DIR, f);
    const page = JSON.parse(fs.readFileSync(fp, "utf8"));
    const $ = cheerio.load(`<div id="__r__">${page.bodyHtml || ""}</div>`, null, false);
    const $r = $("#__r__");

    $r.find("ul.titlw_sub_list > li.at-res-row").each((_, li) => {
      const $li = $(li);
      const $titleLink = $li.find("a.at-res-title").first();
      if (!$titleLink.length) return;
      const href = ($titleLink.attr("href") || "").trim();
      const title = $titleLink.text().trim();

      // Only convert internal article links (not PDFs or external sites) into inline expandable readers
      if (!href.startsWith("/") || href.startsWith("/assets/")) return;

      const targetSlug = href.replace(/^\/|\/$/g, "").toLowerCase();
      const preview = pagePreviewMap.get(targetSlug);
      if (!preview || preview.paragraphs.length === 0) return;

      const parasHtml = preview.paragraphs
        .map((pt) => `<p class="at-expand-p">${pt}</p>`)
        .join("");

      $li.removeClass("at-res-row").addClass("at-res-expand-item");
      $li.html(
        `<details class="at-hub-expand">` +
          `<summary class="at-hub-summary">` +
            `<span class="at-res-title">${title}</span>` +
            `<span class="at-hub-meta">${preview.readMinutes} min read</span>` +
          `</summary>` +
          `<div class="at-hub-body">` +
            parasHtml +
            `<a href="${href}" class="at-hub-full-link">Read full article →</a>` +
          `</div>` +
        `</details>`
      );
      upgradedExpanders++;
    });

    page.bodyHtml = ($r.html() || "").trim();
    fs.writeFileSync(fp, JSON.stringify(page, null, 2));
  }

  console.log(`Elevated all ${files.length} pages. Added ${upgradedExpanders} inline expandable hub article readers.`);
}

main();
