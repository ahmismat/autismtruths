import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const ROOT = process.cwd();
const PAGES_DIR = path.join(ROOT, "content", "pages");

const DUPLICATE_SLUGS_HIDE_FROM_SEARCH = new Set([
  "Variantsassociated",
  "SimonsSimplexFoundationSFARI",
]);

const SUMMARY_TREATMENTS_CLEAN_HTML = `
<h2>Treatments</h2>
<div class="at-table-wrap">
  <table class="at-data-table">
    <thead>
      <tr>
        <th>Proven</th>
        <th>Possible Benefit</th>
        <th>Unproven</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <ul>
            <li>Applied Behavioral Analysis (ABA)</li>
          </ul>
        </td>
        <td>
          <ul>
            <li>Pictorial Communication Exchange System (PECS)</li>
            <li>Treatment and Education of Autistic and Communication Related Handicapped Children (TEACCH)</li>
            <li>Floor Time</li>
            <li>Relationship Development Intervention (RDI)</li>
            <li>Pivotal Response Treatment (PRT)</li>
            <li>Social Communication / Emotional Regulation / Transactional Support (SCERTS)</li>
          </ul>
        </td>
        <td>
          <ul>
            <li>Complementary and Alternative Medicine Treatments (CAM)</li>
            <li>Secretin</li>
            <li>Chelation</li>
            <li>Hyperbaric Oxygen Therapy (HBOT)</li>
            <li>Intravenous Immune Globulin (IVIG)</li>
            <li>Macrobiotic Diet</li>
            <li>Gluten Free, Casein Free Diet (GFCF)</li>
            <li>Multivitamin &amp; Megavitamin Supplements</li>
            <li>Horseback Riding Therapy</li>
            <li>Dolphin Assisted Therapy</li>
          </ul>
        </td>
      </tr>
    </tbody>
  </table>
</div>

<h3>Treatments for Symptoms</h3>
<div class="at-table-wrap">
  <table class="at-data-table">
    <thead>
      <tr>
        <th>Gastrointestinal &amp; Behavioral</th>
        <th>Neurological &amp; Sleep</th>
        <th>Attribution</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <ul>
            <li>Gastrointestinal (GI)</li>
            <li>Gluten Free, Casein Free Diet (GFCF)</li>
            <li>Disruptive Stereotypes</li>
            <li>Risperidone</li>
          </ul>
        </td>
        <td>
          <ul>
            <li>Epilepsy</li>
            <li>Antiepileptic Drugs</li>
            <li>Sleep</li>
          </ul>
        </td>
        <td>
          <p>Created by <strong>Ram Kairam, MD</strong></p>
        </td>
      </tr>
    </tbody>
  </table>
</div>
`.trim();

function splitBrIntoParagraphs($, $container) {
  $container.find("p").each((_, el) => {
    const $p = $(el);
    const html = $p.html() || "";
    if (!/(<br\s*\/?>\s*){2,}/i.test(html)) return;
    const chunks = html
      .split(/(?:<br\s*\/?>\s*){2,}/i)
      .map((c) => c.trim())
      .filter(Boolean);
    if (chunks.length <= 1) return;
    const replacement = chunks.map((c) => `<p class="normalText">${c}</p>`).join("\n");
    $p.replaceWith(replacement);
  });
}

function cleanPage(slug, rawHtml) {
  if (slug === "SummaryofTreatmentsforAutismRamKairamMD") {
    return SUMMARY_TREATMENTS_CLEAN_HTML;
  }

  let html = (rawHtml || "").replace(/<!--[\s\S]*?-->/g, "");
  const $ = cheerio.load(`<div id="__r__">${html}</div>`, null, false);
  const $r = $("#__r__");

  // 1. Remove any leftover legacy comment chrome (#masterdiv, .bubble-4, #sub1)
  $r.find("#masterdiv, .bubble-4, #sub1").remove();

  // 2. Strip stray scraped "back to top" links or prefixes
  $r.find("a").each((_, a) => {
    const t = $(a).text().replace(/\s+/g, " ").trim().toLowerCase();
    if (t === "back to top" || t === "top" || t === "return to top") {
      $(a).remove();
    }
  });
  $r.find("p, div").each((_, el) => {
    const $el = $(el);
    const h = $el.html() || "";
    if (/^\s*back to top\b/i.test(h)) {
      $el.html(h.replace(/^\s*back to top\s*/i, ""));
    }
  });

  // 3. Fix Dr. Ram Kairam's cut-off sentence cleanly
  if (slug === "ram_kairam_md") {
    $r.find("p").each((_, p) => {
      const $p = $(p);
      const t = $p.text().trim();
      if (/^scientific,\s+evidence-based\s+and\s+proven\s+information/i.test(t)) {
        $p.html(
          "Through Autism Truths, Dr. Kairam is dedicated to sharing " +
            ($p.html() || "").trim()
        );
      }
    });
  }

  // 4. Fix accidental mid-sentence paragraph split on ServicesCoordinatorscanHelpyourChildwithAutism
  if (slug === "ServicesCoordinatorscanHelpyourChildwithAutism") {
    $r.find("p").each((_, p) => {
      const $p = $(p);
      const t = $p.text().trim();
      if (/^important information,\s+how are they notified/i.test(t)) {
        const $prev = $p.prev("p");
        if ($prev.length) {
          $prev.html(`${($prev.html() || "").trim()} ${($p.html() || "").trim()}`);
          $p.remove();
        }
      }
    });
  }

  // 5. Convert <br><br> inside <p> into proper semantic <p> paragraphs
  splitBrIntoParagraphs($, $r);

  // 6. Remove leading/trailing <br> inside paragraphs and empty wrappers
  $r.find("p").each((_, p) => {
    const $p = $(p);
    let h = ($p.html() || "").trim();
    h = h.replace(/^(<br\s*\/?>\s*)+/gi, "").replace(/(<br\s*\/?>\s*)+$/gi, "").trim();
    if (!h && $p.find("img").length === 0) {
      $p.remove();
    } else {
      $p.html(h);
    }
  });

  // 7. Wrap any remaining data tables in .at-table-wrap with .at-data-table
  $r.find("table").each((_, tbl) => {
    const $tbl = $(tbl);
    $tbl.addClass("at-data-table");
    if (!$tbl.parent().hasClass("at-table-wrap")) {
      $tbl.wrap('<div class="at-table-wrap"></div>');
    }
  });

  return ($r.html() || "").trim();
}

function main() {
  const files = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json")).sort();
  const searchIndex = [];
  let masterdivRemoved = 0;

  for (const f of files) {
    const fp = path.join(PAGES_DIR, f);
    const page = JSON.parse(fs.readFileSync(fp, "utf8"));
    if ((page.bodyHtml || "").includes("masterdiv")) masterdivRemoved++;

    page.bodyHtml = cleanPage(page.slug, page.bodyHtml);

    const $plain = cheerio.load(`<div id="__p__">${page.bodyHtml}</div>`, null, false);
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
  console.log(`Perfected all ${files.length} pages. Stripped legacy comment chrome from ${masterdivRemoved} pages.`);
}

main();
