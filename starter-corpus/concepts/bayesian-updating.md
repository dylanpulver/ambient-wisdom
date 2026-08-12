---
id: bayesian-updating
term: Bayesian updating
aka: [update on the evidence, change your mind with data, revise the estimate as you learn, prior to posterior, weigh new evidence against the prior]
lever: method
frontiers: [uncertainty-and-evidence]
origin: probability theory (Bayes' theorem)
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [reasoning, evals, forecasting]
triggers:
  - new data arrives and you want to overhaul a conclusion
  - a positive/negative test result needs interpreting against prevalence
  - deciding how much one experiment should move a belief
pairs_with: [base-rate-neglect, conservation-of-expected-evidence, screening-off, confirmation-bias]
opposes: [credible-commitment]
isomorphs: [conservation-of-expected-evidence, probability-of-area, rope-sight, state-estimator, the-good-regulator, the-running-estimate]
source: harvest/towardsdatascience.com
---

**Imports** — Belief = prior × evidence; update proportionally to how diagnostic the new evidence is, never jumping straight to the posterior from one observation.

**Problem** — People discard their prior and overreact to fresh evidence, or cling to the prior and ignore evidence — instead of combining both in proportion to the evidence's likelihood ratio.

**Fire when**
- new data arrives and you want to overhaul a conclusion
- a positive/negative test result needs interpreting against prevalence
- deciding how much one experiment should move a belief

**Invoke** — "Treat this as a Bayesian update: name the prior, weigh the evidence by how diagnostic it actually is, and report the posterior rather than reacting to the raw signal."

**Example** — A flaky integration test passes once after a fix; update only slightly because a single pass is weak evidence given the prior failure rate.

**Related** — [[base-rate-neglect]] · [[conservation-of-expected-evidence]] · [[screening-off]]
