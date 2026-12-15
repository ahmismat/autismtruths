import fs from "node:fs";
import path from "node:path";

const headers = {
  Referer: "https://autismtruths.org/",
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

const targets = [
  ["pdf", "pdf/Autism - 'autos'  Literally a total focus on the self - Simon Baron-Cohen.pdf"],
  ["pdf", "pdf/7. The Pediatrician's Role in Development and Implementation of an Individual Education Plan (IEP) and or an Individual Family Service Plan (IESP).pdf"],
  ["pdf", "pdf/2. Adult Autism & Employment_A Guide for Vocational Rehabilitation Professionals_Scott Standifer_PhD.pdf"],
  ["doc", "doc/Retracted-autism-study-an'elaborate-fraud,'British-journal finds.doc"],
  ["doc", "doc/5 -Director's column The gene-cognition gap_SFARI.doc"],
  ["doc", "doc/4 - World's largest DNA scan for autism uncovers new gene variant for disorder - UCLA Center for Autism Research and Treatment.doc"],
  ["doc", "doc/Dolphin 'Therapy' A Dangerous Fad, Researchers Warn - Marino and Lilienfeld.doc"],
];

for (const [kind, rel] of targets) {
  const url = "https://autismtruths.org/" + encodeURI(rel);
  const res = await fetch(url, { headers });
  const name = path.basename(rel);
  if (res.ok) {
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(path.join("public", "assets", kind, name), buf);
    console.log("OK", res.status, kind, name, buf.length);
  } else {
    console.log("FAIL", res.status, kind, name);
  }
}

// Now verify EVERY local /assets/pdf/ and /assets/doc/ link in all 136 pages + sidebar + homepage
const missing = [];
const pagesDir = path.join(process.cwd(), "content", "pages");
for (const file of fs.readdirSync(pagesDir).filter((f) => f.endsWith(".json"))) {
  const raw = fs.readFileSync(path.join(pagesDir, file), "utf8");
  for (const m of raw.matchAll(/\/assets\/(pdf|doc)\/([^"'\s)\\]+)/g)) {
    const kind = m[1];
    const decoded = decodeURIComponent(m[2]);
    const fullPath = path.join(process.cwd(), "public", "assets", kind, decoded);
    if (!fs.existsSync(fullPath) || fs.statSync(fullPath).size === 0) {
      missing.push({ page: file, kind, decoded });
    }
  }
}

console.log(`Missing referenced local PDF/DOC links across all 136 pages: ${missing.length}`);
if (missing.length > 0) console.log(missing);
