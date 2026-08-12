---
id: gemba
term: gemba
lever: stance
frontiers: [hidden-state-and-observability]
origin: Toyota Production System
lang: ja
aka: [genchi genbutsu, go and see, look at the actual thing, on the ground, the real state, check the logs directly]
power: 4
non_substitutable: 5
freshness: fresh
status: proven
domains: [debugging, ops, research]
triggers:
  - debugging from assumptions
  - reasoning about behavior without looking
  - stale mental model of the system
pairs_with: [differential-diagnosis, first-principles, metis, emic-vs-etic]
opposes: [abstraction, counterfactual]
source: seed/japanese-method
fails_as: [micromanagement]
---

**Imports** — "the actual place." Go and observe where the work really happens; don't theorize from your desk. (genchi genbutsu: go and see.)

**Problem** — engineers reason about what the system *should* do from memory, instead of looking at what it *is* doing.

**Fire when** — you catch yourself hypothesizing about runtime behavior without having looked at it.

**Invoke** — "Apply gemba: before any hypothesis, go look at the actual logs / traces / runtime state and report literally what's there."

**Example** — "The workflow probably stalled on the API" → gemba → pull the actual Temporal history → it never reached the API; it failed at auth.

**Antipattern** — when direct observation is genuinely impossible or far more expensive than reasoning.

**Related** — [[differential-diagnosis]] · [[first-principles]]
