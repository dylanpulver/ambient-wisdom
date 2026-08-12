---
id: occams-razor
term: Occam's razor
aka: [simplest explanation, dont overcomplicate, fewest assumptions, the boring cause]
lever: method
frontiers: [uncertainty-and-evidence]
origin: philosophy (William of Ockham)
lang: la
power: 3
non_substitutable: 2
freshness: worn
status: candidate
domains: [debugging, modeling, reasoning]
triggers:
  - competing explanations of equal fit
  - an elaborate theory of a bug
  - choosing between models
pairs_with: [hanlons-razor, differential-diagnosis, via-negativa, two-part-code]
opposes: [bias-variance-tradeoff, dark-matter-inference]
isomorphs: [minimum-description-length, mvp, reduction, schwerpunkt, the-through-line, via-negativa]
source: philosophy
---

**Imports** — among explanations that fit the evidence equally, prefer the one with the fewest assumptions. Don't multiply entities beyond necessity.

**Problem** — elaborate explanations feel thorough and get chosen over simpler ones that fit just as well, adding untestable assumptions.

**Fire when** — you have two explanations that fit and you're drawn to the complicated one.

**Invoke** — "Apply Occam's razor: of the explanations that fit equally, which assumes the least? Start there before the elaborate one."

**Example** — "Race condition + cache bug + clock skew" vs "the config never reloaded" → Occam → test the config first.

**Antipattern** — genuinely complex systems where the simplest story is too simple. Simplicity is a tiebreaker, not proof. (`worn`: cliché — watch its edge.)

**Related** — [[hanlons-razor]] · [[differential-diagnosis]] · [[via-negativa]]
