---
id: adaptive-throttling
term: adaptive-throttling
aka: [back off when overloaded, dynamic rate limit, slow down under load, shed load automatically, self-adjusting limit]
lever: method
frontiers: [feedback-and-self-reference, scarce-resource-allocation]
origin: distributed systems / Google SRE
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [reliability, rate-limiting, ops]
triggers:
  - retries/rejections are themselves loading the system
  - client keeps sending into a backend that is clearly refusing
  - you want the producer to back off without a central coordinator
pairs_with: [backpressure, loop-gain, retry-budget, closed-loop-control]
opposes: [the-buffer-reservoir]
isomorphs: [clonal-selection, kelly-criterion]
source: harvest/sre.google
review: unreviewed
---

**Imports** — The client, not the server, enforces the rate limit — track accepts/attempts locally and start rejecting your own requests probabilistically once the backend is clearly refusing them.

**Problem** — When a backend is overloaded and rejecting traffic, naive clients keep hammering it; the rejections themselves consume server CPU, so the act of saying 'no' becomes its own overload. The client has the cheapest place to drop the request — before it ever hits the wire.

**Fire when**
- retries/rejections are themselves loading the system
- client keeps sending into a backend that is clearly refusing
- you want the producer to back off without a central coordinator

**Invoke** — "Apply adaptive throttling: have the client track its own accept/attempt ratio and locally drop requests with probability rising as the backend rejection rate climbs — so we shed at the cheapest point instead of paying server CPU to reject."

**Example** — A sync worker fanning out API calls: once the upstream starts 429-ing, the client self-throttles based on its local accept ratio instead of retrying into the wall and amplifying the overload.

**Related** — [[backpressure]] · [[loop-gain]] · [[retry-budget]]
