import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

// Exact confirmed spelling/word-glue/duplicate-word fixes applied ONLY to visible text nodes (never hrefs/URLs)
const TEXT_FIXES = [
  [/\bAdolscents\b/g, "Adolescents"],
  [/\bautsim\b/g, "autism"],
  [/\bbeused\b/g, "be used"],
  [/\bDisbailities_Putting\b/g, "Disabilities — Putting"],
  [/\bDisbailities\b/g, "Disabilities"],
  [/\bdistractable\b/g, "distractible"],
  [/\bGastrointenstinal\b/g, "Gastrointestinal"],
  [/\bgastrointenstinal\b/g, "gastrointestinal"],
  [/\bLanjochere\b/g, "Lajonchere"],
  [/\bQueensand\b/g, "Queens and"],
  [/\bnaturalisitic\b/g, "naturalistic"],
  [/\bOrganiztion\b/g, "Organization"],
  [/\bparentrun\b/g, "parent-run"],
  [/\bpropioception\b/g, "proprioception"],
  [/\bpropioceptive\b/g, "proprioceptive"],
  [/\bShreibman\b/g, "Schreibman"],
  [/\bRett Sydrome\b/g, "Rett Syndrome"],
  [/\bspecfication\b/g, "specification"],
  [/\bsudomain\b/g, "subdomain"],
  [/\btheprocess\b/g, "the process"],
  [/\bWizniter\b/g, "Wiznitzer"],
  [/CallahanTribune reportersNovember/g, "Callahan, Tribune reporters — November"],
  [/\bhappening happening\b/g, "happening"],
  [/\bhe had had been paid\b/g, "he had been paid"],
  [/\bWhen a the parent\b/g, "When a parent"],
  // Snap mid-word ellipsis truncations (e.g. "developmen…", "behavio…") back to clean word boundary
  [/\s+\S+(?=…)/g, (m, offset, str) => {
    // Only snap if the word immediately before '…' looks truncated (doesn't end with punctuation)
    // Wait: better to trim the partial last word before '…' only inside preview paragraphs
    return m;
  }],
];

function fixTextNode(text) {
  let s = text;
  for (const [re, rep] of TEXT_FIXES) {
    if (typeof rep === "string") {
      s = s.replace(re, rep);
    }
  }
  return s;
}

function fixHtml(html) {
  // 1. Fix visible text nodes only (never attributes/URLs)
  let h = html.replace(/(<[^>]+>)|([^<]+)/g, (match, tag, text) => {
    if (tag) return tag;
    return fixTextNode(text);
  });

  // 2. Snap mid-word truncations inside <p class="at-expand-p">...…</p> to clean word boundaries
  //    e.g. "...mental retardat…" -> "...mental…"
  h = h.replace(/(<p class="at-expand-p">[\s\S]*?)([A-Za-z]+)([…])(<\/p>)/g, (full, pre, lastWord, ellip, close) => {
    // If lastWord is likely cut mid-word (check if it's in our known cut stems or short fragment)
    const knownComplete = /^(the|and|for|with|that|this|from|have|been|will|are|was|were|not|but|can|all|one|two|use|may|who|its|his|her|our|you|your|they|them|their|into|more|some|than|also|only|most|such|very|many|much|each|both|over|well|even|back|then|when|what|which|where|while|about|after|other|these|those|would|could|should|autism|child|children|parents|family|school|study|people|health|brain|genes|speech|social|skills|disorder|disorders|treatment|treatments|therapy|program|services|support|research|behavior|medical|vaccine|vaccines|century|million|percent|years|months|adults|infants|toddlers|persons|issues|system|center|states|report|review|united|normal|common|severe|special|early|daily|often|under|above|below|between|through|without|within|during|before|around|among|since|until|being|having|making|taking|living|working|learning|helping|testing|finding|showing|looking|talking|playing|reading|writing|knowing|getting|putting|setting|keeping|calling|hearing|feeling|thinking|becoming|including|following|according|different|important|available|effective|necessary|possible|specific|clinical|physical|personal|national|original|multiple|positive|negative|evidence|language|problems|symptoms|patients|families|teachers|students|programs|findings|genetics|medicine|training|practice|progress|response|activity|interest|behavior|attention|education|condition|diagnosis|screening|standards|community|resources|providers|decisions|questions|abilities|behaviors|difficult|sensitive|typically|generally|currently|certainly|especially|frequently|eventually|originally|previously|immediately|significantly|approximately|communication|developmental|intervention|interventions|professionals|organizations|relationships|understanding|environmental|psychological|comprehensive|individualized)$/i;
    if (knownComplete.test(lastWord)) {
      return full;
    }
    // Trim the cut-off word cleanly so the preview ends on the previous complete word + "…"
    const trimmedPre = pre.replace(/\s+$/, "");
    return `${trimmedPre}${ellip}${close}`;
  });

  return h;
}

let updatedCount = 0;
const updatedFiles = [];

for (const f of files) {
  const fullPath = path.join(dir, f);
  const data = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  const origTitle = data.title || "";
  const origExcerpt = data.excerpt || "";
  const origBody = data.bodyHtml || "";

  const newTitle = fixTextNode(origTitle);
  const newExcerpt = fixTextNode(origExcerpt);
  const newBody = fixHtml(origBody);

  if (newTitle !== origTitle || newExcerpt !== origExcerpt || newBody !== origBody) {
    data.title = newTitle;
    data.excerpt = newExcerpt;
    data.bodyHtml = newBody;
    fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + "\n", "utf8");
    updatedCount++;
    updatedFiles.push(f);
  }
}

console.log(`Fixed spelling & mid-word truncations across ${updatedCount} pages.`);
console.log(updatedFiles.join(", "));
