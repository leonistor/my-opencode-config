# Kickoff prompt — Mermaid diagram in a document

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../diagrams.md`](../diagrams.md).

```text
Add a diagram to <document> using ~/.config/opencode/cookbook/diagrams.md — read that recipe first; it is the source of truth.

Context: <the relationship the picture must show and the paragraph that explains it>.

1. Use a mermaid fence beside the explaining prose — Mermaid is the decision, not D2, PlantUML or DOT. Keep labels short (Mermaid 12 wraps around 140 px). Use a standalone .mmd only when several documents share the diagram, and say where it lives.
2. If this is an architecture overview of an existing Python/TS repo with real module structure, start from `uvx archilens analyze --repo . --no-ai -o out --format mermaid` (optional, no config; see "Repo overview" in ~/.config/opencode/cookbook/diagrams.md). Curate the useful L1/L2 part into the fence; do not commit `out/`. Skip it for Astro/MDX-only sites, single-module repos or flat script folders.
3. Write the source so an agent can read, diff and edit it; do not make a generated SVG/PNG the only copy of the information.
4. Render-check before handing over: preview in GitHub or Plannotator (source <-> rendered toggle), or mmdc -i diagram.mmd -o diagram.svg with a local CLI. A fence that stays a fence is a syntax error, not a renderer problem.
5. Check GitHub's pinned Mermaid version with a lone info fence in a real repo file if syntax is in doubt; its sanitization disables click callbacks. Keep the local CLI version pinned when layout matters — Mermaid 12 defaults to ELK and can reshuffle on a small edit.
6. For review, run plannotator annotate <doc.md>, or attach the .mmd to an Inbox reply with plannotator_inbox send_message. Large diagrams belong in an attachment for pan/zoom.
7. Commit only the source; generated images are evidence, not the artefact.

Report the rendered-check result and the fence location. Do not commit or push until I ask.
```
