---
id: kaikaku
term: kaikaku
lever: method
frontiers: [legacy-and-time-layers, search-and-optimization]
origin: Japanese business / lean manufacturing (radical reform, counterpart to kaizen)
lang: ja
power: 4
non_substitutable: 4
freshness: fresh
status: candidate
domains: [architecture, refactor, strategy]
triggers:
  - incremental optimizations are yielding diminishing returns
  - the architecture itself is the bottleneck, not the tuning
  - debating another patch when the substrate is the problem
pairs_with: [kaizen, galls-law, via-negativa]
opposes: [galls-law, kaizen, the-adjacent-possible, the-solid-that-flows, titration]
source: harvest/japaneserituals.com
---

**Imports** — When incremental improvement hits a ceiling, do a deliberate radical redesign of the whole system FIRST, then resume small refinement on the new base

**Problem** — Endless small tweaks (kaizen) plateau on a fundamentally bad design — you polish a local optimum instead of jumping to a better system

**Fire when**
- incremental optimizations are yielding diminishing returns
- the architecture itself is the bottleneck, not the tuning
- debating another patch when the substrate is the problem

**Invoke** — "This calls for kaikaku, not kaizen: stop incrementally patching — propose a radical redesign of the whole system to a new baseline, then resume small refinements on top."

**Example** — After months of tuning the freehand-SQL retrieval walk, kaikaku: rip it out for a 6-layer typed-tool architecture, then kaizen the new design.

**Related** — [[kaizen]] · [[galls-law]] · [[via-negativa]]
