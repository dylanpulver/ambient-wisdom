#!/usr/bin/env node
// Review kit — turn the corpus OUTWARD onto a concrete artifact (a PR diff, a design doc, a plan).
// Retrieval is "situation -> objects"; this is "artifact -> the critique toolkit for it": the diagnostics that might
// FIRE on it, the play that fits the situation, the adversary framings to red-team it, and the key concepts at stake.
// It gathers the toolkit; the reader (an LLM/you) APPLIES each lens to the artifact to produce the actual review.
// Usage: node scripts/review.mjs <file>   (or: cat file | node scripts/review.mjs -)
import { readFileSync, readFileSync as rf, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { corpusDir } from "./corpus.mjs";
const root = corpusDir();
const arg = process.argv[2];
if (!arg) { console.error("usage: node scripts/review.mjs <file>   (or - for stdin)"); process.exit(1); }
let text = "";
try { text = arg === "-" ? readFileSync(0, "utf8") : rf(arg, "utf8"); } catch (e) { console.error("can't read " + arg); process.exit(1); }

const STOP = new Set("the a an of to in for on and or is are be was were this that it with as at by from your you we our i how do does what when where which should could would can will not no need want make get into than then so if its their them they have has had will".split(" "));
const tok = (s) => (s || "").toLowerCase().match(/[a-z][a-z'-]+/g) || [];
const q = new Set(tok(text).filter((t) => !STOP.has(t) && t.length > 2));
const overlap = (s, w) => { let n = 0; const seen = new Set(); for (const t of tok(s)) if (q.has(t) && !seen.has(t)) { seen.add(t); n += w; } return n; };
const load = (f) => { try { return readFileSync(join(root, f), "utf8").trim().split("\n").map((l) => JSON.parse(l)); } catch { return []; } };
const top = (rows, score, n) => rows.map((r) => ({ r, s: score(r) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n).map((x) => x.r);

const concepts = load("index.jsonl");
const byId = Object.fromEntries(concepts.map((r) => [r.id, r]));
const termOf = (x) => byId[x]?.term ?? x;

const diagnostics = top(load("diagnostics.jsonl"), (r) => overlap(r.observe, 3) + overlap(r.use_when, 2.5) + overlap(r.suspect, 1.5), 7);
const keyConcepts = top(concepts, (r) => overlap((r.triggers || []).join(" "), 3) + overlap((r.domains || []).join(" "), 2) + overlap(r.term, 2.5) + overlap((r.aka || []).join(" "), 2) + overlap(r.summary, 1.5), 6);
const protocols = top(load("protocols.jsonl"), (r) => overlap(r.use_when, 3) + overlap(r.does, 2) + overlap(r.name, 2), 2);

// best-fitting play (situational checklist)
let plays = [];
try {
  for (const f of readdirSync(join(root, "plays")).filter((f) => f.endsWith(".md") && f !== "README.md")) {
    const src = readFileSync(join(root, "plays", f), "utf8");
    const when = (src.match(/^when: (.*)$/m) || [])[1] || "", title = (src.match(/^title: (.*)$/m) || [])[1] || "";
    const s = overlap(when, 3) + overlap(title, 2.5);
    if (s > 0) plays.push({ id: f.replace(/\.md$/, ""), title, s });
  }
  plays.sort((a, b) => b.s - a.s);
} catch { /* */ }

// the 5 adversary framings are a fixed red-team checklist (always apply them)
const ADVERSARY = [
  ["as-the-attacker", "how would someone break/exploit/abuse it?"],
  ["as-your-harshest-critic", "what's the weakest claim or unearned assumption?"],
  ["as-the-competitor", "where are we exposed, slow, or complacent?"],
  ["as-the-fraudster", "what's the exploit that games the metric/rule?"],
  ["as-the-litigator", "what's the foreseeable risk we'll have to defend?"],
];

const out = [];
out.push(`\n# Review kit for: ${arg === "-" ? "stdin" : arg}`);
out.push(`_Apply each lens to the artifact — the script gathers the toolkit; you produce the findings._\n`);
out.push(`## 🔴 Diagnostics that may FIRE (check each against the artifact)`);
out.push(diagnostics.length ? diagnostics.map((d) => `- **${d.observe}**\n  → suspect: ${d.suspect}` + ((d.pairs_with || []).find((p) => byId[p]) ? `  ·  move: ${(d.pairs_with || []).filter((p) => byId[p]).slice(0, 2).join(", ")}` : "")).join("\n") : "_none matched_");
out.push(`\n## ▶ Most-fitting play (run it as the checklist)`);
out.push(plays.length ? plays.slice(0, 2).map((p) => `- \`${p.id}\` — ${p.title}`).join("\n") : "_none matched_");
out.push(`\n## 🗡 Adversary lenses (red-team — apply all five)`);
out.push(ADVERSARY.map(([id, ask]) => `- \`${id}\` — ${ask}`).join("\n"));
out.push(`\n## 🔷 Key concepts at stake (+ counter-lens to weigh)`);
out.push(keyConcepts.length ? keyConcepts.map((c) => `- \`${c.id}\` — ${c.term}` + ((c.opposes || []).length ? `  ⇄ ${c.opposes.map(termOf).join(", ")}` : "")).join("\n") : "_none_");
if (protocols.length) { out.push(`\n## ⚙ Relevant protocols`); out.push(protocols.map((p) => `- \`${p.id}\` — ${p.name}`).join("\n")); }
out.push("");
console.log(out.join("\n"));
