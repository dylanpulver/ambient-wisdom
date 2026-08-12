---
id: critical-path
term: the critical path
aka: [the longest dependency chain sets the minimum duration, only speeding the critical path shortens the project, the binding sequence that determines the floor, tasks with zero slack, the chain that gates the finish]
lever: schema-import
frontiers: [scarce-resource-allocation, timing-and-tempo]
origin: project-management
lang: en
power: 5
non_substitutable: 4
freshness: fresh
status: candidate
domains: [project, planning, optimization]
triggers:
  - trying to shorten a project/timeline with many dependent tasks
  - speeding up tasks that may not be on the binding chain
  - finding what actually gates the finish date
pairs_with: [theory-of-constraints, littles-law, drum-buffer-rope]
opposes: [kaizen]
isomorphs: [amdahls-law, drum-buffer-rope, five-focusing-steps, littles-law, theory-of-constraints]
source: project-management
---

**Imports** — In a project of interdependent tasks, the CRITICAL PATH is the longest chain of dependent steps — and its length sets the minimum possible duration of the whole project. Speeding up any task NOT on the critical path does nothing to the finish date (it just creates more slack); only shortening the critical path moves the deadline. The schema is theory-of-constraints applied to TIME: a sequence of dependencies has one binding chain that governs the whole, and effort spent off it is wasted on the schedule. So find the critical path first, focus all schedule-compression there, and re-find it after each change (shortening it can make a different chain critical).

**Problem** — Teams try to speed up a project by optimizing whatever task is visible or easy, ignoring that only the critical path (the longest dependency chain) governs the finish date — so effort poured into non-critical tasks builds slack while the deadline doesn't move.

**Fire when**
- trying to shorten a project/timeline with many dependent tasks
- speeding up tasks that may not be on the binding chain
- finding what actually gates the finish date

**Invoke** — "Find the critical path: the longest chain of dependent tasks sets the minimum duration — only compressing IT moves the deadline; speeding anything off it just makes slack. Focus schedule-effort on the critical path, and re-find it after each change (it can shift)."

**Example** — To hit the launch date, the team optimizes the parts they understand — but those aren't the critical path (the gated integration is), so the date doesn't budge. Compress the binding chain, not the convenient tasks.

**Related** — [[theory-of-constraints]] · [[littles-law]] · [[drum-buffer-rope]]
