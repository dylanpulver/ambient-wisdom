#!/usr/bin/env node
// Self-check for the ambient-wisdom engine: builds a throwaway corpus (AMBIENT_CORPUS), stubs the
// judge via JUDGE_CMD, and asserts the full loop: inject hook fires + logs, retrieval returns the
// right concept, auto-verdict writes shadow verdicts (decoy-gated, idempotent, claim-before-judge),
// and learning-loop promotes on 3 clean auto-hits. Exits non-zero on failure.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import assert from "node:assert";

const here = dirname(fileURLToPath(import.meta.url));
const engine = (f) => join(here, "..", "engine", f);
const hook = (f) => join(here, "..", "hooks", f);

const PROMPT = "How should I design a retry strategy for this flaky upstream API so we do not hammer it when it is already degraded and failing under load?";
const CTX = "hook:" + PROMPT.replace(/\s+/g, " ").trim().slice(0, 80);

function setup(judgeBehavior) {
  const root = mkdtempSync(join(tmpdir(), "aw-test-"));
  mkdirSync(join(root, "eval"));
  mkdirSync(join(root, "concepts"));
  // 20 filler concepts so idf can clear the hook's distinctiveness gate (impossible on a tiny corpus)
  const filler = Array.from({ length: 20 }, (_, i) => ({
    id: `filler-${i}`, term: `filler concept ${i}`, status: "candidate", power: 1,
    summary: `placeholder about topic${i}`, invoke: `Consider topic${i}.`, triggers: [`topic${i}`], aka: [], domains: [`domain${i}`],
  }));
  writeFileSync(join(root, "index.jsonl"), [
    { id: "backoff", term: "exponential backoff", status: "candidate", power: 4, summary: "retry with growing delays", invoke: "Use exponential backoff.", triggers: ["retry", "flaky", "upstream", "degraded", "hammer"], aka: ["stop hammering a failing service"], domains: ["reliability"] },
    { id: "circuit-breaker", term: "circuit breaker", status: "candidate", power: 4, summary: "stop calling a failing dependency", invoke: "Trip the circuit breaker.", triggers: ["degraded", "failing", "flaky", "upstream"], aka: [], domains: ["reliability"] },
    { id: "zzz-glassblowing", term: "annealing schedule", status: "candidate", power: 2, summary: "cool glass slowly to relieve stress", invoke: "Anneal it.", triggers: ["kiln", "furnace"], aka: [], domains: ["glass"] },
    ...filler,
  ].map((r) => JSON.stringify(r)).join("\n") + "\n");
  for (const id of ["backoff", "circuit-breaker", "zzz-glassblowing"]) writeFileSync(join(root, "concepts", id + ".md"), "---\nstatus: candidate\n---\n");
  const transcript = join(root, "transcript.jsonl");
  writeFileSync(transcript, [
    { type: "user", message: { role: "user", content: PROMPT } },
    { type: "assistant", message: { role: "assistant", content: [{ type: "text", text: "Retry with exponential backoff and jitter so retries spread out instead of stampeding the degraded API." }] } },
  ].map((r) => JSON.stringify(r)).join("\n") + "\n");
  const stub = join(root, "judge-stub.mjs");
  writeFileSync(stub, `
import { readFileSync } from "node:fs";
const input = readFileSync(0, "utf8");
const out = [];
for (const m of input.matchAll(/^\\[(\\d+)\\] (.+?):/gm)) {
  const n = Number(m[1]), label = m[2];
  let verdict = "miss", evidence = "";
  if (label.includes("exponential backoff")) { verdict = "hit"; evidence = "Retry with exponential backoff and jitter"; }
  if (label.includes("circuit breaker")) verdict = "meh";
  if (${JSON.stringify(judgeBehavior)} === "decoy-hit" && /annealing|filler/.test(label)) { verdict = "hit"; evidence = "spread out"; }
  out.push({ n, verdict, evidence });
}
console.log(JSON.stringify(out));
`);
  return { root, transcript, env: { ...process.env, AMBIENT_CORPUS: root, JUDGE_CMD: `node ${stub}` } };
}

const readLog = (root, f) => readFileSync(join(root, f), "utf8").trim().split("\n").map((l) => JSON.parse(l));
const node = (script, args, env, input) => execFileSync(process.execPath, [script, ...args], { env, encoding: "utf8", ...(input !== undefined ? { input } : {}) });

