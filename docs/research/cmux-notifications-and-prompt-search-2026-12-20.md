# cmux notification attribution and prompt search (2026-12-20)

## 1. "Plannotator messages" landing in the wrong cmux workspace

**Is it so? Yes — the misattribution is real, but the fault is OpenCode's
notification plugin, not Plannotator's message routing.**

Evidence from the live cmux notification store (2026-12-20):

- Session `Project functionality specifications` (workspace `servers`,
  `ses_d7063b708ffeoTeuMRL3g3sTjF`) finished at **2026-12-19 19:18:43 UTC**.
  cmux recorded "Session done" banners for it on **three terminals in three
  workspaces**: `servers` (`term_2e588…`), `siterr` (`term_d0544…`) and
  `argus-forge` (`term_b5640…`, where the title fell back to "OpenCode").
- `Flashwright test speed impact` (a `siterr` session) produced banners on
  both `siterr` and `servers` terminals on 2026-12-18; `ARGUS-FORGE feature
  specifications` appeared on both `argus-forge` and `siterr`; `Pele.run for
  diagram recipes` (opencode) appeared on both `opencode` and `vocab`.
- Plannotator's own notices are session-correct: `session_message` rows with
  `Plannotator session ready: …` and Plannotator Inbox replies are attached
  to the invoking session ID (for example `ses_d7060a…` in `siterr` and
  `ses_d7063b…` in `servers`), and `~/.plannotator/inbox/claims/` names the
  target session. Plannotator has no cmux integration (no `CMUX_*` or
  `cmux` references in its plugin).

**Root cause.** OpenCode's built-in TUI plugin `opencode.notifications`
subscribes to the **server-wide** event stream (`session.execution.*`,
`form.created`, `permission.asked`) and calls `attention.notify(...)` for
whatever `sessionID` the event carries, without checking whether that session
belongs to this TUI. Every OpenCode TUI attached to the single
`opencode serve --service` receives every session's events, so every unfocused
TUI emits its own terminal notification for the same completion; cmux
attributes each terminal's notification to that terminal's workspace, so the
banner and its click target belong to the wrong workspace. This is
anomalyco/opencode#51014 (reproduced, open, updated 2026-12-15; still present
in 2.6.5). Plannotator-driven turns (plan review return, Inbox reply wake-up,
synthetic "session ready" notice) end in the same `session.execution.*`
events, which is why the duplicated banners look like "Plannotator messages".

### Fix applied (local, reversible)

A new TUI-only plugin replaces the built-in notification handler:

- `plugins/notifications-scoped/tui.ts` — id `personal.notifications-scoped`.
  Same events, wording, sounds, child-session suppression and running-child
  guard as the built-in plugin, but `notify()` only fires when the session's
  **root** is (a) the session currently on screen in this TUI, or (b) a root
  this TUI has shown (polled every 1s and on `session.execution.started`).
  Non-owned sessions are ignored entirely, including the failure toast.
- `cli.json` — `"plugins": ["oh-my-opencode-slim", "-opencode.notifications"]`
  disables the built-in plugin in new TUI processes.

**Verified (scratch TUI, 2026-12-20 05:58 UTC):**

- The replacement plugin loaded in a scratch TUI on the real config/discovery
  path (before the cli.json edit, using `OPENCODE_CLI_CONFIG_CONTENT` with
  `"-opencode.notifications"`).
- Its own session (`ses_d6df857a…`, opened in that TUI) produced exactly one
  `Session done` notification call.
- A completion in a different session/directory (`ses_d6df81cf…`, created by
  `opencode run` in `/tmp/oc-notify-other`) reached the plugin's event stream
  and was skipped: no notify call.
- With the final file and updated `cli.json`, a fresh scratch TUI started
  cleanly with 17 CLI plugins and no plugin errors in `opencode.log`.

**Scope / rollout:** this is a TUI plugin. New OpenCode TUI processes pick it
up; the shared `opencode serve --service` host does not need a restart. The
currently running TUI processes keep whatever they loaded at start —
restart `opencode` in each cmux workspace (or open new tabs) when convenient
to stop the duplicates. No host restart is required.

**Undo:** delete `plugins/notifications-scoped/` and change `cli.json` back to
`"plugins": ["oh-my-opencode-slim"]`. Remove the workaround when OpenCode
fixes #51014 (the built-in plugin then gains its own ownership check; delete
the replacement and the `"-opencode.notifications"` entry).

**Documented in:** `AGENTS.md` § Workarounds and `README.md` § Plugins /
Notifications.

---

## 2. Searching previous prompts across all sessions

There are two useful routes, now that the old `opencode-history-search-v2`
plugin is retired:

### A. `ctx` — semantic/lexical search across all indexed agent history

`ctx` 2.7.0 is already installed and indexing on a schedule (see
`RESOURCES.md` § `ctx`). It covers OpenCode, Continue and Zed sessions and
includes current sessions once refreshed.

```sh
# natural-language or keyword search across every session
ctx search "oracle model options" --provider opencode

# narrower: recent, one project, primary sessions only, more results
ctx search "openspec update" --provider opencode --since 30d \
  --workspace opencode --primary-only --limit 20

# include the session tree you are in right now (normally excluded)
ctx search "unrelated research tasks" --include-current-session

# machine-readable
ctx search "deploy runbook" --provider opencode --format json
```

Useful flags: `--workspace`, `--since`, `--session <id>`, `--events`,
`--content-scope`, `--event-type message`, `--primary-only`,
`--include-current-session`, `--refresh wait` (force catch-up; the daemon is
currently stopped and indexing is scheduled, so `ctx import --incremental`
catches up on demand). `ctx show session <prefix>` opens a hit.

This searches whole events (assistant text, tool calls and outputs as well as
prompts); `--event-type message` narrows to messages, and `--role` is only on
`ctx list events`, not `ctx search`.

### B. Exact prompt-only search in the OpenCode database

For a literal string restricted to **user prompts** — no assistant text, no
tool output, no index lag — query `session_message` where `type = 'user'`:

```sh
sqlite3 -header -column ~/.local/share/opencode/opencode.db "
SELECT datetime(m.time_created/1000, 'unixepoch', 'localtime') AS at,
       s.directory,
       s.title,
       substr(json_extract(m.data, '$.text'), 1, 200) AS prompt
FROM session_message m
JOIN session_v2 s ON s.id = m.session_id
WHERE m.type = 'user'
  AND json_extract(m.data, '$.text') LIKE '%openspec%'
ORDER BY m.time_created DESC
LIMIT 20;"
```

Notes:

- There are **1,976 user messages across 932 sessions** in the DB (from
  2026-11-17); 325 are Plannotator Inbox reply wrappers. To exclude those,
  add `AND json_extract(m.data, '$.text') NOT LIKE 'Plannotator Inbox:%'`.
- For case-insensitive matching, use `lower(...) LIKE lower('%…%')`.
- `~/.local/state/opencode/prompt-history.jsonl` is only the **last 50
  prompt-input history entries** (a ring buffer for the TUI's up-arrow
  history, not all sessions) — do not use it for history search.

### Suggested habit

Use `ctx search` to find the session, then `ctx show session <id>` (or open it
in OpenCode) to read the thread; use the SQLite query when you need the exact
prompt text or only your own prompts. `ctx` is also exposed to agents through
the `ctx` skill (`~/.agents/skills/ctx`).
