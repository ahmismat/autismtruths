import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

let pagesUpdated = 0;
let linksConverted = 0;

// Safely auto-link bare URLs in text nodes ONLY (never inside HTML tags or existing <a>...</a>)
function autoLinkHtml(html) {
  let result = "";
  let inAnchor = 0;
  let i = 0;

  // Tokenize into tags vs text chunks
  const tokens = html.match(/(<[^>]+>|[^<]+)/g) || [];
  for (const tok of tokens) {
    if (tok.startsWith("<")) {
      if (/^<a\b/i.test(tok)) inAnchor++;
      else if (/^<\/a>/i.test(tok)) inAnchor = Math.max(0, inAnchor - 1);
      result += tok;
    } else if (inAnchor > 0) {
      result += tok;
    } else {
      // Match https://..., http://..., or www.domain.tld/...
      const replaced = tok.replace(
        /\b((?:https?:\/\/|www\.)[^\s<>"'()]+[^\s<>"'().,;:!?\]])/gi,
        (match) => {
          // Strip trailing punctuation if accidentally captured
          let url = match;
          let trail = "";
          while (/[.,;:!?)\]]$/.test(url)) {
            trail = url.slice(-1) + trail;
            url = url.slice(0, -1);
          }
          if (url.length < 7) return match;
          const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
          linksConverted++;
          return `<a href="${href}" target="_blank" rel="noopener noreferrer">${url}</a>${trail}`;
        }
      );
      result += replaced;
    }
  }
  return result;
}

for (const f of files) {
  const fp = path.join(dir, f);
  const d = JSON.parse(fs.readFileSync(fp, "utf8"));
  const before = d.bodyHtml || "";
  const after = autoLinkHtml(before);
  if (after !== before) {
    d.bodyHtml = after;
    fs.writeFileSync(fp, JSON.stringify(d, null, 2), "utf8");
    pagesUpdated++;
  }
}

console.log({ pagesUpdated, linksConverted });
