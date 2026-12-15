import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const BASE_URL = "https://autismtruths.org/";
const ROOT_DIR = process.cwd();
const CONTENT_DIR = path.join(ROOT_DIR, "content");
const PAGES_DIR = path.join(CONTENT_DIR, "pages");
const IMAGES_DIR = path.join(ROOT_DIR, "public", "assets", "images");
const PDF_DIR = path.join(ROOT_DIR, "public", "assets", "pdf");
const DOC_DIR = path.join(ROOT_DIR, "public", "assets", "doc");

fs.mkdirSync(PAGES_DIR, { recursive: true });
fs.mkdirSync(IMAGES_DIR, { recursive: true });
fs.mkdirSync(PDF_DIR, { recursive: true });
fs.mkdirSync(DOC_DIR, { recursive: true });

const FETCH_HEADERS = {
  Referer: "https://autismtruths.org/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

const FALLBACK_SLUGS = new Set([
  "Parenting",
  "Sexdifferences",
  "TEACCH",
  "World",
  "slides",
  "World'slargestDNAscan",
]);

const discoveredImages = new Set();
const discoveredPdfs = new Map(); // localName -> remoteRelPath
const discoveredDocs = new Map(); // localName -> remoteRelPath

async function fetchText(url) {
  const res = await fetch(url, { headers: FETCH_HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = await res.arrayBuffer();
  return new TextDecoder("windows-1252").decode(buf);
}

function safeDocFilename(rawRel) {
  let clean = rawRel
    .replace(/^https?:\/\/(www\.)?autismtruths\.org\//i, "")
    .replace(/^\.?\//, "")
    .split("?")[0]
    .split("#")[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {
    // keep raw if malformed percent encoding
  }
  const base = path.basename(clean).replace(/[<>:"/\\|?*]+/g, "_").trim();
  return base;
}

function normalizeImageFilename(rawPath) {
  let clean = rawPath
    .replace(/^https?:\/\/(www\.)?autismtruths\.org\//i, "")
    .replace(/^\.?\//, "")
    .split("?")[0]
    .split("#")[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {}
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

function rewriteHrefLocal(href) {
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

  if (rel === "" || rel === "index.php") return "/";
  if (rel.startsWith("search.php")) return "/search/";

  // Hosted PDFs -> local /assets/pdf/<filename>
  if (/^pdf\//i.test(rel)) {
    let targetRel = rel;
    if (rel === "pdf/Autism -" || rel === "pdf/Autism%20-") {
      targetRel = "pdf/Autism - National Institute of Mental Health.pdf";
    }
    const localName = safeDocFilename(targetRel);
    discoveredPdfs.set(localName, targetRel);
    return `/assets/pdf/${encodeURIComponent(localName)}`;
  }

  // Hosted DOCs -> local /assets/doc/<filename>
  if (/^doc\//i.test(rel)) {
    const localName = safeDocFilename(rel);
    discoveredDocs.set(localName, rel);
    return `/assets/doc/${encodeURIComponent(localName)}`;
  }

  // Relative image links
  if (/^(images|modified_images)\//i.test(rel)) {
    discoveredImages.add(rel);
    return `/assets/images/${normalizeImageFilename(rel)}`;
  }

  return trimmed;
}

function rewriteLocalAssetsInJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const data = JSON.parse(raw);

  if (typeof data.bodyHtml === "string") {
    const $ = cheerio.load(`<div id="__root__">${data.bodyHtml}</div>`, null, false);
    $("#__root__ a").each((_, a) => {
      const $a = $(a);
      const href = $a.attr("href");
      if (!href) return;
      const rewritten = rewriteHrefLocal(href);
      $a.attr("href", rewritten);
      if (rewritten.startsWith("/assets/pdf/") || rewritten.startsWith("/assets/doc/")) {
        $a.attr("target", "_blank");
        $a.attr("rel", "noopener noreferrer");
      }
    });
    $("#__root__ img").each((_, img) => {
      const src = $(img).attr("src") || "";
      if (src.startsWith("/assets/images/")) {
        // verify file exists on disk
        const fname = src.replace("/assets/images/", "");
        if (!fs.existsSync(path.join(IMAGES_DIR, fname))) {
          discoveredImages.add(`images/${fname}`);
        }
      }
    });
    data.bodyHtml = $("#__root__").html() || "";
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }
}

async function downloadFileMap(mapEntries, destDir, label) {
  const entries = Array.from(mapEntries.entries());
  console.log(`Downloading ${entries.length} ${label} files into ${destDir}...`);
  let ok = 0;
  let skipped = 0;
  const failed = [];
  const concurrency = 6;

  for (let i = 0; i < entries.length; i += concurrency) {
    const batch = entries.slice(i, i + concurrency);
    await Promise.all(
      batch.map(async ([localName, remoteRel]) => {
        const dest = path.join(destDir, localName);
        if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
          skipped++;
          ok++;
          return;
        }
        try {
          let encodedRel = remoteRel;
          try {
            encodedRel = encodeURI(decodeURI(remoteRel));
          } catch {
            encodedRel = encodeURI(remoteRel);
          }
          const url = `${BASE_URL}${encodedRel}`;
          const res = await fetch(url, { headers: FETCH_HEADERS });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length === 0) throw new Error("Empty file");
          fs.writeFileSync(dest, buf);
          ok++;
        } catch (err) {
          failed.push({ localName, remoteRel, error: err.message });
        }
      })
    );
  }

  console.log(`${label}: ${ok}/${entries.length} ready (${skipped} cached). Failed: ${failed.length}`);
  if (failed.length > 0) {
    console.warn(`Failed ${label}:`, failed.slice(0, 15));
  }
  return { total: entries.length, ok, failed };
}

async function main() {
  // 1. Check sitemap.xml for any missing PDFs, DOCs, or ?p= slugs
  const sitemapXml = await fetchText(`${BASE_URL}sitemap.xml`);
  const sitemapSlugs = new Set();
  for (const m of sitemapXml.matchAll(/index\.php\?p=([^<&#\s]+)/gi)) {
    const s = decodeURIComponent(m[1]).trim();
    if (s && !FALLBACK_SLUGS.has(s)) sitemapSlugs.add(s);
  }
  for (const m of sitemapXml.matchAll(/<loc>https?:\/\/(www\.)?autismtruths\.org\/(pdf\/[^<]+)<\/loc>/gi)) {
    const rel = m[2].trim();
    const localName = safeDocFilename(rel);
    discoveredPdfs.set(localName, rel);
  }
  for (const m of sitemapXml.matchAll(/<loc>https?:\/\/(www\.)?autismtruths\.org\/(doc\/[^<]+)<\/loc>/gi)) {
    const rel = m[2].trim();
    const localName = safeDocFilename(rel);
    discoveredDocs.set(localName, rel);
  }

  // Check which sitemap slugs exist in content/pages
  const existingSlugs = new Set(
    fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))
  );
  const missingSlugs = Array.from(sitemapSlugs).filter((s) => !existingSlugs.has(s));
  console.log(`Sitemap slugs: ${sitemapSlugs.size} | Migrated pages: ${existingSlugs.size} | Missing from sitemap: ${missingSlugs.length}`);
  if (missingSlugs.length > 0) {
    console.log("Missing slugs:", missingSlugs);
  }

  // 2. Rewrite all sidebar.json PDF/DOC links to local /assets/pdf/ and /assets/doc/
  const sidebarPath = path.join(CONTENT_DIR, "sidebar.json");
  const sidebar = JSON.parse(fs.readFileSync(sidebarPath, "utf8"));
  for (const item of sidebar) {
    const nextHref = rewriteHrefLocal(item.href);
    item.href = nextHref;
    item.external = /^https?:\/\//i.test(nextHref);
  }
  fs.writeFileSync(sidebarPath, JSON.stringify(sidebar, null, 2));

  // 3. Rewrite all homepage.json ticker PDF links to local /assets/pdf/
  const homePath = path.join(CONTENT_DIR, "homepage.json");
  const home = JSON.parse(fs.readFileSync(homePath, "utf8"));
  for (const item of home.tickerItems) {
    const nextHref = rewriteHrefLocal(item.href);
    item.href = nextHref;
    item.external = /^https?:\/\//i.test(nextHref);
  }
  fs.writeFileSync(homePath, JSON.stringify(home, null, 2));

  // 4. Rewrite all 136 page JSON files so every PDF/DOC link points locally
  const pageFiles = fs.readdirSync(PAGES_DIR).filter((f) => f.endsWith(".json"));
  for (const pf of pageFiles) {
    rewriteLocalAssetsInJsonFile(path.join(PAGES_DIR, pf));
  }

  // 5. Download all discovered PDFs and DOCs locally!
  const pdfResult = await downloadFileMap(discoveredPdfs, PDF_DIR, "PDF");
  const docResult = await downloadFileMap(discoveredDocs, DOC_DIR, "DOC");

  // 6. Verify every local image referenced in all pages exists & has size > 0
  const missingImgs = [];
  for (const pf of pageFiles) {
    const data = JSON.parse(fs.readFileSync(path.join(PAGES_DIR, pf), "utf8"));
    const matches = (data.bodyHtml || "").matchAll(/\/assets\/images\/([^"'\s)]+)/g);
    for (const m of matches) {
      const f = path.join(IMAGES_DIR, m[1]);
      if (!fs.existsSync(f) || fs.statSync(f).size === 0) {
        missingImgs.push({ page: data.slug, img: m[1] });
      }
    }
  }

  console.log("=== PARITY AUDIT SUMMARY ===");
  console.log(`Pages migrated: ${pageFiles.length}`);
  console.log(`Missing images on disk: ${missingImgs.length}`);
  console.log(`PDFs local: ${pdfResult.ok}/${pdfResult.total}`);
  console.log(`DOCs local: ${docResult.ok}/${docResult.total}`);
  if (missingImgs.length > 0) console.log("Missing images:", missingImgs);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
