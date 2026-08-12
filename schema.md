# Ambient-Wisdom Corpus — Schema

A corpus of **power concepts**: words/phrases that, when dropped into a prompt, import a
whole reasoning schema in one token. Each concept is one Markdown note. Frontmatter holds the
**queryable facets** (what Claude matches on); the body holds the **teaching** (what Claude learns from).

## Frontmatter spec

```yaml
---
id: differential-diagnosis        # stable kebab-case slug = filename
term: differential diagnosis      # the word/phrase as you'd say it
aka: [workup, rule-out]           # OPTIONAL: synonyms/aliases — indexed so retrieval finds them
lever: method                     # which mechanism it pulls (see taxonomy)
frontiers: [causation-and-attribution, uncertainty-and-evidence]  # 1-3 cross-cutting problem-shapes (see frontiers.md)
origin: medicine                  # source discipline
lang: en                          # source language (ISO-ish; flags cross-language vein)
power: 5                          # 1-5, see rubric
non_substitutable: 4              # 1-5: how hard to say in plain English
freshness: fresh                  # fresh | common | worn (worn = saturated, losing edge)
status: proven                    # seed | candidate | proven | retired
domains: [debugging, incident-response]   # task types it fits (facet filter)
triggers:                         # fire-when phrases — PRIMARY match key
  - multiple possible causes
  - ambiguous intermittent failure
pairs_with: [triangulate, ablation]       # composes well with (ids)
source: seed/medicine             # where it was harvested
---
```

## Lever taxonomy (the *kinds* of power)

| lever | what it moves |
|---|---|
| `method` | imports a whole procedure/algorithm (differential-diagnosis, premortem) |
| `schema-import` | imports a reasoning structure from another field via metaphor (anatomy, blast-radius) |
| `stance` | sets who the model *is* / its posture (gemba, aporia, red-team) |
| `register` | pulls into a corpus/community and its standards (first-principles, threat-model) |
| `audience` | sets the implicit rubric via a reader (explain-to-a-12-year-old) |
| `quality-bar` | raises the threshold (exhaustive, adversarial, production-grade) |
| `stopping-condition` | redefines "done" (until-it-goes-dry, leave-nothing-unexplained) |

## Power rubric (why a concept earns / keeps its slot)

Power = **measured shift in output**, in a quality-positive direction. Predictors:

1. **Schema density** — structure imported per token. `anatomy` imports a biology; `good` imports nothing.
2. **Reorganization** — changes the *shape* of the work, not just the tone. Shape > tone.
3. **Non-substitutability** — no plain-English one-word equivalent. (Why other languages win.)
4. **Reliability** — lands the same region every time.
5. **Compression** — length of the instruction it replaces.
6. **Freshness** — over-trained phrases wear flat. Retire as they saturate.

`power` score, rough: **5** = imports a full method/stance, reorganizes the whole approach ·
**4** = strong lens, non-substitutable · **3** = useful nudge · **2** = mild · **1** = cut it.

## Body sections (consistent so notes teach the same way)

- **Imports** — one line: the schema it brings
- **Problem** — the pain it addresses
- **Fire when** — the situations to reach for it
- **Invoke** — a paste-ready phrasing
- **Example** — one concrete use
- **Antipattern** — when NOT to use it
- **Related** — `[[wikilinks]]` to kin concepts (this is the graph)

## Lifecycle

`candidate` (harvested, rubric-passed, untested) → `proven` (a real use logged a hit) →
`retired` (saturated or superseded). The corpus grows big in candidates; retrieval filters to
high-`power` + pertinent + `proven`. **The schema is what makes "big" safe.**

## Overlap policy (don't just drop)

When a harvested concept overlaps one already seeded, classify before discarding — three cases:

1. **True synonym** — same idea, same field, no new trigger or framing (genchi-genbutsu = gemba;
   prospective-hindsight ≈ premortem). Fold it into the existing note's `aka` (so retrieval still
   finds the alias). No new note.
2. **Complement** — same underlying shape but a *different discipline, framing, or trigger-set*
   (barbell-strategy [Taleb/finance] ↔ polarization [poker]; metis ↔ techne). **Keep both, wire
   with `pairs_with`/`[[links]]`.** Two vocabularies = two ways in; you reach for whichever lands.
3. **Supersede** — the new term is strictly clearer/stronger. Keep new, `status: retired` the old.

Default to **keep + link**, not drop. A second framing of one idea is usually worth more than the
slot it costs — that's the whole non-substitutability thesis. Only true synonyms get folded away.
