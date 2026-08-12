---
id: ceteris-paribus
term: ceteris paribus
lever: method
frontiers: [causation-and-attribution]
origin: Latin / economics
lang: la
power: 4
non_substitutable: 4
freshness: fresh
status: proven
domains: [experiment, debugging, analysis]
triggers:
  - isolating one variable
  - confounded comparison
  - testing the effect of a single change
pairs_with: [ablation, differential-diagnosis]
source: seed/economics
---

**Imports** — "all else equal." Hold everything constant except the one thing under study, so any effect is attributable to it alone.

**Problem** — comparisons change several things at once, so results are confounded and prove nothing.

**Fire when** — running an experiment or debugging by comparison, and you need a clean attribution.

**Invoke** — "Enforce ceteris paribus: change exactly one variable between the two conditions, hold everything else fixed, and call out any confound that breaks that."

**Example** — An A/B that swapped the prompt *and* the model → not ceteris paribus → re-run changing only the prompt.

**Antipattern** — genuinely interaction-dominated systems where variables can't be isolated.

**Related** — [[ablation]] · [[differential-diagnosis]]
