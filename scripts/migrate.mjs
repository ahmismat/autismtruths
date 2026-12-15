import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const BASE_URL = "https://autismtruths.org/";
const ROOT_DIR = process.cwd();
const CONTENT_DIR = path.join(ROOT_DIR, "content");
const PAGES_DIR = path.join(CONTENT_DIR, "pages");
const IMAGES_DIR = path.join(ROOT_DIR, "public", "assets", "images");

fs.mkdirSync(PAGES_DIR, { recursive: true });
fs.mkdirSync(IMAGES_DIR, { recursive: true });

const FALLBACK_SLUGS = new Set([
  "Parenting",
  "Sexdifferences",
  "TEACCH",
  "World",
  "slides",
  "World'slargestDNAscan",
]);

const STATIC_IMAGES = [
  "images/favicon.ico",
  "images/logo.png",
  "images/home.png",
  "images/contact.png",
  "images/aboutautismtruths.png",
  "images/understandingautism.png",
  "images/treatments.png",
  "images/education.png",
  "images/familysupport.png",
  "images/facebook.png",
  "images/twitter.png",
  "images/youtube.png",
  "images/tumblr.png",
  "images/podcasts.png",
  "images/doc.png",
  "images/Buttons.png",
  "images/comment.png",
  "images/lock.png",
  "images/bg.jpg",
  "images/bg_inner_page_bg_repeat.jpg",
  "images/bg_inner_page_bg1.jpg",
  "images/bg_inner_page_bg_2.jpg",
  "images/bg_inner_page_bg_3.jpg",
  "images/bg_inner_page_bg_green.jpg",
  "images/bg_inner_page_bg_f.jpg",
  "images/banner.jpg",
  "images/banner1.jpg",
  "images/banner2.jpg",
  "images/left.png",
  "images/right.png",
  "images/line.png",
  "images/footer_bg1.png",
  "images/i_search.png",
  "modified_images/name1.jpg",
  "modified_images/name2.jpg",
  "modified_images/name3.jpg",
  "modified_images/2.jpg",
  "modified_images/3.jpg",
  "modified_images/4.jpg",
  "modified_images/5.jpg",
];

const discoveredImages = new Set(STATIC_IMAGES);

