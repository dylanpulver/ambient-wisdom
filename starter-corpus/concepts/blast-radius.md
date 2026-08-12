---
id: blast-radius
term: blast radius
aka: [impact scope, how far it spreads, affected surface, damage extent, containment]
lever: schema-import
frontiers: [coupling-and-modularity]
origin: munitions / ops
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: proven
domains: [change-impact, refactor, risk, incident-response]
triggers:
  - assessing impact of a change
  - before deleting or modifying shared code
  - estimating how far a failure spreads
pairs_with: [load-bearing, keystone, premortem, correlated-errors, safe-to-fail, micro-partitioning]
isomorphs: [bulkhead, compartmentation, micro-partitioning, ring-fencing, the-air-gap, the-collapse-zone, the-decompression-obligation, the-setback, wake-turbulence-separation]
source: seed/ops
---

**Imports** — the zone of effect around a change/failure; everything within it is damaged; concentric severity.

**Problem** — changes are judged at the edit site, ignoring everything downstream that depends on it.

**Fire when** — you're about to change something shared, or scoping how far an incident reaches.

**Invoke** — "Map the blast radius of this change: every caller, dependent, and downstream system affected, ranked by how badly."

**Example** — Changing the meaning of a DB field → blast radius → 3 services read it, 1 pushback path writes it → each needs migration before the change lands.

**Antipattern** — fully isolated, leaf-level code with no dependents.

**Related** — [[load-bearing]] · [[keystone]] · [[premortem]]
