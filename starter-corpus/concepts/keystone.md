---
id: keystone
term: keystone
lever: schema-import
frontiers: [scarce-resource-allocation, coupling-and-modularity]
origin: ecology / architecture
lang: en
power: 4
non_substitutable: 4
freshness: fresh
status: proven
domains: [architecture, dependency-analysis, risk]
triggers:
  - finding the critical dependency
  - what one thing holds it all together
  - small node, outsized impact
pairs_with: [load-bearing, blast-radius, anatomy]
isomorphs: [betweenness-centrality, bus-factor, center-of-gravity, error-kernel, load-bearing, multiplying-by-zero, saddle-stitch, single-point-of-failure, the-bitter-end, the-cantilever, the-continuous-circuit, the-selvage]
source: seed/ecology
---

**Imports** — the species (or stone) the whole system depends on disproportionately; remove it and everything reorganizes or collapses.

**Problem** — criticality isn't proportional to size. The smallest component can be the one nothing survives without.

**Fire when** — hunting the single dependency, service, or person that everything quietly rests on.

**Invoke** — "Find the keystone here: the small/overlooked node that the whole system disproportionately depends on. What happens to everything if it's removed?"

**Example** — A 40-line auth helper imported by every service → keystone → its bug is everyone's outage.

**Antipattern** — flat systems with evenly-distributed dependence.

**Related** — [[load-bearing]] · [[blast-radius]] · [[anatomy]]
