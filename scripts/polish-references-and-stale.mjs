import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

let staleFixed = 0;
let refsCollapsed = 0;

// Exact slugs with References / Selected References / "... - References" blocks
const REF_HEADING_RE =
  /<(h[234]|p|b|strong)([^>]*)>\s*(?:<[^>]+>\s*)*((?:Selected\s+)?References|REFERENCES|[^<]{2,60}\s*-\s*References)\s*:?\s*(?:<\/[^>]+>\s*)*<\/\1>/gi;

for (const f of files) {
  const fp = path.join(dir, f);
  const d = JSON.parse(fs.readFileSync(fp, "utf8"));
  let html = d.bodyHtml || "";
  let changed = false;

  // 1. Remove stale "(That section of the site is still under construction, but you can scroll down to see the states.)"
  const beforeStale = html;
  html = html.replace(
    /\s*\(That section of the site is still under construction,\s*but you can scroll down to see the states\.\)/gi,
    ""
  );
  // Remove stale "Last Updated: October 30, 2008" / "Last Updated : October 30,2008" stamps
  html = html.replace(
    /<p[^>]*>\s*(?:<[^>]+>\s*)*Last Updated\s*:\s*October\s*30,\s*2008\s*(?:<\/[^>]+>\s*)*<\/p>/gi,
    ""
  );
  html = html.replace(/Last Updated\s*:\s*October\s*30,\s*2008\s*(?:<br\s*\/?>)?\s*/gi, "");
  if (html !== beforeStale) {
    staleFixed++;
    changed = true;
  }

  // 2. Wrap References / Selected References / "... - References" blocks into sleek collapsible <details class="at-refs-collapse">
  if (!html.includes("at-refs-collapse")) {
    // Process from the last match backwards so indices stay valid
    const matches = [...html.matchAll(REF_HEADING_RE)];
    if (matches.length > 0) {
      for (let i = matches.length - 1; i >= 0; i--) {
        const m = matches[i];
        const headingLabel = m[3].replace(/\s+/g, " ").trim();
        const startIdx = m.index;
        const afterHeadingIdx = startIdx + m[0].length;

        // Find where this reference block ends:
        // Stop before the next <h2>, next non-reference <h3>, or closing </div> of the block / end of document
        const rest = html.slice(afterHeadingIdx);
        const stopMatch = rest.match(
          /<h2\b|<h3\b(?![^>]*>[^<]*References)|<div\s+class="at-block">\s*<h[23]\b/i
        );
        let endOffset = stopMatch ? stopMatch.index : rest.length;

        // Trim any trailing closing </div> tags that belong to outer containers
        let bodyChunk = rest.slice(0, endOffset);
        let trailingDivs = "";
        const trailMatch = bodyChunk.match(/((?:\s*<\/div>)+)\s*$/i);
        if (trailMatch) {
          // Only strip closing </div> tags that exceed open <div> tags inside bodyChunk
          let openCount = (bodyChunk.match(/<div\b/gi) || []).length;
          let closeCount = (bodyChunk.match(/<\/div>/gi) || []).length;
          while (closeCount > openCount) {
            const lastDiv = bodyChunk.lastIndexOf("</div>");
            if (lastDiv === -1) break;
            trailingDivs = bodyChunk.slice(lastDiv) + trailingDivs;
            bodyChunk = bodyChunk.slice(0, lastDiv);
            closeCount--;
          }
        }

        const plainBody = bodyChunk.replace(/<[^>]+>/g, " ").trim();
        if (plainBody.length > 20) {
          const prettyLabel =
            headingLabel.toUpperCase() === "REFERENCES" ? "References" : headingLabel;
          const detailsHtml =
            `<details class="at-refs-collapse">` +
            `<summary class="at-refs-summary">${prettyLabel}</summary>` +
            `<div class="at-refs-body">${bodyChunk.trim()}</div>` +
            `</details>` +
            trailingDivs;

          html = html.slice(0, startIdx) + detailsHtml + html.slice(afterHeadingIdx + endOffset);
          refsCollapsed++;
          changed = true;
        }
      }
    }
  }

  if (changed) {
    d.bodyHtml = html;
    fs.writeFileSync(fp, JSON.stringify(d, null, 2), "utf8");
  }
}

console.log({ staleFixed, refsCollapsed });
