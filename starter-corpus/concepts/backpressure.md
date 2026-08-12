---
id: backpressure
term: backpressure
aka: [flow control, shed load, slow the producer, overload protection, throttle intake]
lever: method
frontiers: [feedback-and-self-reference, scarce-resource-allocation]
origin: distributed systems / reactive streams
lang: en
power: 5
non_substitutable: 5
freshness: fresh
status: candidate
domains: [queuing, flow-control, reliability]
triggers:
  - producer is faster than the consumer can process
  - queue / buffer keeps growing with no ceiling
  - one stage in a pipeline can't keep up with upstream
pairs_with: [loss-as-signal, credit-based-flow-control, drum-buffer-rope, congestion-collapse, adaptive-throttling]
opposes: [the-buffer-reservoir]
isomorphs: [brittle-vs-ductile, graceful-degradation, holding-pattern, load-shedding, metering-at-the-source, random-early-detection, sacrificial-relief, the-86]
source: harvest/nurkiewicz.com
---

**Imports** — When a consumer can't keep up, propagate 'slow down' upstream so producers throttle to consumer capacity instead of overflowing a buffer

**Problem** — A fast producer feeding a slow consumer silently fills buffers until they overflow (crash) or grow unbounded (latency explodes) — the failure is hidden until it's catastrophic

**Fire when**
- producer is faster than the consumer can process
- queue / buffer keeps growing with no ceiling
- one stage in a pipeline can't keep up with upstream

**Invoke** — "Apply backpressure: instead of buffering, make the slow consumer signal capacity upstream so the producer throttles to the consumer's actual processing rate."

**Example** — Sync fan-out: if a third-party import stage is slow, a bounded queue with backpressure pauses the fetch stage rather than queuing thousands of records in memory.

**Related** — [[loss-as-signal]] · [[credit-based-flow-control]] · [[drum-buffer-rope]]