// --- case 0: inject hook surfaces + logs fires; retrieval finds the concept; kill switch works ---
{
  const { root, env } = setup("honest");
  const out = node(hook("inject.mjs"), [], env, JSON.stringify({ prompt: PROMPT }));
  assert.ok(out.includes("exponential backoff"), "inject hook surfaces the matching concept");
  const fires = readLog(root, "usage-log.jsonl").filter((r) => r.verdict === "fire");
  assert.ok(fires.some((r) => r.term_id === "backoff" && r.context === CTX), "inject hook logs fires with the ctx key");
  const silent = node(hook("inject.mjs"), [], { ...env, AMBIENT_WISDOM_OFF: "1" }, JSON.stringify({ prompt: PROMPT }));
  assert.equal(silent, "", "AMBIENT_WISDOM_OFF silences the hook");
  const search = JSON.parse(node(engine("search.mjs"), [PROMPT, "3"], env));
  assert.equal(search.results[0].id, "backoff", "search ranks the right concept first");
  rmSync(root, { recursive: true, force: true });
}

// --- case 1: honest judge → verdicts land, tagged auto, evidence carried, claim row first ---
{
  const { root, transcript, env } = setup("honest");
  node(hook("inject.mjs"), [], env, JSON.stringify({ prompt: PROMPT })); // real fires from the real hook
  node(hook("auto-verdict.mjs"), ["--sync", transcript], env);
  const auto = readLog(root, "usage-log.jsonl").filter((r) => r.judge === "auto");
  const byId = Object.fromEntries(auto.map((r) => [r.term_id, r]));
  assert.equal(byId["backoff"].verdict, "hit");
  assert.ok(byId["backoff"].note.includes("exponential backoff"), "hit carries evidence");
  const cal = readLog(root, "eval/judge-calibration.jsonl");
  assert.equal(cal.length, 2, "pre-judge claim row + result row");
  assert.equal(cal[0].decoy_verdict, "pending");
  assert.equal(cal[1].ok, true);
  node(hook("auto-verdict.mjs"), ["--sync", transcript], env); // idempotence
  assert.equal(readLog(root, "usage-log.jsonl").filter((r) => r.judge === "auto").length, auto.length, "re-run is a no-op");
  rmSync(root, { recursive: true, force: true });
}

// --- case 2: flattering judge (decoy scored hit) → batch discarded, no retry storm ---
{
  const { root, transcript, env } = setup("decoy-hit");
  node(hook("inject.mjs"), [], env, JSON.stringify({ prompt: PROMPT }));
  node(hook("auto-verdict.mjs"), ["--sync", transcript], env);
  assert.equal(readLog(root, "usage-log.jsonl").filter((r) => r.judge === "auto").length, 0, "no verdicts on decoy hit");
  const cal = readLog(root, "eval/judge-calibration.jsonl");
  assert.equal(cal[1].ok, false); assert.equal(cal[1].decoy_verdict, "hit");
  node(hook("auto-verdict.mjs"), ["--sync", transcript], env);
  assert.equal(readLog(root, "eval/judge-calibration.jsonl").length, 2, "no retry after discard");
  rmSync(root, { recursive: true, force: true });
}

// --- case 3: learning-loop shadow weighting (3 auto-hits promote; 2 don't; auto-miss blocks) ---
{
  const { root, env } = setup("honest");
  const row = (id, verdict, i) => JSON.stringify({ ts: "2026-07-03", term_id: id, type: "concept", context: "hook:p" + i, verdict, judge: "auto" });
  writeFileSync(join(root, "usage-log.jsonl"), [
    row("backoff", "hit", 1), row("backoff", "hit", 2), row("backoff", "hit", 3),
    row("circuit-breaker", "hit", 4), row("circuit-breaker", "hit", 5),
    row("zzz-glassblowing", "hit", 6), row("zzz-glassblowing", "hit", 7), row("zzz-glassblowing", "hit", 8), row("zzz-glassblowing", "miss", 9),
  ].join("\n") + "\n");
  node(engine("learning-loop.mjs"), ["--apply"], env);
  const report = readFileSync(join(root, "eval", "usage-report.md"), "utf8");
  assert.ok(report.includes("`backoff`"), "3 clean auto-hits listed for promotion");
  assert.ok(!report.match(/Promote[^#]*`circuit-breaker`/s), "2 auto-hits do not promote");
  assert.ok(!report.match(/Promote[^#]*`zzz-glassblowing`/s), "auto-miss blocks auto-hit promotion");
  assert.ok(readFileSync(join(root, "concepts", "backoff.md"), "utf8").includes("status: proven"), "--apply wrote proven");
  rmSync(root, { recursive: true, force: true });
}

console.log("ambient-wisdom engine self-check: all assertions passed");
