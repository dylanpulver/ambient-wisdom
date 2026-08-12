---
id: debug-the-impossible
title: A bug that won't reproduce or defies logic
when: Something works in one environment and fails in another, can't be reproduced, or seems to violate how the system should behave.
frontiers: [causation-and-attribution, hidden-state-and-observability, uncertainty-and-evidence]
concepts: [differential-diagnosis, works-on-my-machine, clean-room-reproduction, minimal-pair, binary-search-debug, trace-the-data, exculpatory-evidence]
---

# Play: debug-the-impossible

"Impossible" bugs are a failure of isolation, not of logic. The whole game is reducing the difference between works and breaks to one variable.

1. **[[differential-diagnosis]]** — Enumerate ALL causes first, ranked by likelihood × danger — don't anchor on the first plausible one. The rare-but-lethal cause stays on the list until ruled out.

2. **[[works-on-my-machine]]** — If it works here and fails there with identical code, suspect an undeclared environmental dependency: config, version, locale, data shape, timing. The code isn't the variable — the environment is.

3. **[[clean-room-reproduction]]** — Reproduce it in a controlled, minimal environment. Until you can make it fail on demand, you're guessing; a reliable repro is the bug half-solved.

4. **[[minimal-pair]]** — Reduce works-vs-breaks to exactly ONE difference. If your two cases differ in data AND scale AND config, the comparison proves nothing — hold two fixed, vary one, until a single variable flips the outcome.

5. **[[binary-search-debug]]** — Bisect the space. Halve the suspect surface (commits, inputs, components) each step instead of reading linearly — log(n) beats n.

6. **[[trace-the-data]]** — Follow the actual values through the system, not the values you assume. The bug is usually where the real data diverges from your mental model.

7. **[[exculpatory-evidence]]** — Actively rule causes OUT, don't just hunt for confirmation. Go find what *exonerates* each suspect; the cause is what survives elimination.

**Stack:** enumerate causes → suspect the environment → reproduce clean → isolate by minimal pair → bisect → trace the real data → rule out until one survives.
