---
description: Task-aware, read-only project context briefing before starting work
---

Establish an evidence-based understanding of what this task touches — not the whole repo.

Task: $ARGUMENTS

1. Read project instructions and the few docs the task names.
2. Check current branch, status and recent commits.
3. If `openspec/` exists, identify active changes related to the task.
4. Ground prior decisions and failed attempts with `ctx search` (follow the `ctx` skill).
5. On indexed projects (`ctx graph stats` and `ctx graph check-update`), use `ctx graph search`, `callers` or `impact` for the subsystem named in the task; state generation, unresolved references and freshness limits if the graph is stale or absent.
6. Identify existing components to reuse before proposing new ones.
7. Flag contradictions between memory, docs and current code — verify against source.

Report concisely: project state, relevant architecture and reusable components, applicable decisions and constraints, unfinished or related work, risks and uncertainties. Distinguish verified facts from assumptions and cite paths/lines.

Do not modify code or docs. Do not explore unrelated modules exhaustively.
