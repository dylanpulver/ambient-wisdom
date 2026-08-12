---
id: differential-diagnosis
term: differential diagnosis
aka: [enumerate and eliminate, rule out causes, candidate causes, narrow down the cause]
lever: method
frontiers: [causation-and-attribution]
origin: medicine
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: proven
domains: [debugging, incident-response, root-cause]
triggers:
  - multiple possible causes
  - ambiguous or intermittent failure
  - symptom with unclear root
pairs_with: [triangulate, ablation, ceteris-paribus]
opposes: [coup-doeil, the-aunt-minnie, the-clinical-gestalt]
isomorphs: [common-cause-vs-special-cause, epidemic-curve, likelihood-ratio, minimal-pair, self-organized-criticality, shibboleth, the-deadly-lookalike, the-distinguishing-feature]
source: seed/medicine
---

**Imports** — enumerate *every* plausible cause that fits the symptoms, then eliminate them with the cheapest discriminating test.

**Problem** — latching onto the first plausible cause and shipping a fix that doesn't hold.

**Fire when** — a failure has several candidate roots and you're tempted to guess.

**Invoke** — "Do a differential diagnosis of this failure: list every cause consistent with the symptoms, then design the single cheapest test that discriminates between the top candidates."

**Example** — Intermittent sync failure → `{IP reputation, session expiry, race condition, upstream rate-limit}` → run the one probe that splits them fastest instead of patching the first guess.

**Antipattern** — a single obvious cause. Don't ceremony-ize a one-liner.

**Related** — [[triangulate]] · [[ablation]] · [[ceteris-paribus]]
