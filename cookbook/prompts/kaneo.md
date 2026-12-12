# Kickoff prompt — Kaneo board action

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../kaneo.md`](../kaneo.md).

```text
Do this board action: <create / move / comment / list> using ~/.config/opencode/cookbook/kaneo.md — read that recipe first; it is the source of truth.

Context: <workspace and project, or the ticket key if known; the exact card title or change>.

1. Per session: /mcps -> kaneo -> connect. The server is remote and starts disabled by design; /mcps is runtime state, so reconnect after a service restart. Confirm with whoami (Leo Nistor, admin) and opencode mcp list (✓ kaneo connected).
2. Never run opencode mcp add --global — it writes a stray V1-shaped opencode.json instead of editing opencode.jsonc. Hand-edit the jsonc if a config change is genuinely needed.
3. Name the target explicitly: the MCP is user-scoped, not directory-scoped. Use the ticket key (PROJECT-N) when known — get_task_by_ticket_id is one call. For a new card, resolve workspace and project by exact listing, never by a half-remembered name.
4. Use create_task; never insert into the task table directly (project.last_task_number would be left behind and the next UI card would collide). Status is the column slug: to-do, in-progress, in-review, done.
5. Verify the card appears in the expected column with list_tasks({ projectId }). If this repo needs a shortcut, add one line to its AGENTS.md naming the board project — no skill, no sync.
6. If this is about a public board, test the public read path in a private window first; nothing was public as of 2026-12-06.

Report the ticket key, column and verification call. Do not commit or push until I ask.
```
