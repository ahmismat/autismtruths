import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const PAGES_DIR = path.join(ROOT, "content", "pages");
const IMG_DIR = path.join(ROOT, "public", "assets", "images");

function isDataTable($, $table) {
  if ($table.find("table").length > 0) return false;
  if ($table.find("th").length >= 2) return true;
  const rows = $table.children("tbody").length
    ? $table.children("tbody").children("tr")
    : $table.children("tr");
  if (rows.length >= 4) {
    let multiColRows = 0;
    rows.each((_, tr) => {
      if ($(tr).children("td").length >= 3) multiColRows++;
    });
    if (multiColRows >= 3) return true;
  }
  return false;
}

function safeDocFilename(rawRel) {
  let clean = rawRel
    .replace(/^https?:\/\/(www\.)?autismtruths\.org\//i, "")
    .replace(/^\.?\//, "")
    .split("?")[0]
    .split("#")[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {}
  return path.basename(clean).replace(/[<>:"/\\|?*]+/g, "_").trim();
}

function normalizeHref(href) {
  if (!href) return href;
  const trimmed = href.trim();
  const m = trimmed.match(/^https?:\/\/(www\.)?autismtruths\.org\/(pdf|doc)\/(.+)$/i);
  if (m) {
    const kind = m[2].toLowerCase();
    const fname = safeDocFilename(`${kind}/${m[3]}`);
    return `/assets/${kind}/${encodeURIComponent(fname)}`;
  }
  return trimmed;
}

function normalizePageHtml(rawHtml) {
  const $ = cheerio.load(`<div id="__root__">${rawHtml}</div>`, null, false);
  const $root = $("#__root__");

  // 1. Rewrite PDF/DOC links to local /assets/pdf/ and /assets/doc/ and fix Kairam_head.png
  $root.find("a").each((_, a) => {
    const $a = $(a);
    const href = $a.attr("href");
    if (!href) return;
    const nextHref = normalizeHref(href);
    $a.attr("href", nextHref);
    if (nextHref.startsWith("/assets/pdf/") || nextHref.startsWith("/assets/doc/")) {
      $a.attr("target", "_blank");
      $a.attr("rel", "noopener noreferrer");
    }
  });

  $root.find("img").each((_, img) => {
    const $img = $(img);
    const src = $img.attr("src") || "";
    if (src.includes("Kairam_head.png")) {
      $img.attr("src", "/assets/images/RamKairam_MD_new.jpg");
    }
  });

  // 2. Remove empty spacer cells/rows
  $root.find("td").each((_, td) => {
    const $td = $(td);
    const hasMedia = $td.find("img, svg, iframe, video, input, button").length > 0;
    const text = $td.text().replace(/\u00a0/g, " ").trim();
    if (!hasMedia && text === "") {
      $td.remove();
    }
  });
  $root.find("tr").each((_, tr) => {
    if ($(tr).children("td, th").length === 0) $(tr).remove();
  });

  // 3. Iteratively unwrap innermost legacy layout <table> shells using ONLY direct child rows
  for (let pass = 0; pass < 10; pass++) {
    let unwrappedAny = false;
    $root.find("table").each((_, tbl) => {
      const $tbl = $(tbl);
      if (isDataTable($, $tbl)) return;
      if ($tbl.find("table").length > 0) return;

      const directRows = $tbl.children("tbody").length
        ? $tbl.children("tbody").children("tr")
        : $tbl.children("tr");

      const fragments = [];
      directRows.each((_, tr) => {
        const cells = $(tr).children("td, th");
        cells.each((_, cell) => {
          const $cell = $(cell);
          const inner = ($cell.html() || "").trim();
          if (!inner || inner === "&nbsp;") return;

          const textOnly = $cell.text().replace(/\u00a0/g, " ").trim();
          const imgs = $cell.find("img");
          if (
            textOnly === "" &&
            imgs.length === 1 &&
            !imgs.first().attr("src")?.includes("doc.png")
          ) {
            fragments.push(`<figure class="at-figure">${inner}</figure>`);
          } else if ($cell.hasClass("titlw_sub")) {
            fragments.push(`<h3 class="titlw_sub">${inner}</h3>`);
          } else if ($cell.hasClass("at-pill-heading")) {
            fragments.push(`<div class="at-pill-heading">${inner}</div>`);
          } else {
            fragments.push(`<div class="at-block">${inner}</div>`);
          }
        });
      });

      $tbl.replaceWith(fragments.join("\n"));
      unwrappedAny = true;
    });
    if (!unwrappedAny) break;
  }

  // 4. Strip legacy presentational attributes & noisy inline styles
  $root.find("*").each((_, el) => {
    const $el = $(el);
    $el.removeAttr("style");
    $el.removeAttr("align");
    $el.removeAttr("valign");
    $el.removeAttr("bgcolor");
    $el.removeAttr("cellpadding");
    $el.removeAttr("cellspacing");
    $el.removeAttr("border");
    $el.removeAttr("hspace");
    $el.removeAttr("vspace");
    $el.removeAttr("width");
    $el.removeAttr("height");
  });

  // 5. Unwrap legacy <font> tags cleanly
  $root.find("font").each((_, el) => {
    const $el = $(el);
    $el.replaceWith($el.html() || "");
  });

  // 6. Collapse redundant nested <div class="at-block">
  for (let i = 0; i < 6; i++) {
    $root.find("div.at-block").each((_, el) => {
      const $el = $(el);
      const text = $el.text().replace(/\u00a0/g, " ").trim();
      if (text === "" && $el.find("img").length === 0) {
        $el.remove();
        return;
      }
      const children = $el.children();
      const directText = $el
        .contents()
        .filter((_, n) => n.type === "text" && $(n).text().trim().length > 0).length;
      if (
        directText === 0 &&
        children.length === 1 &&
        children.first().is("div.at-block, figure.at-figure, h2, h3, ul, ol, p")
      ) {
        $el.replaceWith($el.html() || "");
      }
    });
  }

  $root.find("p").each((_, p) => {
    const $p = $(p);
    const t = $p.text().replace(/\u00a0/g, " ").trim();
    if (t === "" && $p.find("img").length === 0) $p.remove();
  });

  let out = ($root.html() || "").trim();
  out = out.replace(/(<br\s*\/?>\s*){3,}/gi, "<br /><br />");
  return out;
}

function wordCount(html) {
  const $ = cheerio.load(`<div>${html}</div>`);
  return $("div")
    .text()
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;
}

function main() {
  // Also rewrite sidebar.json and homepage.json to local /assets/pdf/ and /assets/doc/
  const sidebarPath = path.join(ROOT, "content", "sidebar.json");
  const sidebar = JSON.parse(fs.readFileSync(sidebarPath, "utf8"));
  for (const item of sidebar) {
    item.href = normalizeHref(item.href);
    item.external = /^https?:\/\//i.test(item.href);
  }
  fs.writeFileSync(sidebarPath, JSON.stringify(sidebar, null, 2));

  const homePath = path.join(ROOT, "content", "homepage.json");
  const home = JSON.parse(fs.readFileSync(homePath, "utf8"));
  for (const item of home.tickerItems) {
    item.href = normalizeHref(item.href);
    item.external = /^https?:\/\//i.test(item.href);
  }
  fs.writeFileSync(homePath, JSON.stringify(home, null, 2));

  const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json")).sort();
  const imgUsage = new Map();
  const missingImgs = [];
  const searchIndex = [];
  let wordMismatchCount = 0;

  for (const file of files) {
    const filePath = path.join(PAGES_DIR, file);
    const page = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const beforeWords = wordCount(page.bodyHtml || "");
    const cleaned = normalizePageHtml(page.bodyHtml || "");
    const afterWords = wordCount(cleaned);

    if (Math.abs(beforeWords - afterWords) > 5) {
      wordMismatchCount++;
      console.warn(`Word delta on ${page.slug}: before=${beforeWords}, after=${afterWords}`);
    }

    page.bodyHtml = cleaned;
    const $plain = cheerio.load(`<div>${cleaned}</div>`);
    const plainText = $plain("div").text().replace(/\s+/g, " ").trim();
    page.excerpt = plainText.slice(0, 260);
    fs.writeFileSync(filePath, JSON.stringify(page, null, 2));

    for (const m of cleaned.matchAll(/<img[^>]+src="([^"]+)"/gi)) {
      const base = path.basename(m[1]);
      if (base === "doc.png") continue;
      imgUsage.set(base, (imgUsage.get(base) || 0) + 1);
      if (!fs.existsSync(path.join(IMG_DIR, base))) {
        missingImgs.push({ slug: page.slug, img: base });
      }
    }

    searchIndex.push({
      slug: page.slug,
      title: page.title,
      section: page.section,
      heading: page.heading,
      excerpt: page.excerpt,
      text: plainText.slice(0, 6000),
    });
  }

  fs.writeFileSync(path.join(ROOT, "content", "search-index.json"), JSON.stringify(searchIndex));
  fs.writeFileSync(path.join(ROOT, "public", "assets", "search-index.json"), JSON.stringify(searchIndex));

  console.log(`Reformatted ${files.length} pages cleanly. Word mismatches (>5 words): ${wordMismatchCount}`);
  console.log(`Missing subpage images: ${missingImgs.length}`);
  if (missingImgs.length) console.log(missingImgs);
  console.log(`Total distinct content images across all subpages: ${imgUsage.size}`);
}

main();
