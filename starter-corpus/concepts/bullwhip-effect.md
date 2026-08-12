---
id: bullwhip-effect
term: bullwhip effect
aka: [small change caused huge swings upstream, amplified up the chain, demand swings got bigger, oscillation grows upstream, overreaction cascades back]
lever: schema-import
frontiers: [feedback-and-self-reference, coupling-and-modularity]
origin: supply-chain (Forrester)
lang: en
power: 5
non_substitutable: 5
freshness: fresh
status: candidate
domains: [systems, ops, reliability]
triggers:
  - small input variation causing large swings upstream
  - each layer over-reacting to the layer below
  - oscillation that grows the further from the source you look
pairs_with: [congestion-collapse, drum-buffer-rope, coordinated-omission]
opposes: [margin-of-safety]
isomorphs: [accidental-adversaries, congestion-collapse, margin-call, retry-storm, the-short-squeeze]
source: logistics
---

**Imports** — Small variations in end demand AMPLIFY into wild swings as they propagate upstream — each stage over-orders to buffer the stage below, so a gentle wobble at the customer becomes a violent oscillation at the factory. Delay plus local buffering turns a ripple into a whip-crack.

**Problem** — Each stage rationally buffers against the variability it sees, but that buffering is itself the variability the next stage sees, so the swings grow with each hop upstream — and no one stage can see that its local prudence is the system's instability.

**Fire when**
- small input variation causing large swings upstream
- each layer over-reacting to the layer below
- oscillation that grows the further from the source you look

**Invoke** — "Check for the bullwhip effect: is a small demand wobble amplifying into wild upstream swings because each stage buffers against the last? Damp it by sharing the true end-signal upstream and reducing per-stage delay — don't let local buffering compound."

**Example** — A brief traffic spike makes the API over-provision, which makes the queue over-scale, which floods the DB pool — bullwhip; share the real demand signal so each layer stops amplifying.

**Related** — [[congestion-collapse]] · [[drum-buffer-rope]] · [[coordinated-omission]]
