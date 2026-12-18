import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

// 1. Check duplicate words & awkward grammatical doubles (e.g. "a the", "the the", "is is")
const dupHits = [];
// 2. Check glued/merged camelCase words (e.g. "autismSpectrum" or "withAutism" in prose)
const camelHits = [];
// 3. Collect all lowercase alphabetic words and their frequencies + locations
const wordFreq = new Map();
const wordLocs = new Map();

for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const texts = [
    ["title", data.title || ""],
    [
      "body",
      (data.bodyHtml || "")
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<a[^>]*href="[^"]*"[^>]*>(https?:\/\/[^<]+|www\.[^<]+)<\/a>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/https?:\/\/\S+|www\.\S+|\S+@\S+/g, " ")
        .replace(/\s+/g, " "),
    ],
  ];

  for (const [kind, text] of texts) {
    // Duplicate consecutive words or "a the" / "the a" / "an the"
    const dupRe = /\b([a-zA-Z]+)\s+\1\b|\b(a|an)\s+(the|a|an)\b|\bthe\s+(a|an)\b/gi;
    let m;
    while ((m = dupRe.exec(text)) !== null) {
      const ctx = text.slice(Math.max(0, m.index - 20), m.index + m[0].length + 25);
      dupHits.push(`${f} [${kind}]: ${JSON.stringify(ctx)}`);
    }

    // Suspicious glued lowercase+Uppercase words in prose (excluding known brand names like iPad, iPhone, McGraw, eMedicine, etc.)
    const camelRe = /\b[a-z]{3,}[A-Z][a-z]{2,}\b/g;
    while ((m = camelRe.exec(text)) !== null) {
      const w = m[0];
      if (!/^(iPad|iPhone|eMedicine|eMail|YouTube|JavaScript|MedLine|PubMed|BioMed|NeuroDev|AutismSpeaks|AutismTruths|Floortime|PowerPoint|WordPress|QuickTime|HealthCare|MedScape|WebMD|MySpace|FaceBook)$/i.test(w)) {
        camelHits.push(`${f}: ${w}`);
      }
    }

    // Collect words
    const words = text.match(/[A-Za-z][a-z]{2,}/g) || [];
    for (const rawW of words) {
      const w = rawW.toLowerCase();
      wordFreq.set(w, (wordFreq.get(w) || 0) + 1);
      if (!wordLocs.has(w)) wordLocs.set(w, f);
    }
  }
}

console.log(`=== DUPLICATE / AWKWARD WORD PAIRS (${dupHits.length}) ===`);
dupHits.forEach((h) => console.log("  " + h));

console.log(`\n=== GLUED CAMELCASE WORDS (${camelHits.length}) ===`);
camelHits.slice(0, 40).forEach((h) => console.log("  " + h));

console.log(`\nTotal unique words (len>=3): ${wordFreq.size}`);
// Write unique words to scratch file for Windows .NET SpellCheck / dictionary check
fs.writeFileSync(
  path.join(process.cwd(), "scripts", "_all_words.txt"),
  [...wordFreq.keys()].sort().join("\n"),
  "utf8"
);
