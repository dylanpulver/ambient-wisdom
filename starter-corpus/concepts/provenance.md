---
id: provenance
term: provenance
lever: schema-import
frontiers: [legacy-and-time-layers, trust-reputation-and-face]
origin: art history / archaeology
lang: en
power: 4
non_substitutable: 4
freshness: fresh
status: proven
domains: [data-lineage, debugging, trust]
triggers:
  - where did this value come from
  - tracing data origin and chain of custody
  - verifying trustworthiness of a fact
pairs_with: [palimpsest, half-life]
source: seed/archaeology
---

**Imports** — the documented chain of custody from origin to now. A piece's value and trust depend on its traceable history.

**Problem** — a value is used at face value with no idea where it came from or what transformed it on the way.

**Fire when** — you need to trust, audit, or debug a piece of data by tracing it to its source.

**Invoke** — "Establish the provenance of this value: where it originates, every hop and transform it passes through, and where it could be corrupted."

**Example** — A wrong `accountId` in pushback → trace provenance → it was overwritten two hops upstream by a mismatched join.

**Antipattern** — freshly-created local values with no history to trace.

**Related** — [[palimpsest]] · [[half-life]]
