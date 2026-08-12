---
id: load-bearing
term: load-bearing
lever: schema-import
frontiers: [restraint-and-non-action, coupling-and-modularity]
origin: structural engineering
lang: en
power: 4
non_substitutable: 4
freshness: fresh
status: proven
domains: [refactor, deletion, architecture]
triggers:
  - deciding what's safe to remove
  - distinguishing essential from incidental
  - before deleting "weird" code
pairs_with: [chestertons-fence, via-negativa, keystone]
isomorphs: [betweenness-centrality, bus-factor, center-of-gravity, chestertons-fence, error-kernel, hearting, key-assumptions-check, keystone, multiplying-by-zero, presupposition, single-point-of-failure, the-bitter-end, the-cantilever, the-empty-stomach, the-fixative, the-fruit-is-not-the-organism, under-stitching]
source: seed/structural-eng
---

**Imports** — a wall that holds the structure up vs one that's merely there. Remove a load-bearing element and the building falls.

**Problem** — code looks uniform; you can't tell what's structural from what's vestigial just by reading it.

**Fire when** — refactoring or deleting, and you need to know what's actually holding weight.

**Invoke** — "Which parts of this are load-bearing vs incidental? Mark what would break if removed, and what's just sitting there."

**Example** — A retry wrapper that *looks* redundant is actually load-bearing for the rate-limit path → keep it; the adjacent log line is not → delete.

**Antipattern** — greenfield code with no load on it yet.

**Related** — [[chestertons-fence]] · [[via-negativa]] · [[keystone]]
