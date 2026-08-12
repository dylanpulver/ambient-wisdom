#!/usr/bin/env node
// Stop hook: auto-verdict judge — closes the fire→verdict gap in the empirical loop.
// At turn end, a cheap headless model judges whether each object that FIRED during the turn
// actually changed the response's APPROACH (hit), was apt-but-inert (meh), or played no role (miss),
// and appends the verdicts (tagged judge:"auto") to the corpus's usage-log.jsonl.
//
// Design constraints:
//   - BEHAVIOR CHANGE, not aptness: default-miss framing; a hit requires verbatim evidence from the
//     response AND a counterfactual ("would the response have differed without it?").
//   - Decoy control: every judged batch includes one known-irrelevant object. Decoy scored "hit"
//     (or left unjudged) => the whole batch is discarded and a miscalibration row lands in
//     eval/judge-calibration.jsonl. A judge that never says miss is vacuous; the decoy proves it can.
//   - Shadow mode: auto verdicts are tagged judge:"auto" and weighted weaker than human verdicts in
//     learning-loop.mjs (3 clean auto-hits ≈ 1 human hit); the loop never auto-demotes.
//   - Claim-before-judge: a pending calibration row is written BEFORE the judge call and doubles as
//     the judged-marker — one judge run per context, ever. No duplicate verdicts from racing
//     turn-children, no retry storms quoting a later turn's response as evidence.
//   - Cheap + uncontaminated: judge runs `claude -p --model haiku --settings '{"disableAllHooks":
//     true}'` (hooks off: no ambient-injection recursion, no Stop-hook noise) and only when this
//     turn actually had fires. (NOT --bare — bare skips keychain/OAuth auth.)
//
// Modes:
//   (no args)              Stop-hook entry: reads hook JSON on stdin, respawns itself detached with
//                          --run <transcript_path> and exits immediately (zero turn-end latency).
//   --run <transcript>     do the work (detached child).
//   --sync <transcript>    same, inline (tests).
// Env: AMBIENT_WISDOM_OFF=1 disables; AMBIENT_CORPUS overrides the corpus dir (see engine/corpus.mjs);
// JUDGE_CMD overrides the judge command (tests; receives the judge prompt on stdin, must print the
// JSON verdict array).
import { readFileSync, appendFileSync, mkdirSync } from "node:fs";
import { spawn, execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { corpusDir } from "../engine/corpus.mjs";

const root = corpusDir();
const MAX_RESPONSE_CHARS = 6000, MAX_PROMPT_CHARS = 1500, MAX_EVIDENCE = 140;
const LOG_TAIL_LINES = 800; // fires for this turn are always in the recent tail

// ---------- mode dispatch ----------
const [, , flag, arg] = process.argv;
if (!flag) {
  // Stop-hook entry. Never block the turn: parse stdin, respawn detached, exit 0.
  if (process.env.AMBIENT_WISDOM_OFF) process.exit(0);
  let payload = {};
  try { payload = JSON.parse(readFileSync(0, "utf8")); } catch { process.exit(0); }
  if (payload.stop_hook_active || !payload.transcript_path) process.exit(0);
  spawn(process.execPath, [fileURLToPath(import.meta.url), "--run", payload.transcript_path],
    { detached: true, stdio: "ignore" }).unref();
  process.exit(0);
}
if (flag !== "--run" && flag !== "--sync") { console.error("usage: auto-verdict.mjs [--run|--sync] <transcript.jsonl>"); process.exit(2); }

try { main(arg); } catch (e) { if (flag === "--sync") { console.error(e); process.exit(1); } /* detached: die quietly */ }

function main(transcriptPath) {
  // ---------- 1. recent fires — their context keys identify judgeable prompts ----------
  const tail = (f) => {
    try { return readFileSync(f, "utf8").trim().split("\n").slice(-LOG_TAIL_LINES).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); }
    catch { return []; }
  };
  const log = join(root, "usage-log.jsonl");
  const calLog = join(root, "eval", "judge-calibration.jsonl");
  const logRows = tail(log);
  const fireCtxs = new Set(), judgedCtxs = new Set();
  for (const r of logRows) {
    if (r.verdict === "fire" && r.context?.startsWith("hook:")) fireCtxs.add(r.context);
    if (r.judge === "auto") judgedCtxs.add(r.context);
  }
  // every calibration row (including pre-judge claims) marks its ctx judged — one judge run per ctx, ever
  for (const r of tail(calLog)) if (r.context) judgedCtxs.add(r.context);
  if (!fireCtxs.size) return;

  // ---------- 2. find the turn's real user prompt: the last user entry whose 80-char key matches a
  // fire row (skill/command expansions and tool results also land as user entries — keying off the
  // fire log is what tells the genuine prompt apart) ----------
  const entries = readFileSync(transcriptPath, "utf8").trim().split("\n")
    .map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const textOf = (m) => {
    const c = m?.message?.content;
    if (typeof c === "string") return c;
    if (Array.isArray(c)) return c.filter((b) => b.type === "text").map((b) => b.text).join("\n");
    return "";
  };
  const keyOf = (t) => "hook:" + t.replace(/\s+/g, " ").trim().slice(0, 80);
  let ui = -1, ctx = "";
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i];
    if (e.type !== "user" || e.isMeta) continue;
    const t = textOf(e);
    if (!t) continue;
    const k = keyOf(t);
    if (fireCtxs.has(k)) { ui = i; ctx = k; break; }
  }
  if (ui < 0 || judgedCtxs.has(ctx)) return; // no fires for this turn, or already judged
  const prompt = textOf(entries[ui]);
  // response window = this turn only: stop at the next fire-matching user prompt (non-firing prompts
  // don't bound it — any looser break would truncate at mid-turn skill/notification entries), so a
  // delayed judge run can't quote a later firing turn's text as evidence for this turn's objects
  let uend = entries.length;
  for (let i = ui + 1; i < entries.length; i++) {
    const e = entries[i];
    if (e.type === "user" && !e.isMeta && fireCtxs.has(keyOf(textOf(e) || ""))) { uend = i; break; }
  }
  const response = entries.slice(ui + 1, uend).filter((e) => e.type === "assistant").map(textOf).filter(Boolean).join("\n");
  if (!response) return;

  const fired = [];
  const seen = new Set();
  for (const r of logRows) if (r.verdict === "fire" && r.context === ctx && !seen.has(r.term_id)) { seen.add(r.term_id); fired.push({ id: r.term_id, type: r.type }); }
  if (!fired.length) return;

  // ---------- 3. resolve each fired object's content (label + invoke line) ----------
  const jsonl = (f) => { try { return readFileSync(join(root, f), "utf8").trim().split("\n").map((l) => JSON.parse(l)); } catch { return []; } };
  const concepts = jsonl("index.jsonl");
  const content = new Map(concepts.map((r) => [r.id, { label: r.term, line: r.invoke || r.summary || "" }]));
  const CATALOGS = [
    ["framings.jsonl", (r) => [r.name, r.directive]],
    ["questions.jsonl", (r) => [r.question, "asks open: " + (r.cracks || "")]],
    ["protocols.jsonl", (r) => [r.name, r.does]],
    ["diagnostics.jsonl", (r) => [r.observe, "suspect: " + (r.suspect || "")]],
    ["exemplars.jsonl", (r) => [r.name, r.lesson]],
  ];
  for (const [f, pick] of CATALOGS) for (const r of jsonl(f)) if (!content.has(r.id)) { const [label, line] = pick(r); content.set(r.id, { label: label || r.id, line: line || "" }); }
  const contentOf = (o) => content.get(o.id) || { label: o.id, line: "" };

  // ---------- 4. decoy: a concept with zero content-token overlap with the prompt ----------
  const tok = (s) => new Set((s || "").toLowerCase().match(/[a-z][a-z'-]+/g) || []);
  const ptoks = tok(prompt);
  const overlap = (r) => { let n = 0; for (const t of tok([r.term, r.summary, (r.triggers || []).join(" ")].join(" "))) if (ptoks.has(t)) n++; return n; };
  const firedIds = new Set(fired.map((o) => o.id));
  let decoy = null, best = Infinity;
  for (let i = 0; i < 40 && concepts.length; i++) {
    const r = concepts[Math.floor(Math.random() * concepts.length)];
    if (!r?.id || firedIds.has(r.id)) continue;
    const ov = overlap(r);
    if (ov < best) { best = ov; decoy = r; }
    if (ov === 0) break;
  }
  if (!decoy) return;

  // ---------- 5. judge prompt (default-miss, evidence-required, counterfactual) ----------
  const batch = [...fired.map((o) => ({ ...o, ...contentOf(o) })), { decoy: true, id: decoy.id, label: decoy.term, line: decoy.invoke || decoy.summary || "" }];
  for (let i = batch.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [batch[i], batch[j]] = [batch[j], batch[i]]; }
  const judgePrompt = [
    "You audit whether advisory 'thinking tools' injected into an AI assistant's context actually changed its response.",
    "Be skeptical by default: most surfaced tools are plausible but INERT — the response would have been identical without them. Expect most verdicts to be miss or meh.",
    "",
    "USER PROMPT (truncated):", prompt.slice(0, MAX_PROMPT_CHARS), "",
    "ASSISTANT RESPONSE (truncated):", response.slice(0, MAX_RESPONSE_CHARS), "",
    "CANDIDATE TOOLS:",
    ...batch.map((o, i) => `[${i + 1}] ${o.label}: ${String(o.line).slice(0, 200)}`),
    "",
    "For EACH tool, answer the counterfactual: would the response's APPROACH have differed had this tool not been present?",
    "- \"hit\": the response visibly runs this tool's specific schema (not mere topic overlap), AND it plausibly wouldn't have without it. Requires evidence: a verbatim quote (<=15 words) from the RESPONSE showing the schema in action.",
    "- \"meh\": apt or mentioned, but the approach would have been the same anyway.",
    "- \"miss\": played no role in the response.",
    "Reply with ONLY a JSON array, one object per tool, no prose:",
    '[{"n":1,"verdict":"miss","evidence":""}, ...]',
  ].join("\n");

  // ---------- 6. run the judge (JUDGE_CMD stubs it in tests) ----------
  // Claim the ctx BEFORE judging: this row is what marks it judged (step 1 reads it back), so a crash,
  // unparseable output, or discarded batch never triggers a re-judge against a later, wrong response.
  const date = new Date().toISOString().slice(0, 10);
  try { mkdirSync(join(root, "eval"), { recursive: true }); } catch { /* exists */ }
  appendFileSync(calLog, JSON.stringify({ ts: date, context: ctx, decoy_id: decoy.id, decoy_verdict: "pending", batch: fired.length }) + "\n");
  const env = { ...process.env, AMBIENT_WISDOM_OFF: "1" };
  const out = process.env.JUDGE_CMD
    ? execFileSync("sh", ["-c", process.env.JUDGE_CMD], { input: judgePrompt, env, encoding: "utf8" })
    : execFileSync("claude", ["-p", "--model", "haiku", "--settings", '{"disableAllHooks": true}'], { input: judgePrompt, env, encoding: "utf8", timeout: 120000 });
  const m = out.match(/\[[\s\S]*\]/);
  if (!m) return;
  const verdicts = new Map();
  for (const v of JSON.parse(m[0])) {
    const o = batch[(v.n || 0) - 1];
    if (o && ["hit", "meh", "miss"].includes(v.verdict)) verdicts.set(o, { verdict: v.verdict, evidence: String(v.evidence || "").slice(0, MAX_EVIDENCE) });
  }
  if (!verdicts.size) return;

  // ---------- 7. decoy gate, then append verdicts (shadow-tagged judge:"auto") ----------
  const decoyObj = batch.find((o) => o.decoy);
  const decoyVerdict = verdicts.get(decoyObj)?.verdict || "unjudged";
  // the decoy must be explicitly scored non-hit: "hit" = flattering judge, "unjudged" = the one
  // calibration probe went unanswered — either way the batch is untrustworthy, discard it.
  const calRow = { ts: date, context: ctx, decoy_id: decoy.id, decoy_verdict: decoyVerdict, batch: fired.length, ok: decoyVerdict !== "hit" && decoyVerdict !== "unjudged" };
  appendFileSync(calLog, JSON.stringify(calRow) + "\n");
  if (!calRow.ok) return; // judge miscalibrated on this batch — discard, never write flattering verdicts

  const rows = [];
  for (const [o, v] of verdicts) if (!o.decoy) rows.push({ ts: date, term_id: o.id, type: o.type, context: ctx, verdict: v.verdict, note: v.evidence, judge: "auto" });
  if (rows.length) appendFileSync(log, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  if (flag === "--sync") console.log(`judged ${rows.length} objects (decoy ${decoyVerdict})`);
}
