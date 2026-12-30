# Recipe: OpenPencil for wireframes and full design

**Use when** a project needs a screen or flow laid out before code: a wireframe
pass (run by the session's current agent from this recipe) or a finished visual
pass (`@designer`). **Do not use** for a one-off sketch that a text mock or an
HTML page answers faster.

The API surface, CLI flags and MCP tools live in `skills/open-pencil/`
(`SKILL.md` plus its `references/`, vendored from upstream v0.18.0). This recipe
is the *decision* layer: which mode, which tools, and how the result leaves the
editor.

There is no dedicated `pencil` subagent. It was removed on 2026-12-23 with
oh-my-opencode-slim 3.0.10, which retired `agents.<id>.permission` / `mcps` in
its config; 3.0.11 restored those selectors but not the agent. The `open-pencil`
skill plus this recipe are the prompt now.

## Pick the mode first

| Need | Mode | Owner | Tool surface |
| --- | --- | --- | --- |
| Screen structure, hierarchy, empty states, "what is on this page" | **Wireframe** | current session (orchestrator, `plan`, `build`) | 42 tools (denylist in `opencode.jsonc`) |
| Component anatomy, variants, states, real content in frames | **Wireframe** | current session | same 42 |
| Colour, type, spacing, motion, a prototype a person can click | **Full design** | `@designer` | full surface (no denylist) |
| React implementation | neither | `@fixer` | — |

A wireframe is not a prototype. The wireframe pass stops when a screen needs
polish and says so; that is the handoff, not a failure.

## One-time setup

1. **Install** the app plus both packages (`bun add -g @open-pencil/cli
   @open-pencil/mcp`). The desktop app starts the HTTP/WS bridge itself
   (`:7600`, `:7601`); stdio clients use `openpencil-mcp`.
2. **Entry in the global config** (`opencode.jsonc` → `mcp.servers.open-pencil`)
   ships `disabled: true` on purpose: design work is the exception, and the entry
   otherwise spawns a bridge in every session. Keep that file untouched.
3. **Access is native permissions.** `open-pencil_*` is allowed on the
   orchestrator (the recipe's usual session agent) and `@designer`; `@oracle`,
   `@explorer` and `@fixer` deny it; built-in `plan`/`build` have no rule and see
   every enabled server. There is no per-agent `mcps` scoping any more.
4. The app must be **open with a document**. Without it every call answers
   "start the app" (or times out on a wedged bridge) — report it and stop, never
   retry in a loop.

## Enable it per session or per project

- **Per session / location:** `/mcps` → `open-pencil` → connect. Nothing is
  written to disk; the next session starts with it off again. This uses the
  global entry, so the wireframe denylist (42 tools) applies.
- **Per project:** repeat the **whole** entry under `mcp.servers.open-pencil` in
  that project's opencode config — `type`, `command`, `environment` — with no
  `disabled` flag. V2 replaces a same-name entry wholesale, so a partial
  `{ "enabled": true }` override is silently ignored. Working example:
  `~/work/darius/la-ade-insta-static/.opencode/opencode.jsonc`.
  - Wireframe project: keep `OPENPENCIL_MCP_DISABLED_TOOLS` (the 42-tool set).
  - Full-design project: omit `OPENPENCIL_MCP_DISABLED_TOOLS` so the server
    exposes the full surface to `@designer`.
- **Global off-switch:** the entry ships `disabled: true` and nothing else
  references the server; enabling it is always a deliberate per-session or
  per-project act. There is no `disabled_mcps` key in this config.

## Tool selection is a denylist of literal names

`OPENPENCIL_MCP_DISABLED_TOOLS` (comma list) keeps the wireframe posture. In 0.18.0
the surface is 127 tools with a design document open (117 in 0.17.0), plus five
deck-only tools that appear when a slides document is open; the list leaves
**exactly 42** enabled in either kind: build, layout, components, text,
verification. Off: variables and design-system plumbing, vectors, booleans,
diff/patches, icons, comments, settings, `eval`, AI image/vector generation,
specs, code export, and decks.

- Names are matched **literally**, so a renamed tool silently re-enables. After
  every OpenPencil upgrade: `openpencil tool list`, diff against the enabled set,
  regenerate the denylist, and verify the server starts clean with the expected
  count. Run it once with a design document and once with a slides document open,
  or the deck tools stay unseen.
- The **observation-loop variant** (a project where you iterate on an existing
  design with comments) adds the seven comment/selection tools back (83 disabled
  names: 78 in a design document plus the five deck tools).
- The full-design mode drops the denylist entirely; variables, components and
  `set_behaviour` become legitimate. Do not run full design under the wireframe
  set — it cannot express a design system.

## The loop (wireframe)

Run it in the session that has the MCP connected; the agent follows the steps
itself (the `open-pencil` skill carries the API detail):

1. `list_documents` → `open_document docs/design/<slug>.fig`, or `create_document`
   + `save_document` for a new file. One file per project, one page per flow.
2. Read the project before drawing: `openspec/**`, `docs/design/*.md`, the data
   types or fixtures that will fill the frames, existing components/routes.
3. One `render` (JSX) call per screen; auto-layout frames; frame names are
   PascalCase component names, layer names are the prop or data key.
4. Repeated anatomy becomes a component (`convert_to_components`) plus
   `create_instance` per occurrence — a card or row that appears twice is a
   component.
5. Fill with the project's **real** text via `batch_update` / `update_node`.
6. `export_image` on the frames and read the PNG back — that is the visual gate,
   not the JSX looking right.

## What leaves the editor

- The `.fig` committed under `docs/design/`.
- A **component map**: frame → component name, layer → prop/data key, plus the
  screens covered and the ones left open.
- For full design: exported JSX (`--style tailwind`) or tokens
  (`--format dtcg | tailwind`) for `@fixer`, and the CSS custom properties for
  the app's theme.

## Failure modes seen

- **Dead tool names after an upgrade** — the 0.16-era `pencil` prompt called five
  tools that 0.17 had renamed, so it failed at step 1. Regenerate and re-verify.
- **Silent unrestricted sessions** — regenerating only the global denylist left
  two project configs with full tool access. Update every config that repeats the
  entry.
- **Every enabled session pays** — omo-slim 3.0.10 removed per-agent `mcps`
  scoping and 3.0.11 restored it as a registration-time grant, but the active
  scoping on this host is native `agents.<id>.permissions`: an enabled server is
  visible to any agent that does not deny its `<server>_*` action. The wireframe
  set costs ~181 Code Mode tokens of instructions + catalog (measured
  2026-12-17), and `codemode: false` would put
  all 42 schemas (~9.5k tokens) into the session; keep the entry per session or
  per project and leave `codemode` at its default.
- **Reload after config edits** — plugin config and new plugin builds load at
  process start; after changing `oh-my-opencode-slim.json` or the MCP entry run
  `/reload`, or restart `opencode serve --service` for the background host.
