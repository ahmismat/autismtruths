import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const PAGES_DIR = path.join(ROOT, "content", "pages");

function main() {
  const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json")).sort();
  let totalLists = 0;
  let removedDocLinks = 0;

  for (const f of files) {
    const fp = path.join(PAGES_DIR, f);
    const page = JSON.parse(fs.readFileSync(fp, "utf8"));
    const $ = cheerio.load(`<div id="__r__">${page.bodyHtml || ""}</div>`, null, false);
    const $r = $("#__r__");

    // 1. Remove ALL legacy Word .doc links, data-doc-badge links, mail.autismtruths.org dead webmail links, and doc/lock icons
    $r.find('img[src*="doc.png"], img[src*="lock.png"]').remove();
    $r.find('a[data-doc-badge="true"], a[href*="mail.autismtruths.org"], a.at-res-badge-doc').each((_, a) => {
      $(a).remove();
      removedDocLinks++;
    });
    $r.find('a[href*="/assets/doc/"], a[href$=".doc"]').each((_, a) => {
      const $a = $(a);
      const $li = $a.closest("li");
      // If this <li> has another non-doc link (e.g. article or PDF), just remove the .doc link
      if ($li.length && $li.find("a").length > 1) {
        $a.remove();
        removedDocLinks++;
      } else {
        // Otherwise remove the standalone .doc-only link cleanly
        $a.remove();
        removedDocLinks++;
      }
    });

    // Remove dead href="#" links in resource lists
    $r.find('ul.titlw_sub_list a[href="#"], ul.titlw_sub_list_o a[href="#"]').each((_, a) => {
      const $a = $(a);
      $a.replaceWith(`<span class="text-[#555555]">${$a.text().trim()}</span>`);
    });

    // 2. Standardize BOTH ul.titlw_sub_list AND ul.titlw_sub_list_o into crisp, concise, symmetrical rows
    $r.find("ul.titlw_sub_list, ul.titlw_sub_list_o").each((_, ul) => {
      const $ul = $(ul);
      $ul.removeClass("titlw_sub_list_o").addClass("titlw_sub_list");

      $ul.children("li").each((__, li) => {
        const $li = $(li);
        // Remove any previous verbose preview spans so every hub is concise
        $li.find(".at-res-preview").remove();

        const anchors = $li
          .find("a")
          .toArray()
          .map((el) => $(el))
          .filter(($a) => !$a.hasClass("at-res-badge"));

        if (anchors.length === 0) {
          if ($li.text().replace(/\u00a0/g, " ").trim() === "") {
            $li.remove();
          }
          return;
        }

        const $main = anchors[0];
        const href = ($main.attr("href") || "").trim();
        const label = $main.text().replace(/\s+/g, " ").trim();
        if (!label || !href) return;

        const isPdf =
          href.toLowerCase().includes("/assets/pdf/") ||
          href.toLowerCase().endsWith(".pdf");
        const isExternal = /^https?:\/\//i.test(href);
        const extAttrs = isPdf || isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";

        const badge = isPdf
          ? `<a href="${href}" target="_blank" rel="noopener noreferrer" class="at-res-badge at-res-badge-pdf">PDF ↗</a>`
          : isExternal
          ? `<a href="${href}" target="_blank" rel="noopener noreferrer" class="at-res-badge at-res-badge-read">Link ↗</a>`
          : `<a href="${href}" class="at-res-badge at-res-badge-read">Read →</a>`;

        $li.addClass("at-res-row");
        $li.html(
          `<div class="at-res-main"><a href="${href}"${extAttrs} class="at-res-title">${label}</a></div>` +
            `<div class="at-res-actions">${badge}</div>`
        );
      });
      totalLists++;
    });

    // 3. Symmetrical 2-column NYT author header on Dr. Ram Kairam's page
    if (page.slug === "ram_kairam_md") {
      const $fig = $r.find("figure.at-portrait-frame").first();
      const $firstP = $r.find("p.normalText").first();
      if ($fig.length && $firstP.length && !$fig.parent().hasClass("at-bio-grid")) {
        const gridHtml = `<div class="at-bio-grid">${$.html($fig)}${$.html($firstP)}</div>`;
        $firstP.replaceWith(gridHtml);
        $fig.remove();
      }
    }

    // 4. Clean any empty wrappers left behind
    $r.find("div.at-block, p, li").each((_, el) => {
      const $el = $(el);
      if ($el.find("img, iframe, svg, a").length === 0 && $el.text().replace(/\u00a0/g, " ").trim() === "") {
        $el.remove();
      }
    });

    page.bodyHtml = ($r.html() || "").trim();
    fs.writeFileSync(fp, JSON.stringify(page, null, 2));
  }

  console.log(`Cleaned ${totalLists} resource lists across ${files.length} pages. Removed ${removedDocLinks} legacy DOC/webmail links.`);
}

main();
