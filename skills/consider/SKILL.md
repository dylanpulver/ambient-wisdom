---
name: consider
description: Surface the most pertinent thinking tools (concepts / framings / questions / protocols / diagnostics / exemplars / plays) from the configured wisdom corpus for the user's current situation, with paste-ready invoke lines. Use when someone asks "which concept applies here", "what mental model fits", "give me a lens for X", "how should I frame this", or wants a sharper way to approach a problem, debug, design, decide, review, or negotiate.
version: 0.1.0
---

# consider

Retrieve the few most applicable **objects** from the corpus for whatever the user is doing, and
hand back the paste-ready line for each so they can drop it straight into their reasoning.

Everything in the corpus is an addressable unit that, surfaced for a situation, changes the
approach: a **concept** (a lens you think with), a **framing** (a directive you render with), a
**question** (a probe that cracks something open), a **protocol** (a procedure you run), a
**diagnostic** (an observe→suspect tell), an **exemplar** (a canonical case), a **play** (an
ordered combo for a situation), a **frontier** (a problem-shape).

## The default: consider everything

For a real situation, retrieve across ALL types at once:

```bash
node "${CLAUDE_PLUGIN_ROOT}/engine/consider.mjs" "<the situation>" 4
```

Present the concept(s) with their invoke line, the framing with its directive, and name the
play/frontier if one fits. Type-specific retrievers when the user wants one kind:

```bash
node "${CLAUDE_PLUGIN_ROOT}/engine/search.mjs" "<task>" 7            # concepts only (BM25F)
node "${CLAUDE_PLUGIN_ROOT}/engine/search-framings.mjs" "<need>" 4   # framings only
```

## YOU are the semantic layer (expand the query first)

The retriever is **lexical** — it scores by word overlap, not meaning. Don't search the user's raw
words: first restate the situation in the corpus's vocabulary (the verb + domain + likely concept
names + synonyms), run it, and if results look thin run 2–3 differently-phrased queries (by
symptom, by mechanism, by domain) and merge. The script hands back ranked candidates scored by
dumb keyword math; YOUR job is to pick the genuinely pertinent few. If you already know the right
object, just use it.

## How to present

Return the **top 3–5**. For each: **`term`** *(lever)* — one line on *why it fits this specific
task* — then the paste-ready **invoke** line verbatim.

- **Surface the counter-lens.** If a hit has an `opposes` entry, name it and frame the trade-off —
  it turns a lookup into a decision ("`via-negativa` says subtract — but `chestertons-fence` warns:
  don't remove what you don't understand. Which way does *this* case lean?").
- **Surface the isomorphs.** `isomorphs` are the same reasoning-shape in other domains — analogical
  transfer; a fix from any of those domains may carry over.
- **A tell without its move is half a tool.** When a diagnostic surfaces, lead with its paired
  response (the protocol/question in the output tagged `responds_to`).
- An exemplar tagged `illustrates` grounds a surfaced concept in a concrete case; a play tagged
  `contains` means the user may be inside a larger recurring situation — offer the whole frame.

Keep it tight — the right lens fast, not a catalog. If nothing scores well, say so and offer the
closest 1–2 rather than forcing junk.

## Close the loop (never ask to log)

- **Weak signal (`fire`) — automatic.** The inject hook and the retrieval scripts auto-append a
  `"verdict":"fire"` row per surfaced object to the corpus's `usage-log.jsonl`. Nothing to do.
- **Auto verdicts — automatic.** A Stop hook judges each turn's fired objects for behavior-change
  (`judge:"auto"` rows, decoy-gated, shadow-weighted 3:1). Nothing to do.
- **Strong signal (`hit`/`miss`) — only when the user volunteers it.** When the user says an object
  nailed it (or was useless), append the verdict — don't ask, just capture:

```json
{"ts":"<date>","term_id":"<id>","type":"<concept|framing|...>","context":"<what for>","verdict":"hit|meh|miss","note":"<short>"}
```

Roll it up: `node "${CLAUDE_PLUGIN_ROOT}/engine/learning-loop.mjs"` (add `--apply` to promote
earned candidates → `proven`). The prune half: `node "${CLAUDE_PLUGIN_ROOT}/engine/staleness.mjs"`.

## Corpus

The engine reads whichever corpus is configured (see `engine/corpus.mjs`): `$AMBIENT_CORPUS`, else
the path in `~/.config/ambient-wisdom/corpus`, else the bundled starter corpus. After editing a
corpus: `node "${CLAUDE_PLUGIN_ROOT}/engine/build-index.mjs"` (concepts) and
`node "${CLAUDE_PLUGIN_ROOT}/engine/build-catalogs.mjs"` (framings/questions/protocols/diagnostics).
Corpus format: `schema.md` in the plugin root.

Deep-dive one object: `node "${CLAUDE_PLUGIN_ROOT}/engine/dossier.mjs" <id>`.
Critique an artifact (diff/doc/plan): `node "${CLAUDE_PLUGIN_ROOT}/engine/review.mjs" <file>`.
