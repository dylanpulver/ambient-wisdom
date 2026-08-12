---
id: passes-test-never-fails
kind: diagnostic
pairs_with: [twymans-law, goodharts-law, retrieval-practice, red-team]
---

**Observe** — a test that has never once failed across many runs and changes

**Suspect** — the test is vacuous — it doesn't actually exercise the behavior, or asserts something always true

**Confirm** — deliberately break the code it covers; if the test still passes, it was testing nothing

**Use when** — a green test suite you're not sure you can trust

**Related** — [[twymans-law]] · [[goodharts-law]] · [[retrieval-practice]] · [[red-team]]
