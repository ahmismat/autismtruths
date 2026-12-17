import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

function sanitizeTextSegment(str) {
  let s = str;

  // 1. Fix double-encoded UTF-8 mojibake (â€“ â€” â€™ â€˜ â€œ â€)
  s = s.replace(/\u00E2\u0080\u0093/g, "–");
  s = s.replace(/\u00E2\u0080\u0094/g, "—");
  s = s.replace(/\u00E2\u0080\u0098/g, "‘");
  s = s.replace(/\u00E2\u0080\u0099/g, "’");
  s = s.replace(/\u00E2\u0080\u009C/g, "“");
  s = s.replace(/\u00E2\u0080\u009D/g, "”");
  s = s.replace(/\u00E2\u0080\u00A6/g, "…");
  // Also handle literal UTF-8 strings if already decoded to Windows-1252 chars
  s = s.replace(/â€“/g, "–");
  s = s.replace(/â€”/g, "—");
  s = s.replace(/â€˜/g, "‘");
  s = s.replace(/â€™/g, "’");
  s = s.replace(/â€œ/g, "“");
  s = s.replace(/â€\u009D/g, "”");
  s = s.replace(/â€/g, "”");

  // 2. Fix MacRoman em-dash misdecoded as Ð (U+00D0)
  s = s.replace(/\s*\u00D0\s*/g, " — ");

  // 3. Fix stray control characters / tabs
  s = s.replace(/\t+/g, " ");

  // 4. Fix double periods (not ellipses "...")
  s = s.replace(/([^.])\.\.(?!\.)/g, "$1.");

  // 5. Fix missing space after sentence-ending period/comma/semicolon/colon before a Capitalized word
  //    (Avoid URLs, decimals, initials like "U.S.", "Ph.D.", "M.D.")
  //    We split by URLs so URLs are never touched
  const parts = s.split(/(https?:\/\/\S+|www\.\S+|\S+@\S+)/g);
  for (let i = 0; i < parts.length; i += 2) {
    let seg = parts[i];
    // Missing space after comma or semicolon before word: "Albany,New" -> "Albany, New"
    seg = seg.replace(/([a-z]{2,})([,;])([A-Z][a-z])/g, "$1$2 $3");
    // Missing space after period following 2+ lowercase letters before Capitalized word: "communities.The" -> "communities. The", "Dr.Max" -> "Dr. Max"
    seg = seg.replace(/([a-z]{2,})\.([A-Z][a-z])/g, "$1. $2");
    seg = seg.replace(/\b(Dr|Mr|Mrs|Ms|Prof)\.([A-Z][a-z])/g, "$1. $2");

    // Stray space before comma, period, semicolon, colon, question mark, exclamation mark
    // (Skip ellipsis " ..." and skip standalone punctuation)
    seg = seg.replace(/([a-zA-Z0-9)\]"”’])\s+([,;:.!?])(?=\s|$|[)\]"])/g, "$1$2");

    // Stray space before closing paren: "etc. )" -> "etc.)"
    seg = seg.replace(/\s+\)/g, ")");
    // Stray space after opening paren: "( foo" -> "(foo"
    seg = seg.replace(/\(\s+/g, "(");

    // Collapse excessive multiple spaces to single space
    seg = seg.replace(/ {2,}/g, " ");

    parts[i] = seg;
  }
  s = parts.join("");

  return s;
}

function sanitizeHtml(html) {
  let h = html;

  // Remove stray <hr> divider tags inside article copy
  h = h.replace(/<hr\b[^>]*>\s*/gi, "");

  // Sanitize only text nodes (outside HTML tags) so attributes/hrefs are never altered
  h = h.replace(/(<[^>]+>)|([^<]+)/g, (match, tag, text) => {
    if (tag) return tag;
    return sanitizeTextSegment(text);
  });

  // Fix stray space right before punctuation across inline tag boundaries like "</b> ." or "</a> ,"
  h = h.replace(/(<\/(?:strong|b|em|i|span|a)>)\s+([.,;:!?])(?=\s|<|$)/gi, "$1$2");

  // Fix empty paragraphs/divs
  h = h.replace(/<p(?:\s+class="[^"]*")?>\s*(?:&nbsp;|\s)*<\/p>/gi, "");

  return h;
}

let modifiedFiles = 0;
const touched = [];

for (const f of files) {
  const fullPath = path.join(dir, f);
  const raw = fs.readFileSync(fullPath, "utf8");
  const data = JSON.parse(raw);

  const origTitle = data.title || "";
  const origExcerpt = data.excerpt || "";
  const origBody = data.bodyHtml || "";

  const newTitle = sanitizeTextSegment(origTitle).trim();
  const newExcerpt = sanitizeTextSegment(origExcerpt).trim();
  const newBody = sanitizeHtml(origBody);

  if (newTitle !== origTitle || newExcerpt !== origExcerpt || newBody !== origBody) {
    data.title = newTitle;
    data.excerpt = newExcerpt;
    data.bodyHtml = newBody;
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + "\n", "utf8");
    modifiedFiles++;
    touched.push(f);
  }
}

console.log(`Sanitized ${modifiedFiles} of ${files.length} pages.`);
if (touched.length) {
  console.log("Updated files:", touched.join(", "));
}
