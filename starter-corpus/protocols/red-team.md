---
id: red-team
name: "Red-team it"
kind: protocol
pairs_with: [threat-model, steelman-the-opposite, assume-it-will-be-misused]
---

**Does** — Assign a person/group to actively attack the plan as an adversary would

**Run it**
- Designate a red team whose job is to make it fail (and reward them for it)
- Give them the plan, the system, or the claim
- They attack: find the exploit, the hole, the way it breaks
- The blue team must answer each finding or change the plan
- Repeat until the red team is out of attacks

**Use when** — a high-stakes plan, a security design, or a strategy that everyone on the team already agrees with

**Why it works** — an adversary motivated to break it finds what defenders motivated to ship it cannot see

**Related** — [[threat-model]] · [[steelman-the-opposite]] · [[assume-it-will-be-misused]]
