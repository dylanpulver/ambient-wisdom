---
id: poka-yoke
term: poka-yoke
aka: [make it impossible to do wrong, mistake proofing, design out the error, foolproof]
lever: stance
frontiers: [coupling-and-modularity, incentives-and-mechanism]
origin: Toyota Production System
lang: ja
power: 5
non_substitutable: 5
freshness: fresh
status: proven
domains: [api-design, type-design, reliability]
triggers:
  - preventing a class of mistakes
  - making misuse impossible
  - designing an interface that can't be held wrong
pairs_with: [surface-area, affordance, error-management-triad, andon]
opposes: [commanders-intent, desire-lines, end-shake, error-management-vs-avoidance, safe-to-fail]
source: seed/japanese-method
---

**Imports** — mistake-proofing: design so the error is *physically impossible* to make, not merely discouraged. The plug that only fits one way.

**Problem** — we document the right way and hope; people still hold it wrong. Validation catches errors after they're made instead of preventing them.

**Fire when** — designing an API, type, or process where a known misuse keeps recurring.

**Invoke** — "Apply poka-yoke: redesign so this mistake becomes structurally impossible — make the wrong call not compile / not type / not exist."

**Example** — Repeated "forgot to scope by tenant" bugs → poka-yoke → make every query require a tenant param at the type level; the unscoped form can't be written.

**Antipattern** — one-off mistakes not worth designing against.

**Related** — [[surface-area]] · [[affordance]]
