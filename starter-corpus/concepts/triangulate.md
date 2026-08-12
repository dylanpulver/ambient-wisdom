---
id: triangulate
term: triangulate
lever: method
frontiers: [uncertainty-and-evidence, hidden-state-and-observability]
origin: surveying / navigation
lang: en
power: 4
non_substitutable: 3
freshness: fresh
status: proven
domains: [verification, research, debugging]
triggers:
  - confirming a claim
  - single source you don't fully trust
  - want independent corroboration
pairs_with: [differential-diagnosis, ceteris-paribus]
isomorphs: [backsight-foresight, resection]
source: seed/surveying
fails_as: [analysis-paralysis]
---

**Imports** — fix an unknown position by taking bearings from multiple independent known points. Truth is where independent lines cross.

**Problem** — a single source is treated as fact; if it's wrong, everything built on it is wrong.

**Fire when** — verifying anything important from one source, especially a confident-sounding one.

**Invoke** — "Triangulate this: confirm it from at least two *independent* sources or methods. Flag anything that rests on a single point."

**Example** — A metric from one dashboard → triangulate against the raw query and a second tool → the dashboard was double-counting.

**Antipattern** — low-stakes facts where one trusted source is plenty.

**Related** — [[differential-diagnosis]] · [[ceteris-paribus]]
