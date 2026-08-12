---
id: surface-area
term: surface area
lever: schema-import
frontiers: [coupling-and-modularity, adversarial-dynamics]
origin: geometry / security
lang: en
power: 4
non_substitutable: 4
freshness: fresh
status: proven
domains: [security, api-design, simplification]
triggers:
  - minimizing exposure
  - assessing attack/API breadth
  - reducing what can go wrong
pairs_with: [poka-yoke, via-negativa]
source: seed/security
---

**Imports** — total exposed boundary. More surface = more to defend, test, and break.

**Problem** — features and endpoints accrete; each adds exposure that's never counted as a cost.

**Fire when** — designing an interface, hardening security, or trimming a sprawling API.

**Invoke** — "Map the surface area here: every entry point, input, and exposed boundary. Then which can we shrink or remove?"

**Example** — An MCP tool taking a free-form object → surface area → narrow to three typed fields → fewer failure and abuse modes.

**Antipattern** — internal, fully-trusted single-caller code where exposure is irrelevant.

**Related** — [[poka-yoke]] · [[via-negativa]]
