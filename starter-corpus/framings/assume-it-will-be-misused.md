---
id: assume-it-will-be-misused
name: Assume it will be misused
kind: framing
axis: constraint
pairs_with: [threat-model, pre-mortem-framing, confused-deputy]
---

**Directive** — "Render this assuming a careless user and a malicious one will both hit it. How does each break it, abuse it, or get hurt? Design for the worst input, not the intended one."

**Reveals** — the security holes, abuse vectors, and footguns invisible when you imagine the happy path

**Blind to** — the common-case experience — hostile framing can over-harden against rare cases and degrade the normal one

**Use when** — anything exposed to untrusted input, users, or adversaries; security and robustness review

**Related** — [[threat-model]] · [[pre-mortem-framing]] · [[confused-deputy]]
