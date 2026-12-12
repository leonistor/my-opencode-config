# Kickoff prompt — OpenSpec roadmap and status sync

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../openspec-roadmap-sync.md`](../openspec-roadmap-sync.md).

```text
Close out the OpenSpec change <name> in <repo> using ~/.config/opencode/cookbook/openspec-roadmap-sync.md — read that recipe first; it is the source of truth.

Context: <repo path and which seal semantics it uses — archive-folder name equality or date prefix>.

1. Say which seal the repo uses. Do not mix the two on one machine.
2. If requirements were renamed or retired, sync the specs first, then check residue with rg -w -i '<retired words>' openspec/specs/ against the set the change recorded.
3. Archive: openspec archive <name> -y (add --skip-specs for a doc-only change). If the seal compares folder names, stamp mtimes on the archive directory — the archive does not rewrite them.
4. Edit ROADMAP.md by hand: set roadmap_through: to the folder just archived and move the finished bullet out of ## Next. This is the one human-judgement step; never hand-edit STATUS.md.
5. Regenerate with the repo's command (uv run python status.py or uv run argus-forge-status). Treat the exit code as the gate: 1 = roadmap stale, 2 = could not gather, 0 = clean. Fix the input or the generator, not the generated file.
6. Run it again unchanged to prove idempotence — an unchanged run must write nothing.
7. Prepare one commit containing the archive directory, ROADMAP.md and STATUS.md, with message docs(openspec): archive <name>, move the seal. Hold it for my go-ahead.

Report the exact commands, exit codes and the generator's state word. Do not commit or push until I ask.
```
