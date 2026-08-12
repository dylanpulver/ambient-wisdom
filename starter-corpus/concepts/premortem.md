---
id: premortem
term: premortem
lever: method
frontiers: [uncertainty-and-evidence, causation-and-attribution]
origin: decision science (Gary Klein)
lang: en
aka: [prospective hindsight, imagine it failed, failure modes upfront, what could go wrong, anticipate failure]
power: 5
non_substitutable: 4
freshness: fresh
status: proven
domains: [planning, design-review, risk]
triggers:
  - about to commit to a plan
  - before shipping a change
  - evaluating a design's risks
pairs_with: [inversion, iatrogenic, blast-radius, intended-time-correction]
opposes: [action-bias, after-action-review, decatastrophizing]
isomorphs: [ackerman-bargaining, cognitive-forcing-strategy, commitment-device, falsifiability, inversion, measure-twice-cut-once, scout-mindset, stabilized-approach-criteria, the-diagnostic-timeout, the-turnaround-time]
fails_as: [catastrophizing]
source: seed/decision-science
---

**Imports** — assume the effort has already failed; now narrate *why*. Surfaces risks that optimism hides.

**Problem** — plans are evaluated in their best-case framing, so failure modes go unspoken until they happen.

**Fire when** — at the decision point, before locking a plan or merging a change.

**Invoke** — "Run a premortem: it's three months from now and this failed badly. Write the story of how — the specific failure modes, in order of likelihood."

**Example** — Before a migration: "the premortem says the backfill silently dropped rows under load" → add a row-count assertion before shipping.

**Antipattern** — trivial, reversible changes. Reserve for decisions with real blast radius.

**Related** — [[inversion]] · [[iatrogenic]] · [[blast-radius]]
