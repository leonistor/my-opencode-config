# Kickoff prompt — Agentation in a Vite app

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../agentation-vite.md`](../agentation-vite.md).

```text
Run an Agentation annotation round on <project> using ~/.config/opencode/cookbook/agentation-vite.md — read that recipe first; it is the source of truth.

Context: <what the UI is, the route or screen to review, the project-local MCP entry path>.

1. Preflight: confirm the agentation MCP tools are listed. If they are not, stop and say so — a copy-paste round is not the same loop. A failing call while the store is down is expected.
2. Confirm the lazy mount sits behind both DEV and VITE_ANNOTATE, with endpoint pointing at the store port. Do not change the global config; keep the entry project-local and off by default. Do not start the server unconditionally.
3. Start the dev stack in the background with the annotate flag; reuse a store already serving that port. Wait for the app and the HTTP store to answer.
4. Capture only: append every annotation (id, page, element path, component, comment) to openspec/changes/<open change>/annotations-<YYYYMMDD-HHmmss>.md. Do not edit the UI yet.
5. On DONE: group by screen and kind, propose fixes, wait for my approval, then implement and resolve each annotation with a one-line summary.
6. Stop only what you started and confirm the ports are free. Before release, grep -r agentation dist/ — the license forbids shipping it.

Report the annotation file path, the resolution count and the prod-check result. Do not commit or push until I ask.
```
