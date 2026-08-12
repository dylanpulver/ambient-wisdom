#!/usr/bin/env node
// Dossier — the single-object view. Retrieval is situation -> objects; this is object -> its whole neighborhood.
// Given a concept id, show everything around it: what it is, its kin (pairs_with), its counter-lens (opposes),
// the plays it's a step in, the exemplars that teach it, and the diagnostics/questions/protocols that point to it.
// For browsing, learning, and curating (decide what to link next). Zero-dep.
// Usage: node scripts/dossier.mjs <concept-id> [--json]
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { corpusDir } from "./corpus.mjs";
const root = corpusDir();
const id = process.argv[2];
const JSON_OUT = process.argv.includes("--json");
if (!id) { console.error("usage: node scripts/dossier.mjs <concept-id> [--json]"); process.exit(1); }

const rows = readFileSync(join(root, "index.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
const self = byId[id];
if (!self) {
  const near = rows.filter((r) => r.id.includes(id) || (r.term || "").toLowerCase().includes(id.toLowerCase())).slice(0, 8).map((r) => r.id);
  console.error(`no concept "${id}".` + (near.length ? " did you mean: " + near.join(", ") : ""));
  process.exit(1);
}
const termOf = (x) => byId[x]?.term ?? x;
const load = (f) => { try { return readFileSync(join(root, f), "utf8").trim().split("\n").map((l) => JSON.parse(l)); } catch { return []; } };

// reverse-lookups: who points AT this concept
const exemplars = load("exemplars.jsonl").filter((e) => (e.pairs_with || []).includes(id)).map((e) => ({ id: e.id, name: e.name, lesson: e.lesson }));
const diagnostics = load("diagnostics.jsonl").filter((d) => (d.pairs_with || []).includes(id)).map((d) => ({ id: d.id, observe: d.observe }));
const questions = load("questions.jsonl").filter((q) => (q.pairs_with || []).includes(id)).map((q) => ({ id: q.id, question: q.question }));
const protocols = load("protocols.jsonl").filter((p) => (p.pairs_with || []).includes(id)).map((p) => ({ id: p.id, name: p.name }));
const plays = [];
try {
  for (const f of readdirSync(join(root, "plays")).filter((f) => f.endsWith(".md") && f !== "README.md")) {
    const src = readFileSync(join(root, "plays", f), "utf8");
    const cm = src.match(/^concepts: \[(.*)\]$/m);
    const ids = cm ? cm[1].split(",").map((s) => s.trim()) : [];
    if (ids.includes(id)) plays.push({ id: f.replace(/\.md$/, ""), title: (src.match(/^title: (.*)$/m) || [])[1] || "" });
  }
} catch { /* */ }

const dossier = {
  id: self.id, term: self.term, lever: self.lever, power: self.power, status: self.status,
  frontiers: self.frontiers || [], origin: self.origin, invoke: self.invoke || self.summary,
  pairs_with: (self.pairs_with || []).map((x) => ({ id: x, term: termOf(x) })),
  opposes: (self.opposes || []).map((x) => ({ id: x, term: termOf(x) })),
  in_plays: plays, illustrated_by: exemplars, answers_diagnostics: diagnostics, asked_by: questions, run_via: protocols,
};

if (JSON_OUT) { console.log(JSON.stringify(dossier, null, 2)); process.exit(0); }

// human-readable
const L = [];
L.push(`\n┌─ ${self.term}  (${self.id})`);
L.push(`│  lever ${self.lever} · power ${self.power} · ${self.status} · ${self.origin || ""}`);
if ((self.frontiers || []).length) L.push(`│  frontiers: ${self.frontiers.join(" · ")}`);
L.push(`│`);
L.push(`│  ▸ ${self.invoke || self.summary || ""}`);
const sect = (label, arr, fmt) => { if (arr.length) { L.push(`│`); L.push(`├─ ${label} (${arr.length})`); for (const x of arr) L.push(`│    ${fmt(x)}`); } };
sect("kin (pairs_with)", dossier.pairs_with, (x) => `${x.id}  — ${x.term}`);
sect("counter-lens (opposes)", dossier.opposes, (x) => `⇄ ${x.id}  — ${x.term}`);
sect("step in plays", plays, (x) => `▶ ${x.id}  — ${x.title}`);
sect("taught by exemplars", exemplars, (x) => `◆ ${x.id}  — ${x.name}`);
sect("answers diagnostics", diagnostics, (x) => `! ${x.id}  — ${x.observe}`);
sect("asked by questions", questions, (x) => `? ${x.id}  — ${x.question}`);
sect("run via protocols", protocols, (x) => `⚙ ${x.id}  — ${x.name}`);
const links = dossier.pairs_with.length + dossier.opposes.length + plays.length + exemplars.length + diagnostics.length + questions.length + protocols.length;
L.push(`│`);
L.push(`└─ ${links} connections` + (dossier.opposes.length ? "" : "  ·  no counter-lens yet (tension candidate)") + (exemplars.length ? "" : "  ·  no exemplar yet (teach-graph candidate)"));
console.log(L.join("\n") + "\n");
