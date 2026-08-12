#!/usr/bin/env node
// Framing retrieval — which output-framing best surfaces what THIS situation needs. Zero-dep, over framings.jsonl.
// Usage: node search-framings.mjs "<situation or what you want to surface>" [k]
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { corpusDir } from "./corpus.mjs";
const rows = readFileSync(join(corpusDir(), "framings.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const query = process.argv[2] || "";
const K = Number(process.argv[3] || 4);
if (!query.trim()) { console.error('usage: node search-framings.mjs "<situation>" [k]'); process.exit(1); }

const STOP = new Set("the a an of to in for on and or is are be was were this that it with as at by from your you we our i how do does what when where which should could would can will not no need want make get".split(" "));
const tok = (s) => (s || "").toLowerCase().match(/[a-z][a-z'-]+/g) || [];
const q = [...new Set(tok(query).filter((t) => !STOP.has(t) && t.length > 2))];

// phrase awareness (parity with hook/search/consider): a shared 3-word run scores even when its words are common
const trigrams = (s) => {
  const w = (s || "").toLowerCase().match(/[a-z']+/g) || [];
  const set = new Set();
  for (let i = 0; i + 2 < w.length; i++) set.add(w[i] + " " + w[i + 1] + " " + w[i + 2]);
  return set;
};
const promptTris = trigrams(query);
const phraseBoost = (...phrases) => {   // +6 per shared trigram, capped at 2
  if (!promptTris.size) return 0;
  let shared = 0;
  for (const p of phrases) { for (const tg of trigrams(p)) if (promptTris.has(tg) && ++shared >= 2) break; if (shared >= 2) break; }
  return 6 * shared;
};

// weight use_when (the routing signal) and reveals highest — that's what matches a need
const FIELDS = [["use_when", 3.0], ["reveals", 2.0], ["name", 2.0], ["directive", 1.0], ["axis", 0.5]];
const ft = (r, f) => r[f] || "";
const score = (r) => {
  let s = 0;
  for (const t of q) for (const [f, w] of FIELDS) if (tok(ft(r, f)).includes(t)) s += w;
  return s + phraseBoost(r.use_when, r.directive, r.reveals);   // framings have no aka — phrase-match on the prose fields
};
const ranked = rows.map((r) => ({ r, s: score(r) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, K);
const out = ranked.map(({ r, s }) => ({ id: r.id, name: r.name, axis: r.axis, directive: r.directive, reveals: r.reveals, blind_to: r.blind_to, use_when: r.use_when, score: Number(s.toFixed(1)) }));
console.log(JSON.stringify({ query, matched: out.length, of: rows.length, framings: out }, null, 2));
