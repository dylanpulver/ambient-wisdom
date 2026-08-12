---
id: anti-pattern
term: anti-pattern
lever: schema-import
frontiers: [legacy-and-time-layers, coupling-and-modularity]
origin: software (Koenig)
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [engineering, design, process]
triggers:
  - a 'solution' that feels standard but keeps causing pain
  - recognizing a recurring shape of mistake
  - wanting to name and refuse a tempting-but-bad approach
pairs_with: [cargo-cult, chestertons-fence, distributed-monolith]
opposes: [chestertons-fence]
source: morphology
---

**Imports** — A recurring solution that looks reasonable and gets reached for repeatedly, but reliably produces more harm than good — a named, documented bad pattern, so you can recognize and refuse it on sight.

**Problem** — Bad solutions recur because they look locally sensible each time; without a name, each team rediscovers the damage instead of recognizing a known trap.

**Fire when**
- a 'solution' that feels standard but keeps causing pain
- recognizing a recurring shape of mistake
- wanting to name and refuse a tempting-but-bad approach

**Invoke** — "Check for an anti-pattern: is this reasonable-looking approach actually a named recurring trap that reliably backfires? If so, name it and reach for the known alternative."

**Example** — Sharing one database across 'micro'services is the distributed-monolith anti-pattern — sensible-looking, reliably painful.

**Related** — [[cargo-cult]] · [[chestertons-fence]] · [[distributed-monolith]]
