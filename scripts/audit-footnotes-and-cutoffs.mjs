import fs from "fs";
import path from "path";

const dir = path.join(process.cwd(), "content", "pages");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));

const gluedDigits = [];
const cutoffs = [];

// Known valid alphanumeric scientific/medical/legal tokens (NOT glued footnotes)
const VALID_ALNUM = /^(B6|B12|B2|B1|C1|C2|D3|D2|H1N1|A1|A2|K12|3D|2D|CD4|CD8|IL1|IL6|P53|CNTNAP2|SHANK3|SHANK2|NLGN3|NLGN4|NRXN1|MECP2|FMR1|TSC1|TSC2|PTEN|UBE3A|FOXP2|GABRB3|SLC6A4|MET|ENG2|HOXA1|RELN|AVPR1A|OXTR|OXTR1|ITGB3|WNT2|BDNF|SERT|DRD4|COMT|MTHFR|APOE4|HLA|IgG|IgA|IgM|IgE|CDH9|CDH10|SEMA5A|TAS2R1|CHD8|DYRK1A|SYNGAP1|SCN2A|GRIN2B|ADNP|ANK2|ARID1B|CUL3|DSCAM|GIGYF1|KMT2A|MYT1L|POGZ|SETD5|TBR1|TRIP12|WAC|16p11|15q11|15q13|22q11|22q13|7q31|2q|1q21|17q12|17p11|p11|q11|q13|q21|q31|q32|q33|q34|q35|q36|q12|q22|q23|q24|q25|q26|p13|p12|p15|p21|p22|p23|MP3|MP4|HTML5|CSS3|Web2|iOS5|iOS6|iPad2|PS3|DS00551|ID\d+|R01|K23|U01|P50|M01|F31|F32|T32|P01|P30|U54|MH\d+|HD\d+|NS\d+|DC\d+|EY\d+|GM\d+|CA\d+|ES\d+|RR\d+|AA\d+|DA\d+|AG\d+|DK\d+|HL\d+|AI\d+|AR\d+|DE\d+|TW\d+|LM\d+|NR\d+|AT\d+|MD\d+|OD\d+|DSM4|DSM5|ICD9|ICD10|CPT4|S1|S2|S3|S4|T1|T2|T3|F1|F2|F3|V1|V2|N1|N2|P1|P2|P3|M1|M2|G1|G2|A0|B0|Level1|Level2|Level3|Part1|Part2|Part3|Phase1|Phase2|Phase3|Phase4|Type1|Type2|Stage1|Stage2|Stage3|Tier1|Tier2|Tier3|Grade1|Grade2|Grade3|Section504|504|501c3|c3|200\d|19\d\d|201\d|202\d)$/i;

for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  const html = data.bodyHtml || "";

  // 1. Check for glued footnote digits on words or after punctuation in visible text
  // Strip tags (keeping <sup> markers distinct) and URLs
  const textOnly = html
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, " ")
    .replace(/<a[^>]*href="[^"]*"[^>]*>(https?:\/\/[^<]+|www\.[^<]+)<\/a>/gi, " ")
    .replace(/<[^>]+>/g, "\n")
    .replace(/&nbsp;/g, " ")
    .replace(/https?:\/\/\S+|www\.\S+|\S+@\S+/g, " ");

  // Look for word glued to 1-2 digits (e.g., "percent22", "autism1", "system4") or punctuation glued to 1-2 digits (e.g., "disorders.12", "syndrome,3")
  const reGlued = /\b([A-Za-z]{3,})(\d{1,2})\b|([.,;?!)"”])(\d{1,2})(?=[\s,;:.!?]|$)/g;
  let m;
  while ((m = reGlued.exec(textOnly)) !== null) {
    const full = m[0];
    if (m[1] && VALID_ALNUM.test(full)) continue;
    // Skip things like "e.g. 2" or decimals like ".5"
    if (m[3] === "." && /^\.\d/.test(full) && /\d\.\d/.test(textOnly.slice(Math.max(0, m.index - 2), m.index + 3))) continue;
    const ctx = textOnly.slice(Math.max(0, m.index - 25), m.index + full.length + 25).replace(/\s+/g, " ");
    gluedDigits.push({ file: f, match: full, ctx });
  }

  // 2. Check every <p class="normalText"> or <p> for cut-off / truncated endings
  const pRe = /<p(?:\s+class="([^"]*)")?[^>]*>([\s\S]*?)<\/p>/gi;
  while ((m = pRe.exec(html)) !== null) {
    const cls = m[1] || "";
    if (cls === "at-expand-p") continue; // intentional preview snippets
    const inner = m[2]
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (inner.length < 60) continue; // skip short labels/headings/bylines
    // If a long prose paragraph does NOT end with . ! ? : ) ] " ” ’ … or digit, flag it!
    if (!/[.!?:)\]”"'’…0-9↗→]$/.test(inner)) {
      cutoffs.push({ file: f, tail: inner.slice(-80) });
    }
  }
}

console.log(`=== GLUED FOOTNOTE DIGITS (${gluedDigits.length} hits) ===`);
gluedDigits.forEach((g) => console.log(`  ${g.file} | ${g.match} | ${JSON.stringify(g.ctx)}`));

console.log(`\n=== TRUNCATED / UNTERMINATED PARAGRAPHS (${cutoffs.length} hits) ===`);
cutoffs.forEach((c) => console.log(`  ${c.file} | ${JSON.stringify(c.tail)}`));
