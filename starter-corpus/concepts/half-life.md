---
id: half-life
term: half-life
lever: schema-import
frontiers: [decay-and-maintenance]
origin: physics
lang: en
power: 4
non_substitutable: 4
freshness: fresh
status: proven
domains: [maintenance, data-quality, knowledge-management]
triggers:
  - reasoning about staleness or decay
  - how fast does this go out of date
  - rot in docs/caches/memories
pairs_with: [entropy, palimpsest]
source: seed/physics
---

**Imports** — the time for half of something to decay. Imports the idea that knowledge/data/relevance *decays at a rate*, predictably.

**Problem** — we treat facts, docs, and cached state as permanent, then act on rotted information.

**Fire when** — judging how long a piece of knowledge or data stays valid.

**Invoke** — "What's the half-life of this information? How fast does it decay, and what's the refresh policy that matches that rate?"

**Example** — A memory about a file path → short half-life (code moves) → verify before trusting. A memory about a person's role → long half-life.

**Antipattern** — genuinely immutable facts. Not everything decays.

**Related** — [[entropy]] · [[palimpsest]]
