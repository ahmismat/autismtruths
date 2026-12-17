import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

const patterns = [
  { name: "replacement_char", raw: true, re: /\uFFFD/g },
  { name: "control_chars", raw: true, re: /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F-\x9F]/g },
  { name: "mojibake_utf8", raw: true, re: /Ã[\x80-\xBF]|â€[\x80-\xBF]?|Â[\xA0-\xBF]|Â /g },
  { name: "broken_entity", raw: true, re: /&amp;(?:amp|nbsp|quot|apos|lt|gt|rsquo|lsquo|rdquo|ldquo|ndash|mdash|#\d+);|&(?:nbsp|quot|amp|lt|gt|rsquo|lsquo|rdquo|ldquo|ndash|mdash)(?![;a-zA-Z])/g },
  { name: "percent_artifact", raw: false, re: /\d+%[A-Za-z0-9]|%[0-9A-Fa-f]{2}/g },
  { name: "double_punct", raw: false, re: /,,|\.\.(?!\.)|;;|\?\?|!!/g },
  { name: "missing_space_after_punct", raw: false, re: /[a-z][.,;:][A-Z][a-z]/g },
  { name: "space_before_punct", raw: false, re: /\s+[.,;:!?](?=\s|$)/g },
  { name: "glued_paren", raw: false, re: /[a-zA-Z]\([a-zA-Z]|\)[a-zA-Z]/g },
  { name: "space_inside_paren", raw: false, re: /\(\s+|\s+\)/g },
  { name: "stray_question_in_word", raw: false, re: /[a-z]\?[a-z]/g },
  { name: "stray_backtick", raw: false, re: /`/g },
  { name: "broken_percent_text", raw: false, re: /\b\d+\s+%/g },
  { name: "nbsp_or_multi_space", raw: true, re: /&nbsp;&nbsp;|\u00A0{2,}/g },
  { name: "empty_tags_or_hr", raw: true, re: /<hr\b[^>]*>|<p>\s*(?:&nbsp;|\s)*<\/p>|<div>\s*(?:&nbsp;|\s)*<\/div>/gi },
];

const summary = {};
for (const p of patterns) summary[p.name] = { count: 0, pages: new Set(), samples: [] };

for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const rawHtml = data.bodyHtml || "";
  const plainText = rawHtml
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ");
  const noUrls = plainText.replace(/https?:\/\/\S+|www\.\S+/g, " ");

  for (const p of patterns) {
    const target = p.raw ? rawHtml : noUrls;
    p.re.lastIndex = 0;
    let m;
    while ((m = p.re.exec(target)) !== null) {
      summary[p.name].count++;
      summary[p.name].pages.add(f);
      if (summary[p.name].samples.length < 12) {
        const ctx = target.slice(Math.max(0, m.index - 25), Math.min(target.length, m.index + m[0].length + 25));
        summary[p.name].samples.push(`${f}: ${JSON.stringify(ctx)}`);
      }
    }
  }
}

for (const [k, v] of Object.entries(summary)) {
  if (v.count > 0) {
    console.log(`\n=== ${k}: ${v.count} hits across ${v.pages.size} pages ===`);
    v.samples.forEach((s) => console.log("  " + s));
  }
}
