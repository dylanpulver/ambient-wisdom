---
id: cargo-cult
term: cargo cult
aka: [copying without understanding, ritual without mechanism, imitation, doing it because others do]
lever: schema-import
frontiers: [interpretation-and-framing, causation-and-attribution]
origin: anthropology / Feynman
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [engineering, process, reasoning]
triggers:
  - copying a practice, config, or ritual because a successful team does it, without knowing why it works
  - a process that mimics the form of something effective but produces none of the result
  - "we do it this way because that's how it's done"
  - adopting another company's architecture, stack, or process without their scale, context, or constraints
pairs_with: [first-principles, map-territory, goodharts-law]
opposes: [first-principles]
isomorphs: [goodharts-law, mcnamara-fallacy, penetration-vs-cosmetic, prinzipienreiter, pseudo-consensus, security-theater, superstitious-conditioning, the-watermelon-status]
failure_of: [analogical-thinking, design-from-patterns-to-details, paradigm-case-reasoning, social-proof]
source: handcrafted
---

**Imports** — Imitating the visible *form* of a successful practice while missing the causal *mechanism* that made it work — so you reproduce the ritual and none of the result. Named for islanders who built straw control-towers expecting planes to land.

**Problem** — Success gets copied as surface behavior (the standup, the framework, the folder structure) detached from the conditions that made it effective, and the copy is cargo: shaped right, functionally dead.

**Fire when**
- Copying a practice, config, or ritual because a successful team does it, without knowing why it works
- A process mimics the form of something effective but produces none of the result
- "We do it this way because that's how it's done"

**Invoke** — "Check for cargo-culting: are we reproducing the *form* of a successful practice without the *mechanism* that made it work? Name the causal step the ritual is standing in for, and verify that step is actually happening."

**Example** — Adopting microservices because a big company did, without their org scale or deploy infrastructure — you get the coordination cost and none of the independence benefit.

**Related** — [[first-principles]] · [[map-territory]] · [[goodharts-law]]
