#!/usr/bin/env node
// Staleness report — the PRUNE half of the flywheel (learning-loop is the promote half).
// Surfaces COLD concepts (never surfaced, or surfaced-but-never-confirmed) and buckets them by the LIKELY REASON,
// because a cold concept is cold for one of three reasons and they need opposite responses:
//   (1) genuinely dead weight        -> PRUNE/merge (review)
//   (2) reachable content, bad recall-> ENRICH aka/triggers (retrieval gap, NOT a content problem)
//   (3) rare but essential           -> KEEP (do nothing; absence of use != absence of value)
// It NEVER prunes — it produces a review worklist. The user is the oracle. Aggregate only; no raw prompts.
// Usage: node scripts/staleness.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { corpusDir } from "./corpus.mjs";
const root = corpusDir();
const CAP = 40; // max rows listed per section (the rest are summarized by count)

// corpus (id, status, power, and the retrieval-richness signals)
const rows = readFileSync(join(root, "index.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const N = rows.length;

// aggregate the usage log (same shape as learning-loop)
const agg = {}; // id -> { fires:Set(context), hit, miss }
let total = 0;
const logPath = join(root, "usage-log.jsonl");
if (existsSync(logPath)) {
  for (const line of readFileSync(logPath, "utf8").trim().split("\n").filter(Boolean)) {
    let rec; try { rec = JSON.parse(line); } catch { continue; }
    const id = rec.term_id; if (!id) continue;
    total++;
    const a = agg[id] = agg[id] || { fires: new Set(), hit: 0, miss: 0 };
    if (rec.verdict === "fire") a.fires.add(rec.context || String(total));
    else if (rec.verdict === "hit") a.hit++;
    else if (rec.verdict === "miss") a.miss++;
  }
}
const seen = Object.keys(agg).length;

// classify every concept
const enrich = [], prune = [], watch = [], surfacedNeverHit = [];
for (const r of rows) {
  const a = agg[r.id];
  const fires = a ? a.fires.size : 0;
  const hit = a ? a.hit : 0;
  if (hit > 0) continue;                          // warm/healthy — handled by learning-loop
  const power = r.power ?? 3;
  const richness = (r.aka?.length || 0);          // synonym surface — the variable part of lexical reach
  if (fires > 0) { surfacedNeverHit.push({ id: r.id, fires, power }); continue; }
  // never surfaced — bucket by likely reason
  if (power >= 4) enrich.push({ id: r.id, power, richness });        // valuable + cold => likely a recall gap, not dead
  else if (power <= 2) prune.push({ id: r.id, power, richness });     // low value + cold => genuine prune candidate
  else watch.push({ id: r.id, power, richness });                     // mid => give it time
}
// most worth rescuing first; lowest-value prune-candidates first
enrich.sort((x, y) => (y.power - x.power) || (x.richness - y.richness));
prune.sort((x, y) => (x.power - y.power) || (x.richness - y.richness));
surfacedNeverHit.sort((x, y) => y.fires - x.fires);

const pct = (n) => (100 * n / N).toFixed(0) + "%";
const list = (arr, fmt) => arr.length ? arr.slice(0, CAP).map(fmt).join("\n") + (arr.length > CAP ? `\n_…and ${arr.length - CAP} more_` : "") : "_none_";
const immature = seen / N < 0.25;

const md = [
  "# Staleness report (the prune half of the flywheel)",
  "",
  `Corpus ${N} concepts · usage-log ${total} rows across ${seen} (${pct(seen)} ever surfaced).`,
  immature
    ? `> ⚠️ **Signal is immature** — only ${pct(seen)} of concepts have any usage yet. Auto-capture is on but the log needs to fill from real use before \"never surfaced\" means \"unused\" rather than \"not used YET\". Treat the lists below as provisional; re-run after weeks of use.`
    : `> Signal has matured enough (${pct(seen)} surfaced) that persistent cold concepts are meaningful.`,
  "",
  "**A cold concept is cold for one of three reasons — and they need opposite responses:**",
  "1. **Dead weight** → prune or merge.  2. **Unreachable** (good concept, retrieval can't find it) → enrich aka/triggers, do NOT cut.  3. **Rare but essential** → keep; absence of use ≠ absence of value.",
  "This report guesses the reason from **power × usage**: cold+high-power is probably (2), cold+low-power is probably (1). You are the oracle — it never prunes anything.",
  "",
  `## 🔵 ENRICH — cold but high-power (likely a RECALL gap, not dead) (${enrich.length})`,
  "_Valuable concepts that never surfaced. Most likely the lexical retriever can't reach them — add \`aka\` synonyms / plain-vocab \`triggers\` so real phrasings hit them. Cutting these would lose good content to a fixable retrieval problem._",
  list(enrich, (x) => `- \`${x.id}\` — power ${x.power}, aka ${x.richness}`),
  "",
  `## 🟠 PRUNE CANDIDATES — cold AND low-power (review for removal/merge) (${prune.length})`,
  "_Low intrinsic power + never surfaced. The genuine dead-weight candidates. Review each: prune, merge into a stronger neighbor, or (if it's secretly load-bearing) bump its power and keep._",
  list(prune, (x) => `- \`${x.id}\` — power ${x.power}, aka ${x.richness}`),
  "",
  `## ⚪ SURFACED BUT NEVER CONFIRMED (${surfacedNeverHit.length})`,
  "_Showed up in retrieval but never earned a `hit`. Neutral — either genuinely useful and just not flagged, or noise. Needs a real verdict or more time; not a prune signal on its own._",
  list(surfacedNeverHit, (x) => `- \`${x.id}\` — ${x.fires} distinct fires, power ${x.power}`),
  "",
  `## ⏳ WATCH — cold, mid-power (give it time) (${watch.length})`,
  `_${watch.length} mid-power concepts never surfaced yet. Re-check after more usage before judging._`,
  "",
].join("\n");

writeFileSync(join(root, "eval", "staleness-report.md"), md);
console.log(`staleness: ${seen}/${N} surfaced (${pct(seen)})${immature ? " — IMMATURE, provisional" : ""}`);
console.log(`enrich (cold+high-power): ${enrich.length} · prune-candidates (cold+low-power): ${prune.length} · surfaced-never-hit: ${surfacedNeverHit.length} · watch: ${watch.length}`);
console.log(`report -> eval/staleness-report.md`);
