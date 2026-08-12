---
id: binary-search-debug
name: "Bisect to the cause"
kind: protocol
pairs_with: [divide-and-conquer, the-smoking-gun, trace-the-data]
---

**Does** — Find a bug's cause by repeatedly halving the search space — eliminate half the possibilities with each test

**Run it**
- Find a known-good state and a known-bad state (a commit, an input, a config)
- Test the midpoint between them
- If the midpoint is good, the cause is in the second half; if bad, the first half
- Repeat — halving each time — until you've isolated the single change/line/input that flips it

**Use when** — a regression or bug somewhere in a large space (many commits, a big input, a long config)

**Why it works** — halving the space each test reaches the cause in log(n) steps instead of n — it converts an overwhelming search into a handful of decisive tests

**Related** — [[divide-and-conquer]] · [[the-smoking-gun]] · [[trace-the-data]]
