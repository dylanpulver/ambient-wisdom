---
id: base-rate-neglect
term: base-rate neglect
aka: [ignore the prior, ignore how common it is, forget the statistics, the base rate, one vivid story overriding the usual odds, ignoring how often it happens in general, the anecdote beats the statistics, fixating on the case and forgetting the base rate]
lever: method
frontiers: [uncertainty-and-evidence]
origin: decision science / cognitive psychology (Kahneman & Tversky)
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [forecasting, evals, reasoning]
triggers:
  - estimating likelihood from one compelling case or demo
  - a rare event made to feel common by a striking example
  - forecasting that ignores how similar past projects actually went
pairs_with: [bayesian-updating, outside-view, reference-class, regression-to-the-mean]
isomorphs: [adverse-selection, case-fatality-rate, collider-bias, false-balance, publication-bias, selection-bias, surveillance-bias, survivorship-bias]
source: harvest/towardsdatascience.com
---

**Imports** — Anchor any judgment about a specific case to the population prior first; case-specific detail only adjusts that prior, never replaces it.

**Problem** — Vivid case details hijack estimates, so you predict from the salient instance and ignore how the reference population usually behaves — producing confident, systematically wrong numbers.

**Fire when**
- estimating likelihood from one compelling case or demo
- a rare event made to feel common by a striking example
- forecasting that ignores how similar past projects actually went

**Invoke** — "Before trusting the case in front of you, state the base rate for this class and treat the specifics as an adjustment to it, not a replacement."

**Example** — A test flags a bug pattern with 99% accuracy, but if the pattern occurs in 0.1% of commits, most flags are false positives — judge the alert against the base rate, not its accuracy.

**Related** — [[bayesian-updating]] · [[outside-view]]
