# Kickoff prompt — Roadmap overview

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../roadmap-overview.md`](../roadmap-overview.md).

```text
Give me a concise roadmap overview for <repo> using ~/.config/opencode/cookbook/roadmap-overview.md — read that recipe first; it is the source of truth.

Context: status command <bun run status>, status file <STATUS.md>, hand-written <ROADMAP.md> with seal, milestone contract <BRIEF.md § Milestones>. Focus: <what prompted the ask>.

1. Snapshot: read the seal date, state word, counts and validation from STATUS.md; do not paste the shipped archive list.
2. Milestones: map each contract milestone to done / active-pair complete / open, one line each. Where the contract prose is stale, prefer ROADMAP.md and the shipped index.
3. Next: take ROADMAP.md `## Next` in order, one line each, blocker in parentheses only where stated; refused = one line.
4. Dependencies: one Mermaid flowchart TD with shipped and open subgraphs — <= 12-15 nodes, solid edges only for stated blockers, dashed for owner-gated or optional, milestone ids/change names as labels. Skip any paragraph that repeats the graph.
5. Budget: about 35 lines besides the diagram.
6. Write it to <tmp>/roadmap-overview.md, render-check the fence in Plannotator (`plannotator` annotate), and reply with the link only. Do not edit ROADMAP.md or STATUS.md; do not commit or push until I ask.
```
