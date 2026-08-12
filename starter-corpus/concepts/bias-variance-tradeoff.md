---
id: bias-variance-tradeoff
term: the bias-variance tradeoff
aka: [too simple underfits too complex overfits, the rigidity vs flexibility error tradeoff, minimizing one error raises the other, the sweet spot between blunt and brittle, generalization lives between underfit and overfit]
lever: schema-import
frontiers: [uncertainty-and-evidence, search-and-optimization]
origin: statistics
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [statistics, modeling, decision]
triggers:
  - a model/rule/plan that performs poorly or won't generalize
  - deciding whether to add nuance or simplify
  - something that fits the past well but fails on new cases (or vice versa)
pairs_with: [overfitting, occams-razor, two-part-code]
opposes: [occams-razor]
isomorphs: [hormesis, the-culminating-point, the-paradox-of-enrichment, therapeutic-window, universal-scalability-law]
source: statistics
---

**Imports** — A model's error decomposes into BIAS (error from being too simple — a rigid model that misses the real pattern, underfitting) and VARIANCE (error from being too complex — a flexible model that fits the noise, overfitting and failing on new data). Crucially, reducing one tends to INCREASE the other, so the best generalization sits at a sweet spot in between, not at either extreme. The schema generalizes to any rule, model, plan, or judgment: too simple/rigid and it systematically misses (bias); too complex/flexible and it chases noise and won't transfer (variance). So when something performs poorly, diagnose WHICH failure it is — underfitting (needs more nuance) or overfitting (needs more simplicity/regularization) — because the cures are opposite, and adding complexity to an overfit thing makes it worse.

**Problem** — Poor performance is met with a one-directional reflex (usually 'add more complexity/nuance'), when the failure might be the OPPOSITE — overfitting to noise — for which more complexity makes it worse; without diagnosing bias vs variance, the cure often deepens the problem.

**Fire when**
- a model/rule/plan that performs poorly or won't generalize
- deciding whether to add nuance or simplify
- something that fits the past well but fails on new cases (or vice versa)

**Invoke** — "Diagnose the bias-variance tradeoff: is this failing because it's too SIMPLE (bias, underfits, misses the pattern) or too COMPLEX (variance, overfits the noise, won't generalize)? The cures are opposite — adding nuance to an overfit thing makes it worse. Find the sweet spot, not the extreme."

**Example** — A hiring rubric that fits last year's great hires perfectly but predicts poorly (high variance, overfit) — the fix is SIMPLER criteria, not more. Diagnosing bias vs variance picks the right (opposite) cure.

**Related** — [[overfitting]] · [[occams-razor]] · [[two-part-code]]
