#!/usr/bin/env node
// Learning loop — turn usage signal into corpus lifecycle moves.
// Reads usage-log.jsonl (verdict: fire|hit|meh|miss), aggregates per concept, and:
//   - PROMOTES candidate -> proven when earned (a human hit, or surfaced on many distinct prompts with no miss)
//   - FLAGS for review (never auto-demotes — the user is the oracle)
// Writes eval/usage-report.md (aggregate counts only — NO raw prompts/contexts).
// Usage: node scripts/learning-loop.mjs [--apply]    (--apply writes status changes to frontmatter)
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { corpusDir } from "./corpus.mjs";
const root = corpusDir();
const APPLY = process.argv.includes("--apply");
const PROMOTE_FIRES = 8;   // distinct prompts a concept surfaced on (no miss) to earn promotion without an explicit hit
const AUTO_HITS = 3;       // auto-judge hits (judge:"auto", shadow tier) worth one human hit — weaker by design

// current status from index
const rows = readFileSync(join(root, "index.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const status = {}; for (const r of rows) status[r.id] = r.status || "candidate";
const N = rows.length;

// aggregate the log
const logPath = join(root, "usage-log.jsonl");
const agg = {}; // id -> { fires:Set(context), hit, meh, miss }
let total = 0;
if (existsSync(logPath)) {
  for (const line of readFileSync(logPath, "utf8").trim().split("\n").filter(Boolean)) {
    let rec; try { rec = JSON.parse(line); } catch { continue; }
    const id = rec.term_id; if (!id) continue;
    total++;
    const a = agg[id] = agg[id] || { fires: new Set(), hit: 0, meh: 0, miss: 0, autoHit: 0, autoMiss: 0 };
    const auto = rec.judge === "auto"; // shadow tier: auto verdicts never demote, and promote at 1/AUTO_HITS weight
    if (rec.verdict === "fire") a.fires.add(rec.context || String(Math.random()));
    else if (rec.verdict === "hit") auto ? a.autoHit++ : a.hit++;
    else if (rec.verdict === "meh") a.meh++;
    else if (rec.verdict === "miss") auto ? a.autoMiss++ : a.miss++;
  }
}

const promote = [], review = [], touched = [];
for (const [id, a] of Object.entries(agg)) {
  const f = a.fires.size, st = status[id] || "candidate";
  const earned = a.hit >= 1
    || (a.autoHit >= AUTO_HITS && a.miss === 0 && a.autoMiss === 0)
    || (f >= PROMOTE_FIRES && a.miss === 0 && a.autoMiss === 0);
  if (st === "candidate" && earned) promote.push({ id, f, hit: a.hit, autoHit: a.autoHit, miss: a.miss });
  if ((a.miss >= 2 && a.miss > a.hit) || (st === "proven" && a.miss >= 2))
    review.push({ id, f, hit: a.hit, meh: a.meh, miss: a.miss, st });
}
promote.sort((x, y) => (y.hit - x.hit) || (y.f - x.f));

// apply promotions to frontmatter
if (APPLY) {
  for (const p of promote) {
    const fp = join(root, "concepts", p.id + ".md");
    if (!existsSync(fp)) continue;
    let t = readFileSync(fp, "utf8");
    if (/^status: candidate$/m.test(t)) { t = t.replace(/^status: candidate$/m, "status: proven"); writeFileSync(fp, t); touched.push(p.id); }
  }
}

// signal coverage
const seen = Object.keys(agg).length;
const provenCount = rows.filter((r) => r.status === "proven").length + (APPLY ? touched.length : 0);

const md = [
  "# Usage report (learning loop)",
  "",
  `Generated from \`usage-log.jsonl\` — ${total} signal rows across ${seen} concepts. Corpus ${N}, proven ${provenCount}.`,
  "_Aggregate only — no raw prompts. Run \`node scripts/learning-loop.mjs --apply\` to promote earned candidates._",
  "",
  `## Promote candidate → proven (${promote.length})`,
  promote.length ? promote.map((p) => `- \`${p.id}\` — ${p.hit} hit, ${p.autoHit || 0} auto-hit, ${p.f} distinct fires, ${p.miss} miss`).join("\n") : "_none yet — needs a human hit, " + AUTO_HITS + "+ clean auto-hits, or " + PROMOTE_FIRES + "+ clean distinct fires_",
  "",
  `## Flag for review — possible misfit (${review.length})`,
  review.length ? review.map((r) => `- \`${r.id}\` [${r.st}] — ${r.hit} hit, ${r.meh} meh, ${r.miss} miss, ${r.f} fires`).join("\n") : "_none_",
  "",
  `## Coverage`,
  `- ${seen}/${N} concepts have any usage signal (${(100 * seen / N).toFixed(0)}%).`,
  `- ${N - seen} concepts never surfaced/used yet — re-check after more usage before considering any as dead weight.`,
  "",
].join("\n");
writeFileSync(join(root, "eval", "usage-report.md"), md);

console.log(`signal rows: ${total} across ${seen} concepts`);
console.log(`promote: ${promote.length}${APPLY ? " (applied " + touched.length + ")" : " (dry-run; --apply to write)"}`);
console.log(`review : ${review.length}`);
console.log(`report -> eval/usage-report.md`);
