import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const PAGES_DIR = path.join(ROOT, "content", "pages");

const DUPLICATE_SLUGS_HIDE_FROM_SEARCH = new Set([
  "Variantsassociated",
  "SimonsSimplexFoundationSFARI",
]);

function polishPageHtml(slug, html) {
  let cleaned = (html || "").replace(/<!--[\s\S]*?-->/g, "");
  const $ = cheerio.load(`<div id="__r__">${cleaned}</div>`, null, false);
  const $r = $("#__r__");

  // 1. Unwrap any double-nested <figure class="at-figure">
  for (let i = 0; i < 4; i++) {
    $r.find("figure.at-figure > figure.at-figure").each((_, el) => {
      $(el).replaceWith($(el).html() || "");
    });
  }

  // 2. Mark tiny doc.png icons cleanly so they sit inline with text, never as big block figures
  $r.find('img[src*="doc.png"], img[src*="lock.png"]').each((_, img) => {
    const $img = $(img);
    $img.addClass("at-inline-icon");
    const $fig = $img.closest("figure.at-figure");
    if ($fig.length) {
      $fig.replaceWith($fig.html() || "");
    }
  });

  // 3. Remove any stray empty <figure>, <p>, <div>, <span>
  $r.find("figure, p, div, span").each((_, el) => {
    const $el = $(el);
    const hasMedia = $el.find("img, iframe, svg").length > 0;
    const text = $el.text().replace(/\u00a0/g, " ").trim();
    if (!hasMedia && text === "") {
      $el.remove();
    }
  });

  // 4. Group consecutive <figure class="at-figure"> elements into a symmetrical grid row
  const figures = $r.find("figure.at-figure").toArray();
  const visited = new Set();
  for (const fig of figures) {
    if (visited.has(fig)) continue;
    const group = [fig];
    let next = fig.nextSibling;
    while (next) {
      if (next.type === "text" && !(next.data || "").trim()) {
        next = next.nextSibling;
        continue;
      }
      if (next.type === "tag" && next.name === "figure" && $(next).hasClass("at-figure")) {
        group.push(next);
        visited.add(next);
        next = next.nextSibling;
        continue;
      }
      break;
    }
    if (group.length >= 2) {
      const innerHtml = group.map((g) => $.html(g)).join("\n");
      $(group[0]).before(`<div class="at-figure-grid">${innerHtml}</div>`);
      for (const g of group) $(g).remove();
    }
  }

  // 5. Deduplicate identical consecutive list items inside any <ul>
  $r.find("ul").each((_, ul) => {
    const seen = new Set();
    $(ul)
      .children("li")
      .each((__, li) => {
        const key = $(li).text().replace(/\s+/g, " ").trim().toLowerCase();
        if (key && seen.has(key)) {
          $(li).remove();
        } else if (key) {
          seen.add(key);
        }
      });
  });

  // 6. Fix known live-site mismatched heading on `managing` hub
  if (slug === "managing") {
    const firstH2 = $r.find("h2").first();
    if (firstH2.length && firstH2.text().trim().includes("Individualized Education Plan")) {
      firstH2.text("Managing Autism & Family Support");
    }
  }

  // 7. Special symmetrical bio layout for Dr. Ram Kairam (`ram_kairam_md`)
  if (slug === "ram_kairam_md") {
    const portraitFig = $r.find('img[src*="RamKairam_MD_new.jpg"]').closest("figure.at-figure");
    if (portraitFig.length) {
      portraitFig.addClass("at-portrait-frame");
    }
  }

  return ($r.html() || "").trim();
}

function main() {
  const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json")).sort();
  const searchIndex = [];

  for (const f of files) {
    const fp = path.join(PAGES_DIR, f);
    const page = JSON.parse(fs.readFileSync(fp, "utf8"));
    const polished = polishPageHtml(page.slug, page.bodyHtml);
    page.bodyHtml = polished;

    if (page.slug === "managing") {
      page.title = "Managing Autism & Family Support";
      page.rawTitle = "Managing Autism & Family Support | Autism Truths";
      page.heading = "Managing Autism & Family Support";
    }

    const $plain = cheerio.load(`<div id="__p__">${polished}</div>`, null, false);
    const plainText = $plain("#__p__").text().replace(/\s+/g, " ").trim();
    page.excerpt = plainText.slice(0, 260);
    fs.writeFileSync(fp, JSON.stringify(page, null, 2));

    if (!DUPLICATE_SLUGS_HIDE_FROM_SEARCH.has(page.slug)) {
      searchIndex.push({
        slug: page.slug,
        title: page.title,
        section: page.section,
        heading: page.heading,
        excerpt: page.excerpt,
        text: plainText.slice(0, 6000),
      });
    }
  }

  fs.writeFileSync(path.join(ROOT, "content", "search-index.json"), JSON.stringify(searchIndex));
  fs.writeFileSync(path.join(ROOT, "public", "assets", "search-index.json"), JSON.stringify(searchIndex));
  console.log(`Polished & deduplicated ${files.length} pages. Unique search index entries: ${searchIndex.length}`);
}

main();
