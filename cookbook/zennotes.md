# zennotes — a project's vault folder, its kanbans, and the MCP bill

**Use when** a project keeps its ideas, research items or todos in the local ZenNotes vault —
"add this to siterr's ideas", "what is on the vocab todo board?", "enroll this project in
ZenNotes" — or a session has to read or write rows in a `.base` database.
**Do not use** for project documentation that belongs in the repo (README, specs,
`openspec/`): ZenNotes is the cross-project backlog, not a git mirror, and there is no sync.

## What it is

- ZenNotes desktop app with its local vault at `/Users/leo/Desktop/ZenNotes` (today's desktop
  workspace — confirm with `zn status --json` → `location`). `primaryNotesLocation: inbox`,
  so vault paths carry the `inbox/` prefix.
- A project's corner of the vault is one folder, `inbox/<project>` (e.g. `inbox/siterr`).
  Two kanban databases live inside, both with the same schema:
  - `ideas.base` — the ideas and research backlog;
  - `todos.base` — the task board.
- Each `.base` is a folder: `data.csv`, `schema.json`, and one record page `.md` per row
  (mapped by `schema.json`'s `pages`). Fields: `Name` (text — the short row title), `Status`
  (select: `To do`, `Doing`, `Done`; hidden `id` UUID). Views: `Board` grouped by `Status`
  (the kanban) and `Table`.
- Tools: `zn` CLI v0.22.0 at `~/.local/bin/zn`; vault and config are picked from the desktop
  app (`~/.config/zennotes/config.toml`). The OpenCode MCP server is `mcp.servers.zennotes`
  in `~/.config/opencode/opencode.jsonc`, shipped `"disabled": true`. Docs:
  <https://zennotes.org/docs> · connectors and the six agent skills:
  <https://zennotes.org/connectors>.

## The MCP cost — say it every time

Connecting the ZenNotes MCP costs **~4,400 tokens in every turn of the session** (OpenCode's
estimator): its **16,043-char server instructions** enter whole as a 17,600-char `mcp-guidance`
block (4,400 tokens) plus the ~4-token catalog line. It is not filterable; `"codemode": false`
would add its 52 tool schemas (~8,953) for ~12,964 total. Measured 2026-12-17 in
[measure-mcps-cost.md](measure-mcps-cost.md).

- Keep it off. In the enrollment report and before any request to connect, give the user this
  line:
  > ZenNotes MCP is off by default; connecting it adds ~4,400 tokens to every turn of this
  > session (its 16k-char instructions block; ~12,964 with `codemode: false`), and resets when
  > the service restarts. I am using `zn` unless this session needs MCP-only tools.
- `/mcps` → zennotes → connect is runtime state for one session; it does not edit config and
  resets on a restart or reload. Never flip `disabled` in `opencode.jsonc`, never set
  `"codemode": false`, never run `opencode mcp add --global` (it writes a stray V1-shaped
  `opencode.json`).
- `zn` costs 0 prompt tokens: use it for enrollment, folders, base rows, reads and ordinary
  writes. Ask the user to connect the MCP only when the session needs its surface (comments,
  assets, `list_tasks` over record pages).

## Enrollment (one-time setup per project)

Enrolling chooses the project's vault folder, checks its kanbans, and writes the folder into
the project's own `.opencode/zennotes.json`. It needs `zn` only — no MCP.

1. **Already enrolled?** Read `.opencode/zennotes.json`; a `"folder"` means done. Confirm the
   folder still exists (`zn folder list --json`) before trusting it.
2. **Choose the folder.**
   ```bash
   zn status --json        # vault location; selectedBy: desktop workspace
   zn folder list --json   # inbox subfolders: entries with folder == "inbox"
   ```
   Match `subpath` to the project (repo directory basename, or package name):
   `/Users/leo/work/siterr` ↔ `inbox/siterr`. One exact match wins; none → propose
   `inbox/<repo-name>` and ask before `zn folder create inbox/<repo-name>`; several → ask the
   user. Ignore `trash/...` entries.
3. **Check the kanbans by path.** Look for `<folder>/ideas.base` and `<folder>/todos.base`
   with `zn base list --json` (or MCP `list_databases`). Never resolve a board by title: the
   vault holds three databases titled `ideas` (2026-12-17), plus a trashed copy.
   - Report what exists: ideas board, todos board, both or neither. Today: argus-forge
     `todos`, libre-chat-rag `ideas`, siterr `ideas`, vocab `ideas` + `todos`.
   - A missing board is reported for the user to create in the ZenNotes app with `Name` +
     `Status` (`To do`, `Doing`, `Done`) and a Board view. **`zn base create ideas --folder
     <folder>` is not a kanban** — it makes only a `Name` field and a `Table` view (verified
     2026-12-17). Never hand-write `schema.json`/`data.csv` to add the missing fields.
4. **Write the local config** at the project root:
   ```json
   {
     "folder": "inbox/siterr"
   }
   ```
   Vault-relative folder only: no vault path (machine-specific) and no board list
   (rediscovered each session). It is portable and safe to commit, like
   `.opencode/opencode.jsonc`; make sure `.opencode/` stays tracked.
5. **Report enrollment + the cost line**, for example:
   ```text
   Enrolled siterr → inbox/siterr (written to .opencode/zennotes.json)
     ideas.base ✓ (0 rows)
     todos.base missing — create it in ZenNotes with Name + Status (To do/Doing/Done)
   ZenNotes MCP is off by default; connecting it adds ~4,400 tokens to every turn of this
   session and resets on restart. Using `zn`; ask me to connect only if this session needs it.
   ```

## Per session

1. Read `.opencode/zennotes.json` for `folder`; missing → run Enrollment first.
2. Re-check both boards: `zn base list --json`, filtered to paths starting `<folder>/`, so a
   board created since enrollment is picked up.
3. Prefer `zn` (0 prompt tokens). If the task needs MCP tools, ask the user to `/mcps` →
   zennotes → connect *after* the cost line, then use the `zennotes` namespace for that
   session.
4. A restart or reload resets the connection to disabled — nothing to undo.

## The loop

An **idea** belongs in `<folder>/ideas.base`; a **todo/task** in `<folder>/todos.base`. If the
target board does not exist, say so — do not drop an idea into `todos.base` or a loose note.

**Read:**

```bash
zn base rows "<folder>/ideas.base" --json   # [{ id, title, cells, page }]
zn read "<page path from the row>"          # page body + mirrored frontmatter
```

With MCP: `list_records({ database: "<folder>/ideas.base" })` → `read_note({ path: "<page>" })`.
Pass the full path; never `ideas`.

**Add a row:** short `Name`, `Status: "To do"`; the detail goes in the record page body (table
cells truncate). With MCP connected:

```js
tools.zennotes.create_record({
  database: "<folder>/ideas.base",
  values: { Name: "Research a Datamuse alternative", Status: "To do" },
  page: true,
  body: "## Context\n…\n## Done when\n…\n\n- [ ] First subtask #vocab\n",
})
```

Without MCP (the default):

```bash
zn base add "<folder>/ideas.base" \
  --set "Name=Research a Datamuse alternative" --set "Status=To do" \
  --body - --json <<'EOF'
## Context
…
## Done when
…
- [ ] First subtask #vocab
EOF
```

- The row is the scannable board cell; the record page is the brief (context, questions,
  deliverable, done-when) — the app's own extension point. A project's multi-part work is
  `- [ ] … #<tag>` checkbox lines in the page body.
- **Move a row:** MCP `update_record({ recordId, values: { Status: "Doing" } })`, or CLI
  `zn base set "<folder>/ideas.base" "<row title or id>" --set "Status=Doing" --json`. Never
  edit `data.csv` or `schema.json` by hand.
- Don't duplicate work as both a row and a separate task note: keep subtasks in the page
  where the brief lives.
- A file-only agent can still read a base: `schema.json` first, then `data.csv`, matching
  columns to fields by header name — read-only; write through `zn` or MCP.

## Verification

- `zn base rows "<folder>/ideas.base" --json` returns the row with its `cells` and `page`.
- `zn read "<page>"` shows frontmatter mirroring `Status` and the body brief; the row's `page`
  file exists beside `data.csv`/`schema.json`.
- MCP task subtasks: `list_tasks({ tag: "vocab", status: "open" })` returns the page tasks with
  `noteTitle` and `lineNumber`s. **Do not use `zn list` or `zn task list` as proof** — both
  miss notes/tasks inside `.base` record pages (observed 2026-12-17).
- `opencode mcp list` shows `○ zennotes disabled` unless the session connected it;
  `.opencode/zennotes.json` is valid JSON and its `folder` appears in `zn folder list --json`.

## Failure modes

- **Title collision.** Three vault databases are titled `ideas` (plus a trashed copy); `zn base
  list` returns all of them. Always address `<folder>/ideas.base`, and filter paths under
  `<folder>/`.
- **Short `Name`, long page.** A table truncates long `Name` cells; keep one-line titles in the
  cell and put the brief in the record page.
- **The record page belongs to the app.** Its frontmatter is rewritten from the row; never
  hand-edit it. Create pages through `create_record` (`page: true`) or `zn base add --body`,
  never by hand.
- **`data.csv` and `schema.json` must stay in step.** Never hand-edit them; use MCP
  `create_record`/`update_record` or `zn base add`/`set`. Row ids are stable UUIDs — never
  change or reuse one.
- **`zn base create` is not a kanban.** A board missing `Status`/`Board` should be created in
  the app; `zn base create` yields only `Name` + `Table`.
- **`zn` blind spots.** `zn list --folder inbox` and `zn task list` do not see record pages or
  their checkbox tasks (observed 2026-12-17, v0.22.0). Use `zn base rows`, `zn read`,
  `zn search`, and MCP `list_tasks`.
- **The MCP cost is per session and resets.** `/mcps` connect is runtime state; a restart or
  config reload returns to disabled. Keep `disabled: true` in `opencode.jsonc`, keep
  `codemode` at its default (`true`), and never run `opencode mcp add --global`.
- **`zn folder list` includes `trash/...`.** Filter `folder == "inbox"` when choosing the
  project folder.

## Project knobs

- **Folder name.** `inbox/<project>` by default; any existing vault folder may be enrolled —
  write its vault-relative path in `.opencode/zennotes.json` and commit the file.
- **Which boards exist.** Checked each session: `ideas.base` for ideas/research, `todos.base`
  for tasks. A project may have one or both; a missing one is reported, not faked.
- **Vault.** One vault today (`/Users/leo/Desktop/ZenNotes`, desktop workspace). If a project
  ever targets a second vault, pass `zn --vault <name|path>` and record `"vault"` beside
  `"folder"`.
