---
name: vocab
description: Choose, look up or check a project's vocabulary — one canonical word per concept. Use when picking a word or name before code, a field, a key or a label is written; when one concept has competing names; when a sweep retires a term across code, docs and specs; or when you want synonyms or semantic neighbours to compare with the terms the project already uses.
license: MIT
---

# Vocab

The method and the CLI live in `~/work/vocab`: read `~/work/vocab/docs/method.md` before running a
standardisation pass; usage and the `vocabulary.json` schema are in `~/work/vocab/README.md`.

## Look up before you pick a word

```sh
vocab synonyms <word> [--limit 20] [--json]
vocab neighbours "<candidate or short phrase>" [--limit 20] [--json]
```

- Keyless Datamuse lookup: `synonyms` asks `rel_syn`, `neighbours` asks `ml` (similar meaning).
- It is an aid, not evidence and never a gate input. It knows general English, not the project's
  senses — read the hits as a collision list. A suggestion that is already a canonical term for
  another concept is a warning, and a candidate that is a neighbour of a retired word may invite the
  same ambiguity.
- Check the project's own standard first: `vocabulary.json` at the repo root, or the Vocabulary
  section of `AGENTS.md`. Where the two disagree, the standard wins.

## Guard and table

- `vocab check` — scans the configured corpus for retired words; fails on an unrecorded hit and on a
  stale allow entry. Offline.
- `vocab table --check AGENTS.md` / `--write AGENTS.md` — the contract's table equals the config;
  write repairs only the table block.
- `vocab spread <word>` — per-tree count before and after a sweep.

If `vocab` is not on PATH, run `bun ~/work/vocab/src/cli.ts <command>`.
