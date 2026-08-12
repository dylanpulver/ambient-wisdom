#!/usr/bin/env node
// Build index.jsonl from concepts/*.md frontmatter. Zero-dep.
// One JSON line per concept: the facets Claude matches on + a short summary.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { corpusDir } from "./corpus.mjs";
const root = corpusDir();
const conceptsDir = join(root, "concepts");

// Minimal YAML-frontmatter parser for our subset:
// scalars, inline arrays `[a, b]`, and block lists (`  - item`).
function parseFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return { fm: {}, body: src };
  const body = src.slice(m[0].length).trim();
  const fm = {};
  let key = null;
  for (const raw of m[1].split("\n")) {
    if (!raw.trim()) continue;
    const block = raw.match(/^\s+-\s+(.*)$/);
    if (block && key) { (fm[key] ||= []).push(strip(block[1])); continue; }
    const kv = raw.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!kv) continue;
    key = kv[1];
    const val = kv[2].trim();
    if (val === "") { fm[key] = []; continue; }              // block list follows
    if (val.startsWith("[") && val.endsWith("]")) {           // inline array
      fm[key] = val.slice(1, -1).split(",").map(strip).filter(Boolean);
    } else {
      const n = Number(val);
      fm[key] = String(n) === val ? n : strip(val);
    }
  }
  return { fm, body };
}
const strip = (s) => s.trim().replace(/^["']|["']$/g, "");

// Pull the one-line "Imports" from the body as the summary.
function summary(body) {
  const m = body.match(/\*\*Imports\*\*\s*[—:-]*\s*(.+)/);
  return m ? m[1].trim() : body.split("\n").find((l) => l.trim())?.trim() ?? "";
}
// Pull the paste-ready "Invoke" line so retrieval returns it without opening the note.
function invokeLine(body) {
  const m = body.match(/\*\*Invoke\*\*\s*[—:-]*\s*(.+)/);
  return m ? m[1].trim().replace(/^["']|["']$/g, "") : "";
}

const rows = [];
for (const f of readdirSync(conceptsDir).filter((f) => f.endsWith(".md"))) {
  const { fm, body } = parseFrontmatter(readFileSync(join(conceptsDir, f), "utf8"));
  if (!fm.id) { console.warn(`! ${f}: no id, skipped`); continue; }
  rows.push({
    id: fm.id, term: fm.term ?? fm.id, lever: fm.lever, origin: fm.origin,
    lang: fm.lang, power: fm.power ?? 0, status: fm.status ?? "candidate",
    aka: fm.aka ?? [], frontiers: fm.frontiers ?? [],
    domains: fm.domains ?? [], triggers: fm.triggers ?? [],
    pairs_with: fm.pairs_with ?? [], opposes: fm.opposes ?? [], isomorphs: fm.isomorphs ?? [], summary: summary(body), invoke: invokeLine(body),
  });
}
rows.sort((a, b) => (b.power - a.power) || a.id.localeCompare(b.id));
writeFileSync(join(root, "index.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
console.log(`indexed ${rows.length} concepts -> index.jsonl`);
