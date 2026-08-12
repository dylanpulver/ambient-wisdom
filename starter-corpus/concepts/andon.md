---
id: andon
term: andon
aka: [stop the line, pull the cord, halt on defect, stop and fix it now, empower anyone to stop, stop-the-world on a problem]
lever: method
frontiers: [hidden-state-and-observability, timing-and-tempo]
origin: Japanese; Toyota Production System (visual stop-the-line signal/cord)
lang: ja
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [reliability, incident-response, ci]
triggers:
  - someone noticed a defect but had no authority to stop the rollout
  - incidents pile up downstream instead of being caught at the source station
  - need a signal that makes a problem visible and located immediately
pairs_with: [jidoka, gemba, blast-radius, poka-yoke]
opposes: [graceful-degradation]
isomorphs: [circuit-breaker, jidoka, the-go-around-is-free, the-off-ramp]
source: harvest/kaizen.com
---

**Imports** — Any worker can pull a cord that halts the whole line and pinpoints the exact failing station, making a problem loud, located, and everyone's priority the instant it appears

**Problem** — Problems get silently absorbed and flow downstream because no individual is empowered to stop the system or knows exactly where the fault is

**Fire when**
- someone noticed a defect but had no authority to stop the rollout
- incidents pile up downstream instead of being caught at the source station
- need a signal that makes a problem visible and located immediately

**Invoke** — "Add an andon: give whoever spots the defect a cord that halts the line and points everyone at the exact failing station, instead of letting it flow downstream"

**Example** — A deploy/eval andon: any engineer who sees a regression can pull the cord to freeze the rollout, and the dashboard lights up the exact failing client/stage so the whole team converges there

**Related** — [[jidoka]] · [[gemba]] · [[blast-radius]]
