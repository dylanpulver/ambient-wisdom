---
id: brittle-vs-ductile
term: brittle vs ductile failure
lever: schema-import
frontiers: [stress-and-antifragility, hidden-state-and-observability]
origin: materials science
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [reliability, systems, design]
triggers:
  - a system that fails suddenly and completely with no warning
  - choosing between graceful degradation and sudden collapse
  - wanting failure to signal and degrade rather than snap
pairs_with: [the-crash, backpressure, defense-in-depth]
opposes: [jidoka]
isomorphs: [backpressure, graceful-degradation, random-early-detection, sacrificial-relief]
source: materials
---

**Imports** — Two failure modes: DUCTILE materials deform visibly and slowly before breaking (you get warning, and partial function); BRITTLE ones snap suddenly with no warning at full load. Ductile failure is safer because it signals; brittle failure is catastrophic because it's instant. Design for ductile (graceful, warned) over brittle (sudden, total).

**Problem** — Systems are designed for strength without choosing the failure MODE, so they fail brittle — suddenly, completely, with no warning; ductile design (bend before break, degrade gracefully, signal distress) is safer even at the same strength, because the warning and partial function buy recovery time.

**Fire when**
- a system that fails suddenly and completely with no warning
- choosing between graceful degradation and sudden collapse
- wanting failure to signal and degrade rather than snap

**Invoke** — "Design for ductile, not brittle failure: ductile bends visibly and degrades gracefully (warning + partial function); brittle snaps suddenly at full load with no warning. Same strength, but ductile is far safer — make it bend and signal before it breaks, not collapse instantly."

**Example** — A service that sheds load and degrades gracefully under stress fails ductile (warned, partial function); one that runs full-speed then suddenly falls over fails brittle (no warning, total). Design for the bend, not the snap.

**Related** — [[the-crash]] · [[backpressure]] · [[defense-in-depth]]
