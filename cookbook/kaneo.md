# kaneo — the project board, from any session

**Use when** an agent has to read or change cards on the project board — "add a task to
Leo/Dev", "move `ARGUS-1`", "what is in flight?" — from any project on this Mac.
**Do not use** as a work log or a git mirror: it is a board, and the GitHub App that would
sync issues is not installed yet (`DEV-5`).

## What it is

Kaneo 2.50.0 on `server.parsedw.ink`, public at `https://board.parsedw.ink`, with its own
PostgreSQL and Silo beside it. It replaced the local `kanzo` board on 2026-12-06 (that one is
retired; its repo is the archive). The operator's side — compose stack, object store,
backups, upgrades — is the servers repo's `docs/runbooks/board.md`; nothing about running it
belongs here.

## One-time setup (already done on this host)

The MCP entry lives in `~/.config/opencode/opencode.jsonc` under `mcp.servers.kaneo`:

```jsonc
"kaneo": {
  "type": "remote",
  "url": "https://board.parsedw.ink/api/mcp",
  "disabled": true,
}
```

- Kaneo ships its own Streamable HTTP MCP endpoint, so this is a remote server with OAuth
  2.1 + PKCE. Sign-in is `/mcps` → kaneo (or `opencode mcp auth kaneo`); credentials are
  stored outside the config, and `opencode mcp list` then shows `✓ kaneo connected`.
- **`disabled: true` is deliberate**: `/mcps` connect is runtime state and does not edit
  config, so a service restart or config reload returns the server to disconnected. Nothing
  board-related is in a session that has not asked for it.
- **Never run `opencode mcp add --global` on this host.** It writes a stray V1-shaped
  `opencode.json` (a gitignored generated artifact) instead of editing `opencode.jsonc`.
  Hand-edit the jsonc.
- No API key is needed. The headless route — `KANEO_API_KEY` from Settings → Account →
  Developer, seeded into a local MCP entry as `{env:...}` — is only for scripts that cannot
  sign in interactively.

## Per session

1. `/mcps` → kaneo → connect. That is the whole switch.
2. Ask in board terms; the MCP is **user-scoped, not directory-scoped**. A session sitting
   in `~/work/argus-forge` knows nothing about ARGUS — kanzo used to infer the project from
   `cwd`'s git remote, Kaneo does not. Name the target.

Context cost: 42 tools, and Code Mode is on by default, so a connected session carries only
a namespace catalog line (`- kaneo`, ~2–4 tokens) and no tool schemas; a `search` for a tool
or two costs ~300–600 tokens. Setting `"codemode": false` would expose all 42 schemas in
every session at roughly 7–8k tokens (estimate while auth-gated); do not, unless a workflow
needs the bare `kaneo_<tool>` names. The static probe cannot measure it while the server is
disconnected — see `measure-mcps-cost.md`.

## The loop

**Ticket key = project slug + per-project number.** It is the cheapest way to name one card:
`get_task_by_ticket_id({ ticketId: "DEV-5" })` is one call, no listing.

| Workspace | Project | Key | Project ID |
| --- | --- | --- | --- |
| Leo | Dev | `DEV` | `hiyiwql0embaypjf3z5k9gn2` |
| Leo | Ideas | `IDEA` | `akvvq71mexrfczw1bi719y1a` |
| Leo | Study | `STUDY` | `wj44n8oc6tf23w945fbpdpl9` |
| Parsed Wink | argus-forge | `ARGUS` | `wlolo7dwz6kj5d00xwebabbp` |
| Parsed Wink | servers-fleet | `SERV` | `cbp9mxm2eee0p8wzl3w66dni` |
| Parsed Wink | parsedwink.com | `PWCOM` | `j79y36mssutf2dxxer2ywnf2` |
| Parsed Wink | no-friction-mkt | `NOFRI` | `syiiwhg6vnkfk3lyfjpxo24b` |
| Parsed Wink | triathlon | `TRI` | `vtqydbv8b4b1pgzdjsujufmm` |

Workspace IDs: Leo `6PYt09veBvH6LkMqGXIgolbomxEFIzyr`, Parsed Wink
`HSPwo9tUKbGkDT2Kc1wNuZkTY0zfKYBa`. Every project has the same four columns, whose slugs are
the `status` values: `to-do`, `in-progress`, `in-review`, `done`.

How to ask:

- **Existing card:** "move `ARGUS-3` to In Review", "comment on `DEV-5`" — the key is enough.
- **New card:** "add a task to Parsed Wink/argus-forge: <title>" — resolves with
  `list_workspaces` + `list_projects`, two calls when the IDs are not already in context.
- **Not enough:** a half-remembered project name; there is no fuzzy project lookup, only
  exact listing.

## Verification

- `whoami` answers `Leo Nistor`, `admin` — proves the OAuth session, not just the connection.
- `list_tasks({ projectId })` returns the column board; a card you created appears in the
  column whose slug you passed.
- `opencode mcp list` shows `✓ kaneo connected` for the running service.

## Failure modes (already paid for)

- **A direct SQL insert skips `project.last_task_number`.** Inserting into `task` by hand
  leaves the counter behind, and the next card created in the UI collides on a duplicate
  number and fails. If a script must insert, bump `last_task_number` in the same transaction;
  better, use `create_task`.
- **Registration is closed, and that closes guest sign-in too.** Kaneo blocks anonymous
  guest sessions whenever `DISABLE_REGISTRATION=true`, so `hasGuestAccess` in `/api/config`
  is `false`. A *published* board reads through a separate public path that has not been
  exercised yet (no project is public as of 2026-12-06) — test the first one in a private
  window.
- **Configuring SMTP changes sign-in.** Email OTP becomes the default sign-in; set
  `DISABLE_EMAIL_OTP_SIGN_IN=true` to keep passwords. SMTP is not configured yet (`DEV-6`).
- **Two-way sync needs a policy.** When the GitHub App lands, decide whether GitHub or the
  board owns an issue before importing anything (`DEV-5`).

## Project knobs

- **Workspace:** Leo is personal, Parsed Wink is the one partners and customers can be
  invited into. Pick by who must read the card.
- **Per-repo shortcut:** add one line to a project's `AGENTS.md` — "this repo's board project
  is `SERV` (Parsed Wink)" — so a session skips the two lookup calls. Not worth a skill.
- **Visibility:** `project.isPublic` publishes a board on the public read path. Nothing is
  public yet; a published project is readable with no account and is the one thing here a
  customer can see.
