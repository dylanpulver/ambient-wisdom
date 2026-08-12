---
id: design-an-experiment
title: Setting up an A/B test or eval to answer a question
when: You're about to run an experiment or eval and want it to actually answer the question — not hand you a confident wrong number.
frontiers: [uncertainty-and-evidence, measurement-and-its-corruption]
concepts: [falsifiability, the-control-group, minimal-pair, statistical-power, sample-ratio-mismatch, p-hacking]
---

# Play: design-an-experiment

Design the experiment so it CAN tell you you're wrong, isolates one cause, and has the power to detect the effect — then pre-commit, so the result means something when it lands.

1. **[[falsifiability]]** — State up front what result would prove the hypothesis WRONG, and pre-register the metric and the decision. If no outcome could change your mind, you're not testing — you're confirming.

2. **[[the-control-group]]** — Make sure you're measuring against a counterfactual, not just before/after. Without a holdout that didn't get the change, you can't tell your effect from everything else that shifted.

3. **[[minimal-pair]]** — Vary exactly ONE thing between arms. If the treatment differs in several ways at once, a difference proves nothing about which one caused it.

4. **[[statistical-power]]** — Check you have enough data to DETECT a real effect before running it. An underpowered "no significant difference" means "couldn't tell," not "no effect" — size the sample to the effect you care about.

5. **[[sample-ratio-mismatch]]** — Sanity-check the assignment: if the arms aren't the size randomization should produce, the splitter is broken and every downstream number is suspect. Validate the plumbing before trusting the result.

6. **[[p-hacking]]** — Pre-commit to the analysis, and resist testing many metrics/slices and reporting the one that popped. A result found by searching is a hypothesis to confirm on fresh data, not a finding.

**Stack:** define the falsifier and pre-register → add a real control → vary one thing → power it to detect the effect → validate the split → pre-commit the analysis, don't fish.
