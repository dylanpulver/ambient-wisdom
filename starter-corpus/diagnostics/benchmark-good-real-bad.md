---
id: benchmark-good-real-bad
kind: diagnostic
pairs_with: [twymans-law, lead-time-variability, mcnamara-fallacy, what-am-i-not-measuring]
---

**Observe** — performance is great in the benchmark but bad in real-world use

**Suspect** — the benchmark doesn't represent the real workload — it's measuring the wrong distribution

**Confirm** — compare the benchmark's input distribution to production traffic; the gap is the lie

**Use when** — an optimization that looked great in testing but didn't help in prod

**Related** — [[twymans-law]] · [[lead-time-variability]] · [[mcnamara-fallacy]] · [[what-am-i-not-measuring]]
