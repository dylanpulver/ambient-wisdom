---
id: kaizen
term: kaizen
lever: stance
frontiers: [learning-and-adaptation, decay-and-maintenance]
origin: Toyota Production System
lang: ja
power: 3
non_substitutable: 4
freshness: common
status: proven
domains: [process, improvement, systems]
triggers:
  - continuous incremental improvement
  - small repeated refinements over big rewrites
  - building a self-improving loop
pairs_with: [mise-en-place, gemba]
opposes: [annealing, critical-path, double-loop-learning, kaikaku, leverage-points, the-cooler, the-wash-sets-the-ceiling]
isomorphs: [clean-as-you-go, maintenance-dose]
source: seed/japanese-method
fails_as: [gold-plating]
---

**Imports** — continuous improvement through many small, compounding changes rather than rare large overhauls.

**Problem** — improvement is treated as occasional big projects; the steady compounding of tiny refinements is left on the table.

**Fire when** — designing a process meant to get better over time, or choosing between a rewrite and incremental gains.

**Invoke** — "Frame this as kaizen: what's the smallest improvement we can ship now and repeat, such that the gains compound, instead of one big rewrite?"

**Example** — Instead of rebuilding the eval harness, kaizen: one frozen task added per week, each permanent — the suite compounds.

**Antipattern** — when incremental change can't cross a needed discontinuity (some things require a rewrite).

**Related** — [[mise-en-place]] · [[gemba]]