const FETCH_HEADERS = {
  Referer: "https://autismtruths.org/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

async function fetchText(url) {
  const res = await fetch(url, { headers: FETCH_HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = await res.arrayBuffer();
  return new TextDecoder("windows-1252").decode(buf);
}

function normalizeAssetFilename(rawPath) {
  let clean = rawPath
    .replace(/^https?:\/\/(www\.)?autismtruths\.org\//i, "")
    .replace(/^\.?\//, "")
    .split("?")[0]
    .split("#")[0];
  clean = decodeURIComponent(clean);
  if (clean.startsWith("modified_images/")) {
    return "mod_" + path.basename(clean).replace(/\s+/g, "_");
  }
  return path.basename(clean).replace(/\s+/g, "_");
}

function resolveRemoteImagePath(src) {
  if (!src) return null;
  const trimmed = src.trim();
  if (/^data:/i.test(trimmed)) return null;
  if (/^https?:\/\//i.test(trimmed)) {
    if (!/autismtruths\.org/i.test(trimmed)) return null;
    return trimmed.replace(/^https?:\/\/(www\.)?autismtruths\.org\//i, "");
  }
  return trimmed.replace(/^\.?\//, "");
}

function rewriteHref(href) {
  if (!href) return href;
  const trimmed = href.trim();
  if (
    trimmed === "#" ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("tel:") ||
    trimmed.startsWith("javascript:")
  ) {
    return trimmed;
  }

  // Handle full autismtruths.org URLs
  let rel = trimmed;
  if (/^https?:\/\/(www\.)?autismtruths\.org\//i.test(trimmed)) {
    rel = trimmed.replace(/^https?:\/\/(www\.)?autismtruths\.org\//i, "");
  } else if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  rel = rel.replace(/^\.?\//, "");

  // index.php?p=slug
  const pMatch = rel.match(/^index\.php\?p=([^&#]+)/i);
  if (pMatch) {
    const slug = decodeURIComponent(pMatch[1]).trim();
    if (slug === "World'slargestDNAscan") return "/WorldslargestDNAscan/";
    if (FALLBACK_SLUGS.has(slug)) return "/";
    return `/${slug}/`;
  }

  if (rel === "" || rel === "index.php") {
    return "/";
  }

  if (rel.startsWith("search.php")) {
    return "/search/";
  }

  // Hosted PDFs or DOCs on original server
  if (/^(pdf|doc)\//i.test(rel)) {
    // Fix known broken truncated link
    if (rel === "pdf/Autism -" || rel === "pdf/Autism%20-") {
      return "https://autismtruths.org/pdf/Autism%20-%20National%20Institute%20of%20Mental%20Health.pdf";
    }
    return `https://autismtruths.org/${encodeURI(decodeURI(rel))}`;
  }

  // Relative image links
  if (/^(images|modified_images)\//i.test(rel)) {
    discoveredImages.add(rel);
    return `/assets/images/${normalizeAssetFilename(rel)}`;
  }

  return trimmed;
}

function cleanAndRewriteHtml($, container) {
  const clone = container.clone();

  // Remove scripts, iframes (comments iframe), comment toggle buttons, and legacy style tags
  clone.find("script, style, noscript").remove();
  clone.find('iframe[name="contentframe"], iframe[src*="blogComments"]').remove();
  clone.find("#newsletter-validate-detail").remove();
  clone.find('img[src*="Buttons.png"]').closest("table, div, tr, p, a").remove();
  clone.find('img[src*="bkg-comment-bubble"]').closest("table, div, tr").remove();
  clone.find(".comment_box_bg, .comment_count, #comment_div, #div_id").remove();

  // Remove duplicate section title row (rendered in our page banner)
  clone.find(".headingFont_title_top").closest("tr").remove();

  // Strip 9-slice rounded corner decorative cells & convert colored panels to clean cards
  clone.find('img[src*="round/rounded_heading"]').remove();
  clone.find("td").each((_, td) => {
    const $td = $(td);
    const bg = $td.attr("background") || "";
    const style = $td.attr("style") || "";
    if (bg.includes("round/rounded_heading")) {
      $td.removeAttr("background");
    }
    if (/round\/rounded_heading/i.test(style)) {
      const textContent = $td.text().replace(/\u00a0/g, "").trim();
      const hasChildren = $td.find("h1,h2,h3,h4,p,ul,ol,img,a,table").length > 0;
      if (!textContent && !hasChildren) {
        $td.remove();
        return;
      }
      // Keep heading cell (e.g. rounded_heading_gg_strip.jpg), strip background url
      $td.attr(
        "style",
        style
          .replace(/background\s*:[^;]+;?/gi, "")
          .replace(/width\s*:\s*\d+px;?/gi, "")
          .trim()
      );
      $td.addClass("at-pill-heading");
    }
    // Clean any remaining background:url(images/...) in inline styles
    const curStyle = $td.attr("style") || "";
    if (/background[^;]*url\(/i.test(curStyle)) {
      $td.attr("style", curStyle.replace(/background[^;]*url\([^)]*\)[^;]*;?/gi, "").trim());
    }
    // Tag colored card cells
    if (/#FEF5D6/i.test(curStyle)) $td.addClass("at-card at-card-cream");
    else if (/#E1F6FB/i.test(curStyle)) $td.addClass("at-card at-card-cyan");
    else if (/#BBE5FE|#BBE4FF/i.test(curStyle)) $td.addClass("at-card at-card-blue");
    else if (/#FEDEE3/i.test(curStyle)) $td.addClass("at-card at-card-pink");
  });

  // Remove now-empty decorative rows
  clone.find("tr").each((_, tr) => {
    const $tr = $(tr);
    if ($tr.children("td, th").length === 0) {
      $tr.remove();
    }
  });

  // Strip legacy IE6 AlphaImageLoader / opacity:0 filter hacks
  clone.find("[style]").each((_, el) => {
    const $el = $(el);
    let s = $el.attr("style") || "";
    if (/progid:DXImageTransform/i.test(s)) {
      s = s.replace(/filter\s*:[^;]+;?/gi, "").trim();
      if (s) $el.attr("style", s);
      else $el.removeAttr("style");
    }
    if (/background[^;]*url\(/i.test(s)) {
      s = s.replace(/background[^;]*url\([^)]*\)[^;]*;?/gi, "").trim();
      if (s) $el.attr("style", s);
      else $el.removeAttr("style");
    }
  });

  // Rewrite all <img> src attributes to local /assets/images/
  clone.find("img").each((_, img) => {
    const $img = $(img);
    const src = $img.attr("src");
    const remoteRel = resolveRemoteImagePath(src);
    if (remoteRel) {
      discoveredImages.add(remoteRel);
      const localName = normalizeAssetFilename(remoteRel);
      $img.attr("src", `/assets/images/${localName}`);
      if (!$img.attr("alt")) {
        $img.attr("alt", "");
      }
      $img.attr("loading", "lazy");
    }
  });

  // Rewrite all <a> href attributes
  clone.find("a").each((_, a) => {
    const $a = $(a);
    const href = $a.attr("href");
    if (!href) return;
    const nextHref = rewriteHref(href);
    $a.attr("href", nextHref);
    if (/^https?:\/\//i.test(nextHref)) {
      $a.attr("target", "_blank");
      $a.attr("rel", "noopener noreferrer");
    }
  });

  // Remove fixed widths on tables/cells that break mobile responsiveness
  clone.find("table, td, tr, div").each((_, el) => {
    const $el = $(el);
    const w = $el.attr("width");
    if (w && parseInt(w, 10) > 260) {
      $el.removeAttr("width");
    }
  });

  return clone.html()?.trim() || "";
}

async function extractSidebar() {
  console.log("Fetching sidebar from what_is_autismtruths...");
  const html = await fetchText(`${BASE_URL}index.php?p=what_is_autismtruths`);
  const $ = cheerio.load(html);
  const items = [];
  const seen = new Set();

  $(".mlmenu ul li a, .list_left a").each((_, a) => {
    const $a = $(a);
    const label = $a.text().replace(/\s+/g, " ").trim();
    const rawHref = $a.attr("href") || "";
    if (!label || !rawHref) return;
    const href = rewriteHref(rawHref);
    const key = `${label}|${href}`;
    if (seen.has(key)) return;
    seen.add(key);
    items.push({
      label,
      href,
      external: /^https?:\/\//i.test(href),
    });
  });

  console.log(`Extracted ${items.length} sidebar items.`);
  return items;
}

async function extractHomepage() {
  console.log("Extracting homepage sections (slides.php, banner.html, Sample.html)...");
  const [slidesHtml, bannerHtml, sampleHtml] = await Promise.all([
    fetchText(`${BASE_URL}slides.php`),
    fetchText(`${BASE_URL}banner.html`),
    fetchText(`${BASE_URL}Sample.html`),
  ]);

  const $slides = cheerio.load(slidesHtml);
  const $banner = cheerio.load(bannerHtml);
  const $sample = cheerio.load(sampleHtml);

  // Extract hero slides
  const heroSlides = [
    { image: "/assets/images/banner.jpg", alt: "Autism Truths - Evidence-based information on Autism Spectrum Disorders" },
    { image: "/assets/images/banner1.jpg", alt: "Understanding Autism, Treatments, and Family Support" },
    { image: "/assets/images/banner2.jpg", alt: "Autism Truths Resources for Parents and Families" },
  ];

  // Extract center 4-slide mini-carousel
  const miniSlides = [];
  $banner("img").each((_, img) => {
    const src = $banner(img).attr("src");
    const rel = resolveRemoteImagePath(src);
    if (rel && rel.includes("modified_images/")) {
      discoveredImages.add(rel);
      miniSlides.push({
        image: `/assets/images/${normalizeAssetFilename(rel)}`,
        alt: "Autism Truths featured visual",
      });
    }
  });

  // Extract left & right card text from slides.php if any
  const slidesTextBlocks = [];
  $slides("td, div, p, a").each((_, el) => {
    const $el = $slides(el);
    if ($el.children("table, td, tr").length > 0) return;
    const text = $el.text().replace(/\s+/g, " ").trim();
    if (text && text.length > 12 && !slidesTextBlocks.includes(text)) {
      slidesTextBlocks.push(text);
    }
  });

  // Extract Simon Baron-Cohen horizontal ticker items from Sample.html
  const tickerItems = [];
  $sample("a").each((_, a) => {
    const $a = $sample(a);
    const label = $a.text().replace(/\s+/g, " ").trim();
    const rawHref = $a.attr("href") || "";
    if (!label || !rawHref) return;
    const href = rewriteHref(rawHref);
    tickerItems.push({
      label,
      href,
      external: /^https?:\/\//i.test(href),
    });
  });

  return {
    heroSlides,
    miniSlides:
      miniSlides.length > 0
        ? miniSlides
        : [
            { image: "/assets/images/mod_2.jpg", alt: "Autism Truths slide 1" },
            { image: "/assets/images/mod_3.jpg", alt: "Autism Truths slide 2" },
            { image: "/assets/images/mod_4.jpg", alt: "Autism Truths slide 3" },
            { image: "/assets/images/mod_5.jpg", alt: "Autism Truths slide 4" },
          ],
    leftFadingImages: [
      "/assets/images/mod_name1.jpg",
      "/assets/images/mod_name2.jpg",
      "/assets/images/mod_name3.jpg",
    ],
    rightFadingImages: [
      "/assets/images/mod_name2.jpg",
      "/assets/images/mod_name3.jpg",
      "/assets/images/mod_name1.jpg",
    ],
    tickerTitle: "Simon Baron-Cohen",
    tickerItems,
    slidesTextBlocks: slidesTextBlocks.slice(0, 10),
  };
}

async function discoverSlugs(sidebarItems) {
  const slugs = new Set([
    "what_is_autismtruths",
    "ram_kairam_md",
    "contact_autism_truths",
    "whatIsAutism",
    "Simon_Baron_Cohen",
    "SignsAndSymtoms",
    "causes",
    "co_morbid_conditions",
    "dms_v",
    "evidence_based",
    "possible_benefit",
    "unproven_dangerous",
    "for_symptoms",
    "early_intervention",
    "committee_for_preschool_education",
    "department_of_education_of_newyork_city",
    "individualized_education_plan",
    "managing",
    "newyorkrespurces",
  ]);

  // From sitemap.xml
  try {
    const xml = await fetchText(`${BASE_URL}sitemap.xml`);
    const matches = xml.matchAll(/index\.php\?p=([^<&#\s]+)/gi);
    for (const m of matches) {
      const s = decodeURIComponent(m[1]).trim();
      if (s && !FALLBACK_SLUGS.has(s)) slugs.add(s);
    }
  } catch (e) {
    console.warn("Could not fetch sitemap.xml:", e.message);
  }

  // From sidebar
  for (const item of sidebarItems) {
    if (!item.external && item.href.startsWith("/") && item.href.length > 2) {
      const s = item.href.replace(/^\/|\/$/g, "");
      if (s && s !== "search" && !FALLBACK_SLUGS.has(s)) slugs.add(s);
    }
  }

  return Array.from(slugs).sort((a, b) => a.localeCompare(b));
}

function detectBannerImage($, section) {
  const html = $.html();
  const match = html.match(/images\/(bg_inner_page_bg[^"')\s]+\.jpg)/i);
  if (match) {
    discoveredImages.add(`images/${match[1]}`);
    return `/assets/images/${match[1]}`;
  }
  const sec = (section || "").toLowerCase();
  if (sec.includes("understanding")) return "/assets/images/bg_inner_page_bg_2.jpg";
  if (sec.includes("treatment")) return "/assets/images/bg_inner_page_bg_3.jpg";
  if (sec.includes("education")) return "/assets/images/bg_inner_page_bg_green.jpg";
  if (sec.includes("family") || sec.includes("new york")) return "/assets/images/bg_inner_page_bg_f.jpg";
  return "/assets/images/bg_inner_page_bg1.jpg";
}

async function fetchAndParsePage(slug) {
  const url = `${BASE_URL}index.php?p=${encodeURIComponent(slug)}`;
  const html = await fetchText(url);
  const $ = cheerio.load(html);

  const rawTitle = $("title").text().replace(/\s+/g, " ").trim();
  // Detect homepage fallback
  if (rawTitle.toLowerCase() === "autism truths" && $('iframe[src*="slides.php"]').length > 0) {
    return null;
  }

  const section = $(".headingFont_title_top").first().text().replace(/\s+/g, " ").trim() || "Autism Truths";
  const bannerImage = detectBannerImage($, section);

  // Locate main content cell: right-hand column inside .box1 (sibling of .box10 sidebar)
  let contentContainer = null;
  const sidebarTd = $(".box10").closest("td");
  if (sidebarTd.length > 0) {
    const nextTds = sidebarTd.nextAll("td");
    if (nextTds.length > 0) {
      contentContainer = nextTds.last();
    }
  }

  if (!contentContainer || contentContainer.length === 0) {
    contentContainer = $(".box1").first();
  }

  const hasComments =
    html.includes("blogComments.php") || html.includes("Buttons.png");

  const heading =
    contentContainer.find("h2").first().text().replace(/\s+/g, " ").trim() ||
    rawTitle.replace(/\s*\|\s*Autism Truths\s*$/i, "").trim() ||
    slug;

  const bodyHtml = cleanAndRewriteHtml($, contentContainer);
  const $clean = cheerio.load(`<div>${bodyHtml}</div>`);
  const plainText = $clean("div").text().replace(/\s+/g, " ").trim();

  // Discover any additional ?p= slugs referenced in this page
  const linkedSlugs = [];
  $("a[href*='index.php?p=']").each((_, a) => {
    const href = $(a).attr("href") || "";
    const m = href.match(/index\.php\?p=([^&#]+)/i);
    if (m) {
      const s = decodeURIComponent(m[1]).trim();
      if (s && !FALLBACK_SLUGS.has(s)) linkedSlugs.push(s);
    }
  });

  const isHub =
    contentContainer.find(".titlw_sub_list").length > 0 ||
    contentContainer.find('img[src*="doc.png"]').length > 0;

  const cleanTitle =
    rawTitle && rawTitle.toLowerCase() !== "autism truths"
      ? rawTitle.replace(/\s*\|\s*Autism Truths\s*$/i, "").trim()
      : heading;

  return {
    slug,
    rawTitle:
      rawTitle && rawTitle.toLowerCase() !== "autism truths"
        ? rawTitle
        : `${heading} | Autism Truths`,
    title: cleanTitle || heading,
    section,
    bannerImage,
    heading,
    isHub,
    hasComments,
    bodyHtml,
    excerpt: plainText.slice(0, 220),
    plainText,
    linkedSlugs,
  };
}

async function downloadAllImages() {
  const list = Array.from(discoveredImages);
  console.log(`Downloading ${list.length} images into public/assets/images/...`);
  let ok = 0;
  let failed = [];

  const concurrency = 8;
  for (let i = 0; i < list.length; i += concurrency) {
    const batch = list.slice(i, i + concurrency);
    await Promise.all(
      batch.map(async (relPath) => {
        const cleanRel = relPath.replace(/^\.?\//, "");
        const localName = normalizeAssetFilename(cleanRel);
        const dest = path.join(IMAGES_DIR, localName);
        if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
          ok++;
          return;
        }
        try {
          const url = `${BASE_URL}${encodeURI(decodeURI(cleanRel))}`;
          const res = await fetch(url, { headers: FETCH_HEADERS });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const arr = Buffer.from(await res.arrayBuffer());
          fs.writeFileSync(dest, arr);
          ok++;
        } catch (err) {
          failed.push({ relPath, error: err.message });
        }
      })
    );
  }
  console.log(`Images downloaded: ${ok}/${list.length}. Failed: ${failed.length}`);
  if (failed.length > 0) {
    console.warn("Failed images:", failed);
  }
}

async function main() {
  const sidebar = await extractSidebar();
  fs.writeFileSync(
    path.join(CONTENT_DIR, "sidebar.json"),
    JSON.stringify(sidebar, null, 2)
  );

  const homepage = await extractHomepage();
  fs.writeFileSync(
    path.join(CONTENT_DIR, "homepage.json"),
    JSON.stringify(homepage, null, 2)
  );

  const queue = await discoverSlugs(sidebar);
  const visited = new Set();
  const pagesIndex = [];
  const searchIndex = [];

  console.log(`Starting crawl of ${queue.length} initial slugs...`);

  while (queue.length > 0) {
    const batch = [];
    while (batch.length < 6 && queue.length > 0) {
      const next = queue.shift();
      if (!visited.has(next)) {
        visited.add(next);
        batch.push(next);
      }
    }
    if (batch.length === 0) break;

    const results = await Promise.all(
      batch.map(async (slug) => {
        try {
          return await fetchAndParsePage(slug);
        } catch (err) {
          console.warn(`Failed slug ${slug}: ${err.message}`);
          return null;
        }
      })
    );

    for (const page of results) {
      if (!page) continue;
      for (const ls of page.linkedSlugs) {
        if (!visited.has(ls) && !FALLBACK_SLUGS.has(ls)) {
          queue.push(ls);
        }
      }

      const { linkedSlugs, plainText, ...pageFile } = page;
      fs.writeFileSync(
        path.join(PAGES_DIR, `${page.slug}.json`),
        JSON.stringify(pageFile, null, 2)
      );

      pagesIndex.push({
        slug: page.slug,
        title: page.title,
        rawTitle: page.rawTitle,
        section: page.section,
        heading: page.heading,
        isHub: page.isHub,
      });

      searchIndex.push({
        slug: page.slug,
        title: page.title,
        section: page.section,
        heading: page.heading,
        excerpt: page.excerpt,
        text: plainText.slice(0, 3000),
      });
    }
  }

  pagesIndex.sort((a, b) => a.slug.localeCompare(b.slug));
  fs.writeFileSync(
    path.join(CONTENT_DIR, "pages-index.json"),
    JSON.stringify(pagesIndex, null, 2)
  );
  fs.writeFileSync(
    path.join(CONTENT_DIR, "search-index.json"),
    JSON.stringify(searchIndex)
  );

  console.log(`Saved ${pagesIndex.length} pages into content/pages/.`);
  await downloadAllImages();
  console.log("Migration complete!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
