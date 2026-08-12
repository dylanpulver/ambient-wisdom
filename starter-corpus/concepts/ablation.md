---
id: ablation
term: ablation
lever: method
frontiers: [causation-and-attribution, coupling-and-modularity]
origin: machine learning / surgery
lang: en
power: 4
non_substitutable: 4
freshness: fresh
status: proven
domains: [experiment, analysis, debugging]
triggers:
  - which part actually matters
  - a system that works but you don't know why
  - attributing effect to a component
pairs_with: [ceteris-paribus, via-negativa]
source: seed/ml
---

**Imports** — remove one component and measure what changes. What breaks when you take it out reveals what it was doing.

**Problem** — a system works and you credit all of it, unable to tell which part carries the result.

**Fire when** — you need to know which piece is responsible for an effect (or whether a piece earns its keep).

**Invoke** — "Run an ablation: remove one component at a time and measure the delta. What drops the result tells us what mattered."

**Example** — Accuracy is good with {memory, vendor-history, examples} → ablate each → memory adds 0pp, history adds 8pp → cut memory.

**Antipattern** — tightly-coupled parts that can't be removed in isolation without breaking the whole.

**Related** — [[ceteris-paribus]] · [[via-negativa]]
