---
id: hidden-state-and-observability
title: Hidden state & observability
kind: frontier-playbook
resident_count: 91
---

# Frontier: Hidden state & observability

## The shape
The thing you care about isn't directly visible; you infer it from signals. The gap between the true state and what you can see is where bugs and surprises live.

## You're in it when
- You can't see what's actually happening
- Debugging blind
- 'Why is it doing that?'
- The dashboard looks fine but something's wrong

## Canonical sequence
1. **[[observability]]** — Ask whether you can infer internal state from the outputs you already emit
2. **[[objective-baseline-triangulation]]** — Take multiple independent reads — no single signal is the state
3. **[[andon]]** — Make the problem surface loudly the moment it appears, don't let it hide
4. **[[map-territory]]** — Remember the signal is a proxy; instrument the gap, don't trust the proxy

## Resident concepts
[[aji]] · [[andon]] · [[common-ground]] · [[coordinated-omission]] · [[dark-knowledge]] · [[false-shuffle]] · [[indirect-prompt-injection]] · [[invariant]] · [[map-territory]] · [[metastability]] · [[metis]] · [[misdirection]]
