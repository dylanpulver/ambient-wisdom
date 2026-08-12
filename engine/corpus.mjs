// Corpus-directory resolution — the one seam that makes the engine corpus-agnostic.
// Order: $AMBIENT_CORPUS > ~/.config/ambient-wisdom/corpus (a one-line file holding the path)
//        > the plugin's bundled starter corpus.
// Every engine script and hook resolves its data root through this; the corpus itself is just a
// directory in the documented shape (see schema.md): concepts/*.md + index.jsonl + type catalogs
// + usage-log.jsonl. Point it at any corpus you own.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

export function corpusDir() {
  const env = (process.env.AMBIENT_CORPUS || "").trim();
  if (env) return expand(env);
  try {
    const p = readFileSync(join(homedir(), ".config", "ambient-wisdom", "corpus"), "utf8").trim();
    if (p) return expand(p);
  } catch { /* no config file — fall through to the bundled corpus */ }
  return join(here, "..", "starter-corpus");
}

const expand = (p) => (p.startsWith("~/") ? join(homedir(), p.slice(2)) : p);
