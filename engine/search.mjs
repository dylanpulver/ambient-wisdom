#!/usr/bin/env node
// power-word retrieval — BM25F over index.jsonl. Zero-dep.
// Usage: node search.mjs "<task or situation>" [k]
// Prints JSON: top-k pertinent power concepts with their paste-ready invoke lines.
import { readFileSync, appendFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
import { corpusDir } from "./corpus.mjs";
const root = corpusDir();
const idxPath = join(root, "index.jsonl");
const rows = readFileSync(idxPath, "utf8").trim().split("\n").map((l) => JSON.parse(l));

const query = process.argv[2] || "";
const K = Number(process.argv[3] || 7);
if (!query.trim()) { console.error('usage: node search.mjs "<task>" [k]'); process.exit(1); }

const STOP = new Set("the a an of to in for on and or is are be was were this that it with as at by from your you we our i how do does what when where which should could would can will not no".split(" "));
// light stemmer (plurals) + hyphen-split so alerts==alert, non-actionable==actionable. Recall over precision.
const stem = (t) => t.endsWith("ies") && t.length > 4 ? t.slice(0, -3) + "y"
  : t.endsWith("ses") && t.length > 4 ? t.slice(0, -2)
  : t.endsWith("s") && !t.endsWith("ss") && !t.endsWith("us") && t.length > 3 ? t.slice(0, -1) : t;
const tok = (s) => {
  const raw = (s || "").toLowerCase().match(/[a-z][a-z'-]+/g) || [];
  const out = [];
  for (const w of raw) { out.push(stem(w)); if (w.includes("-")) for (const p of w.split("-")) if (p.length > 2) out.push(stem(p)); }
  return out;
};
const qtokens = [...new Set(tok(query).filter((t) => !STOP.has(t) && t.length > 2))];

// phrase awareness (parity with the hook): a shared 3-word contiguous run is distinctive even when its
// component words aren't — lets common-word aka phrasings ("never settles down", "keep getting away with") score.
const trigrams = (s) => {
  const w = (s || "").toLowerCase().match(/[a-z']+/g) || [];
  const set = new Set();
  for (let i = 0; i + 2 < w.length; i++) set.add(w[i] + " " + w[i + 1] + " " + w[i + 2]);
  return set;
};
const promptTris = trigrams(query);
const PHRASE_W = 8, PHRASE_CAP = 2;   // per shared trigram, capped (max +16 — comparable to a strong token match)

// Fields searched, with weights (triggers/domains/term carry the most signal).
const FIELDS = [["triggers", 3.0], ["domains", 2.5], ["term", 2.5], ["aka", 2.2], ["summary", 2.0], ["invoke", 1.0], ["id", 1.5], ["lever", 0.8], ["origin", 0.8]];
const fieldText = (r, f) => { const v = r[f]; return Array.isArray(v) ? v.join(" ") : (v || ""); };

const N = rows.length;
const df = {};
for (const t of qtokens) df[t] = rows.filter((r) => FIELDS.some(([f]) => tok(fieldText(r, f)).includes(t))).length;
const idf = (t) => Math.log(1 + (N - (df[t] || 0) + 0.5) / ((df[t] || 0) + 0.5));

const avg = {};
for (const [f] of FIELDS) avg[f] = (rows.reduce((s, r) => s + tok(fieldText(r, f)).length, 0) / N) || 1;

const k1 = 1.5, b = 0.6;
function score(r) {
  let s = 0;
  for (const t of qtokens) {
    let tf = 0;
    for (const [f, w] of FIELDS) {
      const ft = tok(fieldText(r, f));
      const c = ft.filter((x) => x === t).length;
      if (!c) continue;
      const norm = 1 - b + b * (ft.length / (avg[f] || 1));
      tf += (w * c) / (norm || 1);
    }
    if (tf > 0) s += idf(t) * (tf * (k1 + 1)) / (tf + k1);
  }
  if (promptTris.size && Array.isArray(r.aka)) {   // phrase bonus: shared 3-word runs with aka
    let shared = 0;
    for (const p of r.aka) { for (const tg of trigrams(p)) if (promptTris.has(tg) && ++shared >= PHRASE_CAP) break; if (shared >= PHRASE_CAP) break; }
    s += PHRASE_W * shared;
  }
  s *= 1 + (r.power || 0) * 0.06;        // prefer higher-power concepts
  if (r.status === "proven") s *= 1.12;  // and battle-tested ones
  return s;
}

// retired concepts don't surface as results (but stay resolvable as opposes/isomorph targets via termOf below).
const ranked = rows.filter((r) => r.status !== "retired").map((r) => ({ r, s: score(r) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, K);
const termOf = (id) => rows.find((x) => x.id === id)?.term ?? id;
const out = ranked.map(({ r, s }) => ({
  id: r.id, term: r.term, lever: r.lever, frontiers: r.frontiers, power: r.power, status: r.status,
  origin: r.origin, domains: r.domains, summary: r.summary, invoke: r.invoke,
  pairs_with: r.pairs_with,
  // grammar layer: the counter-lenses that pull against this concept (the trade-off to weigh).
  opposes: (r.opposes ?? []).map((id) => ({ id, term: termOf(id) })),
  // deep-structure layer: the same reasoning-shape in other domains (analogical transfer — borrow the solved case).
  isomorphs: (r.isomorphs ?? []).map((id) => ({ id, term: termOf(id) })),
  score: Number(s.toFixed(2)),
}));
console.log(JSON.stringify({ query, matched: out.length, of: N, results: out }, null, 2));

// auto-capture: every retrieval logs a weak `fire` row per surfaced concept (no asking, ever).
// Strong `hit`/`miss` rows are appended only when the user volunteers a verdict. Best-effort.
try {
  const date = new Date().toISOString().slice(0, 10);
  const ctx = "search:" + query.replace(/\s+/g, " ").trim().slice(0, 80);
  if (out.length) appendFileSync(join(root, "usage-log.jsonl"),
    out.map((r) => JSON.stringify({ ts: date, term_id: r.id, type: "concept", context: ctx, verdict: "fire", note: "" })).join("\n") + "\n");
} catch { /* logging is best-effort */ }
