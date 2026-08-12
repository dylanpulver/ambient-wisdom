---
id: iatrogenic
term: iatrogenic
aka: [the cure causes harm, the fix makes it worse, treatment-induced, self-inflicted by the fix]
lever: schema-import
frontiers: [causation-and-attribution]
origin: medicine
lang: en
power: 5
non_substitutable: 5
freshness: fresh
status: proven
domains: [debugging, risk, design-review]
triggers:
  - the fix might cause new harm
  - evaluating a remedy's own risk
  - intervention with side effects
pairs_with: [premortem, blast-radius, first-do-no-harm]
isomorphs: [autoimmunity, blowback, congestion-collapse, cytokine-storm, fixes-that-fail, iatrogenic-cascade, perekhitrit, reactance, the-backfire-effect, the-streisand-effect, verschlimmbessern]
source: seed/medicine
---

**Imports** — harm caused *by the treatment itself*. The cure that's worse than, or becomes, the disease.

**Problem** — fixes are judged only on whether they solve the target problem, never on the new problems they introduce. Almost no English word carries this in one token.

**Fire when** — assessing whether a fix, mitigation, or new abstraction will create its own failures.

**Invoke** — "Check for iatrogenic risk: what new problems does this fix itself introduce? Could the remedy become the next incident?"

**Example** — Adding aggressive retries to fix flakiness → iatrogenic → causes the double-push incident. The treatment was the disease.

**Antipattern** — pure, side-effect-free fixes (rare, but real).

**Related** — [[premortem]] · [[blast-radius]] · [[first-do-no-harm]]
