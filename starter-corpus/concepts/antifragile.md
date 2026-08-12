---
id: antifragile
term: Antifragile
aka: [gains from disorder, stronger under stress, benefits from volatility, thrives on chaos]
lever: schema-import
frontiers: [stress-and-antifragility]
origin: Taleb / risk theory
lang: en
power: 5
non_substitutable: 5
freshness: fresh
status: candidate
domains: [resilience, design, risk]
triggers:
  - deciding how a system should respond to failures, load spikes, or chaos
  - choosing between minimizing variance vs harvesting it
  - designing retries, chaos testing, or canary/error-driven learning loops
pairs_with: [iatrogenic, blessing-in-disguise, kaizen, absorbing-barrier]
opposes: [margin-of-safety, overprotection, the-wolf-tone]
isomorphs: [asymmetric-optionality, barbell-strategy, convexity-vs-concavity, immune-memory, jensens-inequality, kintsugi, supercompensation, the-vaccine-principle]
source: harvest/ictstrategicservices.com.au
---

**Imports** — A three-way axis beyond robust: fragile loses from volatility, robust is indifferent, antifragile GAINS from stressors, disorder, and small failures.

**Problem** — Design conversations collapse 'survives shocks' and 'benefits from shocks' into one word, so systems are merely hardened instead of built to improve under load.

**Fire when**
- deciding how a system should respond to failures, load spikes, or chaos
- choosing between minimizing variance vs harvesting it
- designing retries, chaos testing, or canary/error-driven learning loops

**Invoke** — "Classify each component as fragile / robust / antifragile under this stressor, and redesign so failures feed improvement rather than just being absorbed."

**Example** — A classification eval loop is antifragile when each misclassification auto-generates a correction memory that raises future accuracy.

**Related** — [[iatrogenic]] · [[blessing-in-disguise]] · [[kaizen]]
