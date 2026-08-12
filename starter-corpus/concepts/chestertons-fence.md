---
id: chestertons-fence
term: Chesterton's fence
aka: [dont remove what you dont understand, why does this exist, legacy reason, remove this old code]
lever: stance
frontiers: [restraint-and-non-action, legacy-and-time-layers]
origin: G.K. Chesterton
lang: en
power: 5
non_substitutable: 5
freshness: fresh
status: proven
domains: [refactor, deletion, decision]
triggers:
  - about to remove something you don't understand
  - "this looks pointless, delete it"
  - reforming a system whose reasons are unclear
pairs_with: [load-bearing, first-principles, archaeology]
opposes: [anti-pattern, autolysis, creative-destruction, first-principles, maslaha, via-negativa, when-in-doubt-throw-it-out]
isomorphs: [archaeology, key-assumptions-check, lindy-effect, load-bearing, presupposition, the-empty-stomach]
source: seed/philosophy
fails_as: [status-quo-bias]
---

**Imports** — don't remove a fence until you know why it was put there. The reason being non-obvious to you is not evidence there isn't one.

**Problem** — code/config/process that looks pointless gets deleted, and the original (still-valid) reason resurfaces as an incident.

**Fire when** — you're about to remove something whose purpose you can't immediately explain.

**Invoke** — "Apply Chesterton's fence: before removing this, reconstruct *why* it was added. Only delete once you can state the original reason and show it no longer holds."

**Example** — A "redundant" null check → git-blame → added for a real null path that still exists → keep it.

**Antipattern** — when you genuinely *do* understand the reason and it's obsolete. Then delete freely.

**Related** — [[load-bearing]] · [[first-principles]] · [[archaeology]]
