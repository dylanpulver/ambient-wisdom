#!/usr/bin/env node
// Build the operational-type catalogs (framings/questions/protocols/diagnostics .jsonl) from their .md dirs, which are
// the source of truth. The per-ingest-script jsonl writes had drifted: authored <id>.md files existed but were absent
// from the .jsonl the hook/search/consider actually read (120 objects invisible). This compiler is the single build
// path going forward: add/edit <type>/<id>.md, rerun this, done. Zero-dep.
//
// Fidelity property: existing catalog entries are emitted FIRST in their current order with values re-parsed from .md,
// so a faithful rebuild yields a PURE-ADDITION diff. Any modified existing line signals a parser mismatch to fix.
// (exemplars.jsonl is already in sync and carries a free-text `story` + optional `source`; left untouched here.)
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { corpusDir } from "./corpus.mjs";
const root = corpusDir();
// unwrap ONLY a balanced wrapping quote pair (YAML "string" or a quoted directive) — never a lone quote that is
// part of the content (e.g. a step ending in ...'almost done'), which the earlier /^["']|["']$/g strip corrupted.
const strip = (s) => {
  s = (s ?? "").trim();
  if (s.length >= 2 && ((s[0] === '"' && s.at(-1) === '"') || (s[0] === "'" && s.at(-1) === "'"))) return s.slice(1, -1).trim();
  return s;
};

// minimal frontmatter parser (subset: scalars + inline [a, b] arrays + block lists)
function frontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---/);
  const fm = {}; if (!m) return fm;
  let key = null;
  for (const raw of m[1].split("\n")) {
    if (!raw.trim()) continue;
    const block = raw.match(/^\s+-\s+(.*)$/);
    if (block && key) { (fm[key] ||= []).push(strip(block[1])); continue; }
    const kv = raw.match(/^([A-Za-z0-9_]+):\s*(.*)$/); if (!kv) continue;
    key = kv[1]; const val = kv[2].trim();
    if (val === "") { fm[key] = []; continue; }
    if (val.startsWith("[") && val.endsWith("]")) fm[key] = val.slice(1, -1).split(",").map(strip).filter(Boolean);
    else fm[key] = strip(val);
  }
  return fm;
}
const body = (src) => { const m = src.match(/^---\n[\s\S]*?\n---/); return m ? src.slice(m[0].length) : src; };
// a "**Marker** — value" line (em-dash or hyphen separator); returns the single-line value
const marker = (b, label) => { const m = b.match(new RegExp("^\\*\\*" + label + "\\*\\*\\s*[\\u2014-]\\s*(.+)$", "m")); return m ? strip(m[1]) : ""; };
// the "- " bullet list that follows a "**Label**" header; collect consecutive bullets (tolerating a leading blank)
function bulletList(b, label) {
  const lines = b.split("\n");
  const i = lines.findIndex((l) => new RegExp("^\\*\\*" + label + "\\*\\*").test(l));
  if (i < 0) return [];
  const out = [];
  for (let j = i + 1; j < lines.length; j++) {
    const m = lines[j].match(/^-\s+(.*)$/);
    if (m) out.push(strip(m[1]));
    else if (lines[j].trim() === "") { if (out.length) break; }   // blank line after bullets ends the block
    else if (out.length) break;                                    // any other content ends the block
  }
  return out;
}

// per-type: how to read a <id>.md into the exact jsonl object (KEY ORDER matters for a byte-identical rebuild)
const TYPES = {
  framings: (fm, b) => ({ id: fm.id, name: fm.name, axis: fm.axis, directive: marker(b, "Directive"), reveals: marker(b, "Reveals"), blind_to: marker(b, "Blind to"), use_when: marker(b, "Use when"), pairs_with: fm.pairs_with || [] }),
  questions: (fm, b) => ({ id: fm.id, question: fm.question, cut: fm.cut, cracks: marker(b, "Cracks open"), use_when: marker(b, "Use when"), pairs_with: fm.pairs_with || [] }),
  protocols: (fm, b) => ({ id: fm.id, name: fm.name, does: marker(b, "Does"), steps: bulletList(b, "Run it"), use_when: marker(b, "Use when"), why: marker(b, "Why it works"), pairs_with: fm.pairs_with || [] }),
  diagnostics: (fm, b) => ({ id: fm.id, observe: marker(b, "Observe"), suspect: marker(b, "Suspect"), confirm: marker(b, "Confirm"), use_when: marker(b, "Use when"), pairs_with: fm.pairs_with || [] }),
};

let grand = 0;
for (const [type, build] of Object.entries(TYPES)) {
  const dir = join(root, type);
  const jsonl = join(root, type + ".jsonl");
  // parse every <id>.md
  const parsed = new Map();
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".md") && f !== "README.md")) {
    const src = readFileSync(join(dir, f), "utf8");
    const fm = frontmatter(src);
    if (!fm.id) { console.warn(`! ${type}/${f}: no id, skipped`); continue; }
    parsed.set(fm.id, build(fm, body(src)));
  }
  // preserve current order for existing ids, then append missing ids (sorted) -> pure-addition diff when faithful
  const prevOrder = existsSync(jsonl)
    ? readFileSync(jsonl, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l).id) : [];
  const seen = new Set();
  const out = [];
  for (const id of prevOrder) if (parsed.has(id) && !seen.has(id)) { out.push(parsed.get(id)); seen.add(id); }
  const added = [...parsed.keys()].filter((id) => !seen.has(id)).sort();
  for (const id of added) out.push(parsed.get(id));
  writeFileSync(jsonl, out.map((r) => JSON.stringify(r)).join("\n") + "\n");
  console.log(`${type}: ${out.length} rows (${added.length} newly surfaced) -> ${type}.jsonl`);
  grand += added.length;
}
console.log(`\ntotal newly surfaced across catalogs: ${grand}`);
