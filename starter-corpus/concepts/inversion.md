---
id: inversion
term: inversion
aka: [work backward, what would guarantee failure, avoid the bad rather than seek the good, flip the question]
lever: method
frontiers: [causation-and-attribution, search-and-optimization]
origin: mathematics / Charlie Munger
lang: en
power: 5
non_substitutable: 3
freshness: fresh
status: proven
domains: [planning, problem-solving, design]
triggers:
  - stuck on how to achieve a goal
  - vague success criteria
  - want to find what to avoid
pairs_with: [premortem, via-negativa, apophatic]
isomorphs: [falsifiability, premortem, scout-mindset]
source: seed/mental-models
---

**Imports** — solve the opposite. Instead of "how do I succeed?", ask "how would I *guarantee* failure?" — then avoid those.

**Problem** — the forward path is fuzzy, but the failure modes are often vivid and concrete.

**Fire when** — you're circling a hard "how do we get X" with no traction.

**Invoke** — "Invert this: list every way we could reliably *cause* the worst outcome here. Then we design to avoid each."

**Example** — "How do we keep the agent accurate?" → invert → "how would we wreck accuracy?" → contaminate eval data, skip backtests, over-constrain the prompt → guard each.

**Antipattern** — when the forward path is already clear and cheap.

**Related** — [[premortem]] · [[via-negativa]] · [[apophatic]]
