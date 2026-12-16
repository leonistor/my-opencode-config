# Recipe: vocabulary standardisation — moved

The method now lives in its own repository: **`~/work/vocab`**.

- Method (all sections, traps, project knobs): `~/work/vocab/docs/method.md`
- CLI and `vocabulary.json` schema: `~/work/vocab/README.md`
- Naming aid skill for this machine: `skills/vocab/SKILL.md`

What stays here is only the pointer: the recipe is no longer opencode-specific, and its machinery
is the `vocab` CLI in that repo.

```sh
vocab check                                   # retired-word gate over the configured corpus
vocab table [--check AGENTS.md | --write AGENTS.md]
vocab spread <word>                           # count per top-level tree, before/after a sweep
vocab synonyms <word>                         # Datamuse naming aid
vocab neighbours "<phrase>"                   # Datamuse semantic neighbours
```

The `siterr` and `servers` guards were left in place until `vocab` is released; each carries a note
asking to migrate to `vocab check` then.
