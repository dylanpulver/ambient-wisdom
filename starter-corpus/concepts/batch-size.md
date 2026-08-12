---
id: batch-size
term: batch size
aka: [small batches cut queue time, accelerate feedback, and shrink risk per release, large batches inflate latency, hide errors, and raise the cost of being wrong, reducing batch size is the cheapest lever on flow, ship small and often, not big and rarely]
lever: method
frontiers: [timing-and-tempo, prioritization-and-leverage]
origin: lean / product-dev flow (Reinertsen)
lang: en
power: 5
non_substitutable: 5
freshness: fresh
status: candidate
domains: [flow, delivery, operations]
triggers:
  - work moving in large infrequent batches
  - long feedback loops and high cost-of-error per release
  - queues and delays you could cut by shrinking the unit of work
pairs_with: [littles-law, backpressure, theory-of-constraints]
source: queuing-OR
---

**Imports** — Batch size is one of the most powerful and underused levers on flow: SMALL batches reduce queue time and cycle time, accelerate feedback (you learn from each small release fast), lower the risk and cost of any single batch being wrong, and smooth flow; LARGE batches inflate latency, delay and obscure feedback, raise the blast radius of errors, and create lumpy load. Reducing batch size improves nearly every flow metric at once, usually at low cost — yet the instinct is to batch up 'for efficiency,' which trades cheap transaction costs for expensive delay and risk.

**Problem** — The instinct is to batch work up to amortize per-batch overhead ('do it all at once for efficiency'), but large batches inflate cycle time, delay the feedback that would catch errors, and make every release riskier and lumpier; the holding cost and risk of big batches usually dwarf the transaction-cost saving, so batching for apparent efficiency quietly destroys flow.

**Fire when**
- work moving in large infrequent batches
- long feedback loops and high cost-of-error per release
- queues and delays you could cut by shrinking the unit of work

**Invoke** — "Shrink the batch size: is work moving in large infrequent batches when smaller, more frequent ones would cut queue time, speed feedback, and lower the risk per release? Reducing batch size improves almost every flow metric at once and is usually cheap — resist batching 'for efficiency,' because the delay and risk it adds typically dwarf the per-batch overhead it saves."

**Example** — Shipping small PRs continuously instead of a giant quarterly release; smaller order/production runs to cut inventory and lead time; breaking a big migration into incremental steps for faster feedback and lower blast radius.

**Related** — [[littles-law]] · [[backpressure]] · [[theory-of-constraints]]
