# Kickoff prompt — vocabulary standardisation

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../vocabulary-standardization.md`](../vocabulary-standardization.md).

```text
Standardise <concept> in <repo> using ~/.config/opencode/cookbook/vocabulary-standardization.md — read that recipe first; it is the source of truth.

Context: <the competing names and the surfaces they appear on — code, docs, spec, UI, payload keys>. If the canonical word is not decided yet, propose it and wait for my answer before sweeping.

1. Write the standard into AGENTS.md (or the project's contract): canonical | meaning | retires, one row per concept. State partial retirements and the kept list (hostnames, ids, event.target, frozen values) beside it, and say that archive/research records keep the words they were written with.
2. Measure the old term's spread per tree (src, tests, web, openspec/specs, docs, root) and put the real numbers in the proposal; do not quote handoff counts.
3. Choose packaging: pure rename -> one change with skip_specs: true and spec prose in the same commit; requirement wording changed -> a separate contract change with deltas; vocabulary must stay true -> a guard in its own change. Put "not complete until ..." next to skip_specs in the proposal.
4. Sweep deepest first: git mv modules (git status must show a rename), identifiers and types, routes and wire keys in one pass, tests, client types, client components, spec prose, live docs, root docs. Mark every allowed exception. Never touch openspec/changes/archive/** or docs/research/** — assert it with git status.
5. Add the guard to the existing test suite: word-boundary case-insensitive regex with each retired word as its own alternative, allow-list keyed to normalized content with a reason per entry, self-test, and failure on both unrecorded hits and stale allow entries. Start with specs only.
6. Run the adversarial docs review's docstring lane over exactly the modules the commit touched (VOCAB / ACCURATE-DEFECT / MISSING), then check the whole retirement table, not just the swept axis. Expect a second docs-only commit.
7. After archive: rg -w -i '<every retired word>' openspec/specs/, diff the residue against the recorded set, regenerate any generated document, and close the roadmap seal if the repo has one. Record refused decisions in the change's design or the project's decisions file.

Report the counts before/after, the guard result and the residue diff. Do not commit or push until I ask.
```
