# ambient-wisdom

[![CI](https://github.com/dylanpulver/ambient-wisdom/actions/workflows/ci.yml/badge.svg)](https://github.com/dylanpulver/ambient-wisdom/actions/workflows/ci.yml)

**An ambient wisdom layer for Claude Code** — situation-triggered retrieval over a curated corpus
of thinking tools, with an empirical promotion loop that learns which tools actually change your
work.

## The idea

> A capable mind already contains thousands of latent reasoning procedures. You don't program
> them — you *address* them. The right word is the address.

Say `premortem` and you import a whole move (imagine it failed, work backward to why). Say
`gemba` and you go look at the actual logs instead of theorizing. Neither taught anything — each
**selected** a procedure the mind (yours, or the model's) could already run but wasn't running.

This plugin makes that automatic. A corpus of such addresses — concepts, framings, questions,
protocols, diagnostics, exemplars, plays — sits beside your work. On every substantive prompt, a
hook surfaces the few most pertinent ones as advisory context. A retrieval skill (`consider`)
does the same on demand, with the **counter-lens** (the concept that pulls the other way) so a
lookup becomes a decision. And a feedback loop watches which tools actually changed the response
— not which merely looked apt — and promotes the ones that earn it.

## What's in the box

| piece | what it does |
|---|---|
| `hooks/inject.mjs` | UserPromptSubmit hook: surfaces the top few objects for each substantive prompt (conservative — silent unless the match is strong) |
| `hooks/auto-verdict.mjs` | Stop hook: a cheap headless judge scores each fired object for **behavior change** (default-miss, evidence quote + counterfactual required, decoy-gated against flattery) and logs `hit/meh/miss` |
| `skills/consider/` | The retrieval skill: expand the query → lexical search → you filter; presents invoke lines + counter-lenses + isomorphs |
| `engine/` | Zero-dependency Node scripts: unified retrieval (`consider.mjs`), concept search (`search.mjs`, BM25F), index/catalog builders, the promotion loop (`learning-loop.mjs`), the prune report (`staleness.mjs`), a per-object dossier and an artifact reviewer |
| `starter-corpus/` | 97 curated concepts + framings/questions/protocols/diagnostics/exemplars/plays/frontiers in the documented schema — works out of the box, meant to be replaced by your own corpus |

Zero npm dependencies. Everything is plain `.mjs` + JSONL + markdown.

## Quickstart

```bash
claude plugin install /path/to/ambient-wisdom   # or add to your marketplace
```

That's it — the hooks and the `consider` skill run against the bundled starter corpus.

**Point it at your own corpus:**

```bash
export AMBIENT_CORPUS=~/my-corpus               # or:
mkdir -p ~/.config/ambient-wisdom && echo ~/my-corpus > ~/.config/ambient-wisdom/corpus
```

A corpus is just a directory in the documented shape (see `schema.md`): `concepts/*.md` notes
with YAML frontmatter, operational-type dirs (`framings/`, `questions/`, `protocols/`,
`diagnostics/`), `exemplars.jsonl`, `plays/`, `frontiers/`, and the built artifacts
(`index.jsonl` + `<type>.jsonl` catalogs — rebuild with `engine/build-index.mjs` and
`engine/build-catalogs.mjs` after editing).

Kill switch: `AMBIENT_WISDOM_OFF=1` silences both hooks without unwiring anything.

## The empirical loop

Curation by vibe doesn't scale; curation by **use** does.

1. Every surfaced object logs a weak `fire` row (automatic).
2. At turn end, the auto-verdict judge asks the only question that matters: *did the response's
   approach visibly differ because this object was present?* Hits require a verbatim evidence
   quote. Every batch contains a decoy — a known-irrelevant object — and a judge that scores the
   decoy a hit gets the whole batch discarded. Auto verdicts are shadow-tier: 3 clean auto-hits ≈
   1 human hit, and they never demote.
3. When *you* say a tool nailed it (or flopped), that's a human `hit`/`miss` — ground truth,
   outweighs everything.
4. `engine/learning-loop.mjs --apply` promotes earned `candidate` → `proven` (proven objects rank
   higher in retrieval); `engine/staleness.mjs` produces the prune-side worklist (dead weight vs.
   unreachable-but-good vs. rare-but-essential).

The corpus curates itself in the direction of what demonstrably works *for you*.

## Design principles

- **Curation, not count.** An address earns its slot by being non-substitutable (no plain-English
  word does the same job), operative (it changes what you do), transferable across domains, and
  load-bearing (delete it and the reasoning changes). A bigger scrape is strictly worse.
- **The graph is half the value.** Objects link to their counter-lens (`opposes`), their
  cross-domain twins (`isomorphs`), and their kin (`pairs_with`). Surfacing a lens without what
  pulls against it is half a tool.
- **The intelligence is on both ends.** The retriever in the middle is deliberately dumb (lexical,
  zero-dep, fast); the LLM expands the query going in and filters the candidates coming out.
- **Advisory, never coercive.** Injected context says "use only if it sharpens the approach" — and
  the verdict loop checks whether it did.

## License

MIT

---

Built by [Dylan Pulver](https://dylanpulver.com), software engineer and entrepreneur in Toronto.
