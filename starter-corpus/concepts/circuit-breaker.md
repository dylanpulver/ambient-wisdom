---
id: circuit-breaker
term: circuit breaker
aka: [stop calling the failing thing, trip the breaker, stop hammering the dependency, fail fast on outage, open the circuit]
lever: method
frontiers: [feedback-and-self-reference, stress-and-antifragility]
origin: reliability engineering (Nygard)
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [reliability, distributed-systems, ops]
triggers:
  - a downstream dependency that's failing or slow
  - retries piling load onto something already down
  - a failure cascading because callers keep waiting on it
pairs_with: [backpressure, bulkhead, congestion-collapse, retry-budget]
opposes: [exponential-backoff]
isomorphs: [andon, blue-green-deployment, dead-letter-queue, defense-in-depth, disease-tolerance, error-management-vs-avoidance, graceful-degradation, indicators-and-warnings, jidoka, sacrificial-relief, the-off-ramp, the-outlet, the-quick-release, the-red-flag, the-tripwire]
source: reliability
---

**Imports** — When a dependency is failing, STOP calling it for a while (open the circuit) — fail fast locally instead of piling requests onto something already down, then periodically test if it's recovered before resuming. Protects both you (no waiting on dead calls) and it (no added load while down).

**Problem** — A failing dependency is hammered with retries that make its recovery harder and pile up latency/resources on the caller; without a breaker, one downstream failure cascades into the whole system hanging on dead calls.

**Fire when**
- a downstream dependency that's failing or slow
- retries piling load onto something already down
- a failure cascading because callers keep waiting on it

**Invoke** — "Add a circuit breaker: when a dependency is failing, STOP calling it (open the circuit) and fail fast locally — don't pile retries onto something that's down. Periodically half-open to test recovery before resuming."

**Example** — When the payment service starts timing out, trip the circuit breaker — return a fast error instead of hanging every request on it, and stop adding load so it can recover; half-open to retest.

**Related** — [[backpressure]] · [[bulkhead]] · [[congestion-collapse]]
