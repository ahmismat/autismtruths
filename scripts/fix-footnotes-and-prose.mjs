import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

function fixTextNode(text) {
  let s = text;

  // 1. Specific glued word+footnote patterns verified across the 136 pages
  s = s.replace(/\b(percent|third|sample|group|neurexins|splicing|reported|synapses|mutation|schizophrenia|genes|recommends|IQs)(\d{1,2})\b/g, '$1<sup class="at-fn">$2</sup>');
  s = s.replace(/\(AAP\)(\d{1,2})\b/g, '(AAP)<sup class="at-fn">$1</sup>');
  s = s.replace(/\bchromosome 16(1,2,3)\b/g, 'chromosome 16<sup class="at-fn">$1</sup>');
  s = s.replace(/\bprevalence (21,44,45,61,64,73,79,81,88,100,102,103,106)\./g, 'prevalence.<sup class="at-fn">$1</sup>');
  s = s.replace(/\bcases, (22,81)\./g, 'cases.<sup class="at-fn">$1</sup>');
  s = s.replace(/Kennedy Krieger Institute (1,2)\b/g, 'Kennedy Krieger Institute<sup class="at-fn">$1</sup>');

  // 2. Punctuation-glued footnote citations: ".1", ".1,2", ",3", ";5", '."11', ';"9'
  //    Strictly skip journal volume:page like "1998;4:6-13", question numbers "Q.1.", "B.2.", decimals "2.1", and ".37, 759"
  s = s.replace(
    /([a-zA-Z)\]"”])([.,;?!]["”']?)(\d{1,2}(?:,\d{1,2})*)(?=(?:\s|$|<|[,;:.!?]))/g,
    (full, prev, punct, nums, offset, str) => {
      // Skip Q.1. / B.2. style labels
      if (/^[A-Z]$/.test(prev) && punct === ".") return full;
      // Skip journal volume:page citations where nums is followed by ":"
      const after = str.slice(offset + full.length, offset + full.length + 2);
      if (after.startsWith(":")) return full;
      return `${prev}${punct}<sup class="at-fn">${nums}</sup>`;
    }
  );

  // 3. AutismOverview glued list-label hyphens
  s = s.replace(/\b(disorder|sclerosis|syndrome|\(IDDs\))-(Nearly|About)\b/g, "$1 — $2");

  // 4. Stray double-period journal citation in DSM-V page
  s = s.replace(/Psychiatry\. \.37,/g, "Psychiatry, 37,");

  // 5. UsefulIpadApps glued domain
  s = s.replace(
    /playing creatively\.fizzbrain\.com/g,
    'playing creatively. <a href="http://fizzbrain.com" target="_blank" rel="noopener noreferrer">fizzbrain.com</a>'
  );

  return s;
}

function fixHtml(html, file) {
  let h = html;

  // Fix spliced mid-sentence ad heading in ServicesCoordinatorscanHelpyourChildwithAutism.json
  if (file === "ServicesCoordinatorscanHelpyourChildwithAutism.json") {
    h = h.replace(
      /<p class="normalText"><b>If the service coordinator does not work for the agency that provides your other services \(e\.g\. housing and day program\), ask how she will gather\s*<\/b><\/p>\s*<h2 class="headingFont_title">Autism Aid: Early Intervention<\/h2>\s*<p class="normalText"><b>important information, how are they notified of any reportable incidents, and how are they included in the planning process\.\s*<\/b><\/p>/i,
      '<p class="normalText"><b>If the service coordinator does not work for the agency that provides your other services (e.g. housing and day program), ask how she will gather important information, how they are notified of any reportable incidents, and how they are included in the planning process.</b></p>'
    );
  }

  // Fix visible text nodes only (never HTML tags or hrefs)
  h = h.replace(/(<[^>]+>)|([^<]+)/g, (match, tag, text) => {
    if (tag) return tag;
    return fixTextNode(text);
  });

  // Add missing terminal period on confirmed unterminated prose paragraphs
  const missingPeriodEndings = [
    "received other treatments",
    "children on the spectrum",
    "rule for your culture",
    "particularly relevant for younger children",
    "greater social and academic independence",
    "assistance throughout their lives",
    "going on around him",
    "solution you've been waiting for",
    "environmental, biologic and genetic factors",
  ];
  for (const ending of missingPeriodEndings) {
    const escaped = ending.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    h = h.replace(new RegExp(`(${escaped})(<\\/p>)`, "g"), "$1.$2");
  }

  // Fix stray "1,2" right at start of expandable preview in SignsAndSymtoms.json ("2 min read 1,2 Whatever")
  h = h.replace(/(<p class="at-expand-p">)1,2\s+/g, "$1");
  // Fix stray "1,2" at start of paragraph in MoodInstabilityandMeltdowns.json
  h = h.replace(/(<p class="normalText">)1,2\s+/g, "$1");
  // Fix 'ASD. "11' in Social_Issues.json and 'visit.14' in WhatshouldIdoifIthinkmychildhasadevelopmentalproblemorautism.json
  h = h.replace(/ASD\. "11/g, 'ASD."<sup class="at-fn">11</sup>');
  h = h.replace(/visit\.14/g, 'visit.<sup class="at-fn">14</sup>');

  return h;
}

let touched = 0;
const updated = [];

for (const f of files) {
  const fullPath = path.join(dir, f);
  const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  const origBody = data.bodyHtml || "";
  const origExcerpt = data.excerpt || "";

  const newBody = fixHtml(origBody, f);
  // Also strip glued footnote digits from plain-text excerpt metadata (like "5 percent22" -> "5 percent")
  const newExcerpt = origExcerpt.replace(/\b(percent|third|sample|group|genes|recommends|IQs)\d{1,2}\b/g, "$1");

  if (newBody !== origBody || newExcerpt !== origExcerpt) {
    data.bodyHtml = newBody;
    data.excerpt = newExcerpt;
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + "\n", "utf8");
    touched++;
    updated.push(f);
  }
}

console.log(`Formatted footnotes & fixed prose across ${touched} pages.`);
console.log(updated.join(", "));
