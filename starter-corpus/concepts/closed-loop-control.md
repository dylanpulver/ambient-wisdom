---
id: closed-loop-control
term: closed-loop (feedback) control
aka: [feedback control, measure and correct, control loop, act on the error, open vs closed loop]
lever: schema-import
frontiers: [feedback-and-self-reference, causation-and-attribution]
origin: control theory
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [systems, agents, ops]
triggers:
  - acting on a plan without measuring the result
  - a process that drifts because nothing checks its output
  - wanting a system to hold a target despite disturbances
pairs_with: [feedback-loop, setpoint, ooda-loop, adaptive-throttling]
opposes: [feedforward, focus-on-the-throw-not-the-catch]
isomorphs: [cognitive-restructuring, homeostasis, ooda-loop, positive-transfer-of-control, standard-phraseology, taste-as-you-go]
fails_as: [overshoot-and-damping]
source: control-theory
---

**Imports** — Don't act blind on a plan (open loop); MEASURE the actual output, compare it to what you wanted, and feed the error back to drive the next correction. The loop — measure → compare → correct → repeat — is what makes a system track a target despite disturbances you didn't predict.

**Problem** — Open-loop action (run the plan, assume it worked) drifts the moment reality differs from the model — no measurement means no correction; without closing the loop on actual output, errors accumulate unseen until they're large.

**Fire when**
- acting on a plan without measuring the result
- a process that drifts because nothing checks its output
- wanting a system to hold a target despite disturbances

**Invoke** — "Close the loop: are you acting open-loop (run the plan, hope) or feeding the measured error back to correct? Add the measure→compare→correct cycle so the system tracks the target instead of drifting on an unchecked assumption."

**Example** — The agent retries on a fixed schedule regardless of whether load is clearing (open loop). Close it: measure queue depth and feed THAT back into the retry rate — correct to the actual state, not a guess.

**Related** — [[feedback-loop]] · [[setpoint]] · [[ooda-loop]]
