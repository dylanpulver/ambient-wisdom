---
id: absorbing-barrier
term: absorbing-barrier
aka: [once you hit zero its over, point of no return, game over state, cant recover past this point, ruin is permanent]
lever: method
frontiers: [irreversibility-and-commitment, thresholds-and-phase-change]
origin: probability/risk (stochastic processes, ergodicity economics)
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [risk, reliability, state-machines]
triggers:
  - an outcome cannot be undone or recovered from
  - evaluating a repeated action where one bad draw is permanent
  - tempted to 'average out' a downside across future attempts
pairs_with: [risk-of-ruin, commitment-device, metastability, antifragile]
opposes: [expected-utility, kelly-criterion]
isomorphs: [critical-juncture, measure-twice-cut-once, path-dependence, point-of-no-return, risk-of-ruin, sunk-cost-fallacy, survival-trumps-optimization, the-ratchet-effect]
source: harvest/luca-dellanna.com
---

**Imports** — Some states are terminal — once hit, the process stops and no future round can average them out; mark these as hard constraints, not costs.

**Problem** — Expected-value and 'it'll average out' reasoning quietly assume you can always replay; irreversible outcomes (bankruptcy, data corruption, account ban, death) end the game before the edge materializes.

**Fire when**
- an outcome cannot be undone or recovered from
- evaluating a repeated action where one bad draw is permanent
- tempted to 'average out' a downside across future attempts

**Invoke** — "Identify any absorbing barrier in this decision — an irreversible state that ends the game. If one exists, it is a hard constraint, not a line item to net against upside; size to never touch it regardless of expected value."

**Example** — A residential-IP login retry loop with +EV per attempt still has an absorbing barrier (permanent account lockout/ban); that terminal state must be excluded by design, not justified by average success rate.

**Related** — [[risk-of-ruin]] · [[commitment-device]] · [[metastability]]
