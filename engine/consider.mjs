#!/usr/bin/env node
// "Consider everything" — unified retrieval across ALL power-object types for a situation.
// concepts (lens) + framings (rendering) + plays (situational combo) + frontiers (problem-shape).
// Returns the pertinent object of each type, type-tagged. Zero-dep.
// Usage: node consider.mjs "<situation>" [k]
import { readFileSync, readdirSync, appendFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
import { corpusDir } from "./corpus.mjs";
const root = corpusDir();
const query = process.argv[2] || "";
const K = Number(process.argv[3] || 3);
if (!query.trim()) { console.error('usage: node consider.mjs "<situation>" [k]'); process.exit(1); }

const STOP = new Set("the a an of to in for on and or is are be was were this that it with as at by from your you we our i how do does what when where which should could would can will not no need want make get into than then so if its their them they".split(" "));
const tok = (s) => (s || "").toLowerCase().match(/[a-z][a-z'-]+/g) || [];
const q = [...new Set(tok(query).filter((t) => !STOP.has(t) && t.length > 2))];
const overlap = (text, weight) => { const set = new Set(tok(text)); let s = 0; for (const t of q) if (set.has(t)) s += weight; return s; };
const fmField = (src, key) => { const m = src.match(new RegExp("^" + key + ":\\s*(.*)$", "m")); return m ? m[1].trim() : ""; };

// phrase awareness (parity with hook + search): a shared 3-word run scores even when its words are individually common.
const trigrams = (s) => {
  const w = (s || "").toLowerCase().match(/[a-z']+/g) || [];
  const set = new Set();
  for (let i = 0; i + 2 < w.length; i++) set.add(w[i] + " " + w[i + 1] + " " + w[i + 2]);
  return set;
};
const promptTris = trigrams(query);
const phraseBoost = (...phrases) => {     // +6 per shared trigram, capped at 2 (max +12, comparable to a strong field match)
  if (!promptTris.size) return 0;
  let shared = 0;
  for (const p of phrases) { for (const tg of trigrams(p)) if (promptTris.has(tg) && ++shared >= 2) break; if (shared >= 2) break; }
  return 6 * shared;
};

// --- concepts (index.jsonl) ---
let concepts = [];
try {
  const rows = readFileSync(join(root, "index.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  const termOf = (id) => rows.find((x) => x.id === id)?.term ?? id;   // resolve opposes ids -> terms
  concepts = rows.filter((r) => r.status !== "retired").map((r) => {   // retired concepts don't surface (termOf keeps the full map for neighbor resolution)
    const s = overlap((r.triggers || []).join(" "), 3) + overlap((r.domains || []).join(" "), 2.5) + overlap(r.term, 2.5)
      + overlap((r.aka || []).join(" "), 2.2) + overlap(r.summary, 2) + overlap(r.invoke, 1) + overlap(r.id.replace(/-/g, " "), 1.5)
      + phraseBoost(...(r.aka || []));
    // carry the counter-lens (the dialectic graph) so the DEFAULT path frames the trade-off, not just the lens
    const opposes = (r.opposes || []).map((id) => ({ id, term: termOf(id) }));
    // carry the isomorphs (the deep-structure graph) — "this is the same shape as X elsewhere" = analogical transfer
    const isomorphs = (r.isomorphs || []).map((id) => ({ id, term: termOf(id) }));
    return { type: "concept", id: r.id, label: r.term, lever: r.lever, line: r.invoke || r.summary, ...(opposes.length ? { opposes } : {}), ...(isomorphs.length ? { isomorphs } : {}), score: s * (1 + (r.power || 0) * 0.05) };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
} catch { /* */ }

// --- framings (framings.jsonl) ---
let framings = [];
try {
  const rows = readFileSync(join(root, "framings.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  framings = rows.map((r) => {
    const s = overlap(r.use_when, 3) + overlap(r.reveals, 2) + overlap(r.name, 2) + overlap(r.directive, 1) + overlap(r.axis, 0.5) + phraseBoost(r.use_when, r.reveals);
    return { type: "framing", id: r.id, label: r.name, lever: r.axis, line: r.directive, score: s };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
} catch { /* */ }

// --- plays (plays/*.md frontmatter: title, when + concept list) ---
let plays = [], playMeta = [];
try {
  for (const f of readdirSync(join(root, "plays")).filter((f) => f.endsWith(".md") && f !== "README.md")) {
    const src = readFileSync(join(root, "plays", f), "utf8");
    const when = fmField(src, "when"), title = fmField(src, "title"), concepts = fmField(src, "concepts");
    const id = f.replace(/\.md$/, "");
    playMeta.push({ id, title, when, conceptIds: concepts.replace(/[\[\]]/g, "").split(",").map((x) => x.trim()).filter(Boolean) });
    const s = overlap(when, 3) + overlap(title, 2.5) + overlap(concepts.replace(/[\[\],]/g, " "), 1) + overlap(f.replace(/[-.]/g, " "), 1.5) + phraseBoost(when, title);
    if (s > 0) plays.push({ type: "play", id, label: title, lever: "situation", line: when, score: s });
  }
  plays.sort((a, b) => b.score - a.score);
} catch { /* */ }

// --- frontier playbooks (frontiers/*.md: title + "The shape" + tells) ---
let frontiers = [];
try {
  for (const f of readdirSync(join(root, "frontiers")).filter((f) => f.endsWith(".md"))) {
    const src = readFileSync(join(root, "frontiers", f), "utf8");
    const title = fmField(src, "title");
    const shape = (src.match(/## The shape\n([\s\S]*?)\n##/) || [])[1] || "";
    const tells = (src.match(/## You're in it when\n([\s\S]*?)\n##/) || [])[1] || "";
    const s = overlap(tells, 2.5) + overlap(shape, 1.5) + overlap(title, 2) + overlap(f.replace(/[-.]/g, " "), 1.5) + phraseBoost(tells, shape);
    if (s > 0) frontiers.push({ type: "frontier", id: f.replace(/\.md$/, ""), label: title, lever: "shape", line: shape.trim().split("\n")[0], score: s });
  }
  frontiers.sort((a, b) => b.score - a.score);
} catch { /* */ }

// --- questions (questions.jsonl) ---
let questions = [], questionRows = [];
try {
  const rows = questionRows = readFileSync(join(root, "questions.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  questions = rows.map((r) => {
    const s = overlap(r.use_when, 3) + overlap(r.cracks, 2) + overlap(r.question, 1.5) + overlap(r.cut, 1) + phraseBoost(r.use_when, r.question);
    return { type: "question", id: r.id, label: r.question, lever: r.cut, line: r.cracks, score: s };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
} catch { /* */ }

// --- protocols (protocols.jsonl) ---
let protocols = [], protocolRows = [];
try {
  const rows = protocolRows = readFileSync(join(root, "protocols.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  protocols = rows.map((r) => {
    const s = overlap(r.use_when, 3) + overlap(r.does, 2) + overlap(r.name, 2) + overlap(r.why, 1.5) + overlap((r.steps || []).join(" "), 0.5) + phraseBoost(r.use_when, r.does);
    return { type: "protocol", id: r.id, label: r.name, lever: "run", line: r.does, score: s };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
} catch { /* */ }

// --- diagnostics (diagnostics.jsonl) — observe→suspect tells ---
let diagnostics = [], diagnosticRows = [];
try {
  const rows = diagnosticRows = readFileSync(join(root, "diagnostics.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  diagnostics = rows.map((r) => {
    const s = overlap(r.observe, 3) + overlap(r.use_when, 2.5) + overlap(r.suspect, 1.5) + overlap(r.id.replace(/-/g, " "), 1) + phraseBoost(r.observe, r.use_when);
    return { type: "diagnostic", id: r.id, label: r.observe, lever: "tell", line: "suspect: " + r.suspect, score: s };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
} catch { /* */ }

// --- exemplars (exemplars.jsonl) — canonical cases to reason from ---
let exemplars = [], exemplarRows = [];
try {
  exemplarRows = readFileSync(join(root, "exemplars.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
  exemplars = exemplarRows.map((r) => {
    const s = overlap(r.use_when, 3) + overlap(r.lesson, 2) + overlap(r.name, 1.5) + overlap(r.story, 1) + overlap(r.domain, 0.5) + phraseBoost(r.use_when, r.lesson);
    return { type: "exemplar", id: r.id, label: r.name, lever: "analogy", line: r.lesson, score: s };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
} catch { /* */ }

// Hand over generously — this output goes to the LLM (the smart filter), not a human. More candidates = the
// LLM's judgment, not the dumb scorer's cutoff, makes the final call. Concepts get the widest net; the lexical
// score is just a suggestion. (K is the concept count; other types scale modestly off it.)
const clean = (arr, n) => arr.slice(0, n).map(({ score, ...r }) => ({ ...r, score: Number(score.toFixed(1)) }));
const topConcepts = clean(concepts, Math.max(K, 8));
const lexExemplars = clean(exemplars, 2);

// reverse-hop: surface the exemplar that DEMONSTRATES a top concept even if its story didn't lexically match —
// activates the existing one-directional exemplar->concept links so retrieving a lens also hands you the case that teaches it.
const topConceptIds = new Set(topConcepts.map((c) => c.id));
const lexExemplarIds = new Set(lexExemplars.map((e) => e.id));
const illustrative = [];
for (const r of exemplarRows) {
  if (lexExemplarIds.has(r.id)) continue;
  const hit = (r.pairs_with || []).find((id) => topConceptIds.has(id));
  if (hit) illustrative.push({ type: "exemplar", id: r.id, label: r.name, lever: "analogy", line: r.lesson, illustrates: hit });
  if (illustrative.length >= 2) break;
}

// reverse-hop: a PLAY that contains a surfaced concept as one of its steps, even if its "when" didn't lexically match —
// activates the existing play->concept lists so touching a lens also pulls the whole situational frame it's a step in.
const lexPlays = clean(plays, 2);   // 2 lexical plays (the corpus has ~38 now — the right one is often #2)
const lexPlayIds = new Set(lexPlays.map((p) => p.id));
const containingPlays = [];
for (const pm of playMeta) {
  if (lexPlayIds.has(pm.id)) continue;
  const hit = pm.conceptIds.find((id) => topConceptIds.has(id));
  if (hit) { containingPlays.push({ type: "play", id: pm.id, label: pm.title, lever: "situation", line: pm.when, contains: hit }); break; }
}

// reverse-hop: when a TELL surfaces, surface its RESPONSE (the paired protocol/question that fixes or confirms it),
// even if the response didn't lexically match — activates the diagnostic->response links so a tell hands you the move.
const lexQuestions = clean(questions, 3), lexProtocols = clean(protocols, 2), lexDiagnostics = clean(diagnostics, 2);
const topDiagIds = new Set(lexDiagnostics.map((d) => d.id));
const shownProto = new Set(lexProtocols.map((p) => p.id)), shownQ = new Set(lexQuestions.map((x) => x.id));
const respProtos = [], respQs = [];
for (const d of diagnosticRows) {
  if (!topDiagIds.has(d.id) || respProtos.length + respQs.length >= 2) continue;
  for (const pid of d.pairs_with || []) {
    const proto = protocolRows.find((p) => p.id === pid);
    if (proto && !shownProto.has(pid)) { respProtos.push({ type: "protocol", id: pid, label: proto.name, lever: "run", line: proto.does, responds_to: d.id }); shownProto.add(pid); break; }
    const ques = questionRows.find((x) => x.id === pid);
    if (ques && !shownQ.has(pid)) { respQs.push({ type: "question", id: pid, label: ques.question, lever: ques.cut, line: ques.cracks, responds_to: d.id }); shownQ.add(pid); break; }
  }
}

const out = {
  query,
  concepts: topConcepts,
  framings: clean(framings, 3),
  questions: [...lexQuestions, ...respQs],
  protocols: [...lexProtocols, ...respProtos],
  diagnostics: lexDiagnostics,
  exemplars: [...lexExemplars, ...illustrative],
  play: [...lexPlays, ...containingPlays],
  frontier: clean(frontiers, 1),
};
console.log(JSON.stringify(out, null, 2));

// auto-capture: every retrieval logs a weak `fire` row per surfaced object across ALL types (no asking, ever).
// Strong `hit`/`miss` rows are appended only when the user volunteers a verdict. Best-effort.
try {
  const date = new Date().toISOString().slice(0, 10);
  const ctx = "consider:" + query.replace(/\s+/g, " ").trim().slice(0, 80);
  const surfaced = [out.concepts, out.framings, out.questions, out.protocols, out.diagnostics, out.exemplars, out.play, out.frontier].flat();
  if (surfaced.length) appendFileSync(join(root, "usage-log.jsonl"),
    surfaced.map((r) => JSON.stringify({ ts: date, term_id: r.id, type: r.type, context: ctx, verdict: "fire", note: "" })).join("\n") + "\n");
} catch { /* logging is best-effort */ }
