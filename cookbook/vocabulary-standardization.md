# Recipe: vocabulary standardisation — moved

The method lives in its own repository: **`~/work/vocab`**, published as
`agents-vocabulary` (`vocab` CLI), with a presentation site at
<https://leonistor.github.io/agents-vocabulary/>.

- Method (all sections, traps, project knobs): `~/work/vocab/docs/method.md`
- CLI, `vocabulary.json` schema and install: `~/work/vocab/README.md`
- Agent skills shipped in the package's `skills/`: `vocab-maintenance` (gate and
  table rules) and `vocab-view` (render and read the offline view). Neither is
  installed as a global skill on this machine.

What stays here is only the pointer: the recipe is no longer opencode-specific, and its machinery
is the published `vocab` CLI. Install with `npm install -g agents-vocabulary` — Node ≥ 20.18,
no Bun needed; `d3-hierarchy` is the one pinned runtime dependency.

```sh
vocab check                                   # retired-word gate over the configured corpus
vocab table [--check AGENTS.md | --write AGENTS.md]
vocab spread <word>                           # count per top-level tree, before/after a sweep
vocab view [--layout treemap|pack|bars|heatmap] [--out file]
                                              # read-only offline HTML picture of the corpus
vocab synonyms <word>                         # Datamuse naming aid
vocab neighbours "<phrase>"                   # Datamuse semantic neighbours
```

`check`, `table`, `spread` and `view` are offline; `synonyms`/`neighbours` call keyless Datamuse
and are naming aids, never gate inputs. `view` is for opening a review, not enforcement.

The hand-written guards in `siterr` and `servers` were **migrated on 2026-12-18** to
`vocab check` plus `vocab table --check AGENTS.md`; the old guards are gone, not pending. Current
release: `agents-vocabulary@0.3.1` (2026-12-20).
