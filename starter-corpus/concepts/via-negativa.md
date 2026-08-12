---
id: via-negativa
term: via negativa
aka: [remove dont add, subtract, deletion, less is more, what to stop doing, cut it, remove the thing causing the problem instead of adding, fix it by taking away not piling on, subtract rather than add more, the cure is removal not addition]
lever: method
frontiers: [restraint-and-non-action]
origin: theology / Latin (Nassim Taleb)
lang: la
power: 5
non_substitutable: 5
freshness: fresh
status: proven
domains: [refactor, simplification, design]
triggers:
  - over-complex code or design
  - reflex to add a feature/abstraction
  - improving by subtraction
pairs_with: [load-bearing, occams-razor, apophatic]
opposes: [action-bias, chestertons-fence, gold-plating, redundancy]
isomorphs: [dichotomy-of-control, discard-to-concentrate, ease-the-sheet, first-do-no-harm, minimum-description-length, monitoring-vs-treating, mvp, negative-capability, occams-razor, quaternary-prevention, reduction, schwerpunkt, the-through-line, watchful-waiting, wu-wei]
source: seed/latin
---

**Imports** — improve by *removing*, not adding. The strongest move is often deletion.

**Problem** — the default instinct is additive — more code, more config, more abstraction — which compounds complexity.

**Fire when** — something is bloated and you're about to add to it.

**Invoke** — "Apply via negativa: what can we *remove* to make this better? Find the deletions before proposing any additions."

**Example** — A tangled helper with five flags → via negativa → delete three unused branches; the bug disappears with them.

**Antipattern** — genuinely missing capability. Subtraction can't add a feature that was never there.

**Related** — [[load-bearing]] · [[apophatic]]
