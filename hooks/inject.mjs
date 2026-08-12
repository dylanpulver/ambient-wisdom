#!/usr/bin/env node
// UserPromptSubmit hook: surface the most pertinent power-OBJECT(s) for a substantive prompt.
// Reads the hook JSON on stdin ({ prompt }); prints a type-tagged advisory block to stdout (added as context).
// Retrieves across all object types via a lexical idf-weighted score; conservative — silent unless a prompt is
// content-rich AND an object scores strongly on >=2 distinctive terms. The number shown is dynamic (1..MAX_SHOWN).
import { readFileSync, appendFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// Global off-switch: set AMBIENT_WISDOM_OFF=1 to silence the ambient injection without unwiring
// the hook — e.g. `AMBIENT_WISDOM_OFF=1 claude …`.
if (process.env.AMBIENT_WISDOM_OFF) process.exit(0);

// --- when to fire at all (the gate) ---
const MIN_PROMPT_CHARS = 80;   // skip short/trivial prompts
const MIN_QUERY_TERMS = 3;     // need a content-rich prompt to match against
const MIN_SCORE = 10;          // an object must score at least this to qualify...
const MIN_DISTINCT = 2;        // ...on at least this many DISTINCTIVE terms (idf >= IDF_GATE) — the anti-smear core
const IDF_GATE = 2.3;          // a matched term is "distinctive" only above this idf (generic words like fire/time don't count)

// --- how many to show (dynamic count) ---
const MAX_SHOWN = 5;                       // cap
const REL_FRAC = 0.7;                      // beyond #1, an object must score >= REL_FRAC of the top score...
const STRONG_FLOOR = MIN_SCORE * 1.5;      // ...AND clear this absolute bar, so a flat-weak prompt can't fill the slots

// --- ranking boosts (concepts only) ---
const POWER_BOOST = 0.06;      // per power point (1..5)
const PROVEN_BOOST = 1.12;     // battle-tested concepts rank slightly higher

// --- phrase awareness ---
// A shared 3-word contiguous run is distinctive even when its component words aren't — this is what lets a
// common-word aka phrase ("keep getting away with it") clear the idf gate that scattered tokens can't.
const PHRASE_W = 7;            // score per shared trigram (strong signal: 3 specific words in order)
const PHRASE_CAP = 2;          // cap counted trigrams, so a phrase match can't dominate (max +14, +2 distinct)

const here = dirname(fileURLToPath(import.meta.url));
import { corpusDir } from "../engine/corpus.mjs";
const root = corpusDir();
const load = (f) => { try { return readFileSync(join(root, f), "utf8").trim().split("\n").map((l) => JSON.parse(l)); } catch { return []; } };

// --- read + pre-gate the prompt ---
let raw = "";
try { raw = readFileSync(0, "utf8"); } catch { process.exit(0); }
let prompt = "";
try { prompt = (JSON.parse(raw).prompt || "").toString(); } catch { prompt = raw; }
if (!prompt || prompt.trim().length < MIN_PROMPT_CHARS || /^\s*\//.test(prompt)) process.exit(0);

const concepts = load("index.jsonl");
if (!concepts.length) process.exit(0);

// graph navigation: resolve a concept's counter-force (opposes) + cross-domain twin (isomorphs) to terms, capped.
// These are the distinctive edges worth surfacing at the point of use; pairs_with is 100%-coverage (too generic).
const NBR_CAP = 2;
const termOf = new Map(concepts.map((r) => [r.id, r.term]));
const nbr = (ids) => (Array.isArray(ids) ? ids : []).slice(0, NBR_CAP).map((id) => termOf.get(id) || id);

// --- tokenize: lowercase, split hyphenated compounds, light plural-stem (alerts==alert, non-actionable==actionable) ---
const STOP = new Set("the a an of to in for on and or is are be was were this that it with as at by from your you we our i how do does what when where which should could would can will not no need want help make get please".split(" "));
const stem = (t) => t.endsWith("ies") && t.length > 4 ? t.slice(0, -3) + "y"
  : t.endsWith("ses") && t.length > 4 ? t.slice(0, -2)
  : t.endsWith("s") && !t.endsWith("ss") && !t.endsWith("us") && t.length > 3 ? t.slice(0, -1) : t;
const tok = (s) => {
  const out = [];
  for (const w of (s || "").toLowerCase().match(/[a-z][a-z'-]+/g) || []) {
    out.push(stem(w));
    if (w.includes("-")) for (const p of w.split("-")) if (p.length > 2) out.push(stem(p));
  }
  return out;
};
const q = [...new Set(tok(prompt).filter((t) => !STOP.has(t) && t.length > 2))];
if (q.length < MIN_QUERY_TERMS) process.exit(0);

// contiguous 3-word runs of the prompt (raw words, stopwords KEPT — exact phrasing is the signal)
const trigrams = (s) => {
  const w = (s || "").toLowerCase().match(/[a-z']+/g) || [];
  const set = new Set();
  for (let i = 0; i + 2 < w.length; i++) set.add(w[i] + " " + w[i + 1] + " " + w[i + 2]);
  return set;
};
const promptTris = trigrams(prompt);
// strong, distinctive boost when a phrase field shares a 3-word run with the prompt
const phraseBoost = (phrases) => {
  if (!promptTris.size) return { s: 0, distinct: 0 };
  let shared = 0;
  for (const p of phrases || []) { for (const tg of trigrams(p)) if (promptTris.has(tg) && ++shared >= PHRASE_CAP) break; if (shared >= PHRASE_CAP) break; }
  return { s: PHRASE_W * shared, distinct: shared };
};

// --- idf over the concept corpus (a term rare there is rare generally); used as the rarity weight for ALL types ---
const txt = (r, f) => { const v = r[f]; return Array.isArray(v) ? v.join(" ") : (v || ""); };
const CONCEPT_FIELDS = ["triggers", "domains", "term", "aka", "summary", "id", "invoke"];
const N = concepts.length, df = {};
for (const t of q) df[t] = concepts.filter((r) => CONCEPT_FIELDS.some((f) => tok(txt(r, f)).includes(t))).length;
const idf = (t) => Math.log(1 + (N - (df[t] || 0) + 0.5) / ((df[t] || 0) + 0.5));

// Score an object over its weighted fields. `s` ranks (every match counts); `distinct` gates (only distinctive matches).
const score = (fields) => {
  let s = 0, distinct = 0;
  for (const t of q) {
    let best = 0;
    for (const [text, w] of fields) if (tok(text).includes(t)) best = Math.max(best, w);
    if (best > 0) { s += idf(t) * best; if (idf(t) >= IDF_GATE) distinct++; }
  }
  return { s, distinct };
};

// Each non-concept type: where it lives + how to score/render it. Concepts are scored separately (idf fields + boosts).
const TYPES = [
  { type: "framing", file: "framings.jsonl", fields: (r) => [[r.use_when, 3], [r.reveals, 2], [r.name, 2], [r.directive, 1]], phrases: (r) => [r.use_when], label: (r) => r.name, line: (r) => r.directive },
  { type: "question", file: "questions.jsonl", fields: (r) => [[r.use_when, 3], [r.cracks, 2], [r.question, 1.5]], phrases: (r) => [r.question, r.use_when], label: (r) => r.question, line: (r) => "asks open: " + r.cracks },
  { type: "protocol", file: "protocols.jsonl", fields: (r) => [[r.use_when, 3], [r.does, 2], [r.name, 2], [r.why, 1.5]], phrases: (r) => [r.use_when, r.does], label: (r) => r.name, line: (r) => r.does },
  { type: "diagnostic", file: "diagnostics.jsonl", fields: (r) => [[r.observe, 3], [r.use_when, 2.5], [r.suspect, 1.5]], phrases: (r) => [r.observe, r.use_when], label: (r) => r.observe, line: (r) => "→ suspect: " + r.suspect },
  { type: "exemplar", file: "exemplars.jsonl", fields: (r) => [[r.use_when, 3], [r.lesson, 2], [r.name, 1.5], [r.story, 1]], phrases: (r) => [r.use_when, r.lesson], label: (r) => r.name, line: (r) => r.lesson },
];

// retired concepts don't surface (termOf above keeps the full map, so they still resolve as neighbors).
const cand = concepts.filter((r) => r.status !== "retired").map((r) => {
  const { s, distinct } = score([[txt(r, "triggers"), 3], [txt(r, "domains"), 2.5], [r.term || "", 2.5], [txt(r, "aka"), 2.2], [r.summary || "", 2], [r.id.replace(/-/g, " "), 1.5], [r.invoke || "", 1]]);
  const pb = phraseBoost(Array.isArray(r.aka) ? r.aka : []);   // aka is the deliberate plain-vocab phrasing
  const boosted = (s + pb.s) * (1 + (r.power || 0) * POWER_BOOST) * (r.status === "proven" ? PROVEN_BOOST : 1);
  return { type: "concept", id: r.id, label: r.term, line: r.invoke || r.summary, s: boosted, distinct: distinct + pb.distinct, opposes: nbr(r.opposes), isomorphs: nbr(r.isomorphs) };
});
for (const T of TYPES) for (const r of load(T.file)) {
  const base = score(T.fields(r)), pb = phraseBoost(T.phrases(r));
  cand.push({ type: T.type, id: r.id, label: T.label(r), line: T.line(r), s: base.s + pb.s, distinct: base.distinct + pb.distinct });
}

// --- qualify, then pick a dynamic number: #1 plus every comparably-strong match (relative AND absolute) ---
const qualified = cand.filter((x) => x.s >= MIN_SCORE && x.distinct >= MIN_DISTINCT).sort((a, b) => b.s - a.s);
if (!qualified.length) process.exit(0);
const cutoff = Math.max(STRONG_FLOOR, REL_FRAC * qualified[0].s);
let hits = qualified.filter((x, i) => i < MAX_SHOWN && (i === 0 || x.s >= cutoff));

// Concepts dominate by count; ensure the best non-concept type is represented rather than crowded out.
const bestNonConcept = qualified.find((x) => x.type !== "concept");
if (bestNonConcept && !hits.includes(bestNonConcept)) {
  if (hits.length < MAX_SHOWN) hits.push(bestNonConcept);
  else hits[hits.length - 1] = bestNonConcept;
}

// --- emit + log ---
// render a hit; for concepts, hang the graph neighborhood beneath it (counter-force + cross-domain twin) so the
// surfaced lens comes with its dialectic and its analogy — the graph's navigation value, delivered at point of use.
const render = (h) => {
  let s = `- [${h.type}] ${h.label}: ${h.line}`;
  if (h.type === "concept") {
    const bits = [];
    if (h.opposes && h.opposes.length) bits.push(`↔ counter-force: ${h.opposes.join(", ")}`);
    if (h.isomorphs && h.isomorphs.length) bits.push(`≈ same shape elsewhere: ${h.isomorphs.join(", ")}`);
    if (bits.length) s += `\n    ${bits.join("  ·  ")}`;
  }
  return s;
};
process.stdout.write(
  "💡 ambient-wisdom — pertinent thinking tools (advisory; use only if they sharpen the approach):\n" +
  hits.map(render).join("\n") + "\n"
);
try {
  const date = new Date().toISOString().slice(0, 10);
  const ctx = "hook:" + prompt.replace(/\s+/g, " ").trim().slice(0, 80);
  appendFileSync(join(root, "usage-log.jsonl"),
    hits.map((h) => JSON.stringify({ ts: date, term_id: h.id, type: h.type, context: ctx, verdict: "fire", note: "" })).join("\n") + "\n");
} catch { /* logging is best-effort */ }
