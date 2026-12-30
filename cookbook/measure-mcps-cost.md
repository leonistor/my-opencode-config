# Recipe: measure MCP context cost

## Preamble: the concepts, briefly (numbers from this host, 2026-12-17)

- **MCP server** — an external tool server OpenCode connects to; it exposes tools and may
  return instructions at handshake. `exa` is 2 tools + 500 chars of instructions;
  `chrome-devtools` is 37 tools with no instructions; `zennotes` is 52 tools + a
  16,043-char guide. Servers live in `mcp.servers` (global or project config) or are
  registered by a plugin (`context7`, `gh_grep` here).
- **Skill** — a markdown instruction pack loaded on demand by the `skill` tool when its
  description matches the task. Its name + description sit in the always-on
  `skill-guidance` slice (50 skills here = 20,436 chars / 5,109 tokens); the full body
  enters only when invoked and then stays in the conversation like any tool result. A
  skill adds no tools and no handshake; a cookbook recipe costs nothing until read.
- **Context and rates (incl. cache)** — every model turn re-sends the whole prompt: system
  slices (`mcp-guidance`, `skill-guidance`, `codemode`, `AGENTS.md`), tool definitions,
  messages and tool results. A cached, unchanged prefix bills at the **cache-read** rate,
  much cheaper than fresh input; a miss/write bills as fresh input. On this host's
  orchestrator model (`deepseek-v4.1-flash` on Go): $0.15/M fresh input, $0.003/M cache
  read, $0.60/M output (peak windows bill 2×). Example: a 4,400-token instruction block
  over 200 turns = 0.88M prompt tokens ≈ $0.0026 at cache-read vs ≈ $0.13 fresh. Cached
  tokens are still in the context window every turn and trigger compaction earlier (this
  host compacts at a 50% buffer).
- **Code Mode** — OpenCode's default tool surface: instead of sending every tool schema,
  it gives the model an `execute` JavaScript tool, a built-in catalog, and one namespace
  line per MCP server. MCP tools are called as `tools.<server>.<tool>(...)` after
  `search` returns a tool's signature (~300–600 tokens for a tool or two; the tool result
  then stays in context).
- **`codemode: false`** — per-server opt-out: every tool description and JSON schema is
  sent directly on every turn instead of behind `search` (`zennotes`: 52 tools ≈ 8,953
  extra tokens). The recipe's direct columns price that.
- **Instructions vs tools vs catalog** — `initialize.instructions` is prose (normally the
  only large fixed MCP cost); tool definitions are schemas (hidden by Code Mode); the
  catalog is one `- server` namespace line (~2–6 tokens). A tool denylist trims tools,
  not instructions.
- **Disabled vs connected, project vs global, per-agent** — `"disabled": true` costs 0;
  `/mcps` → connect is runtime state (resets on service restart/reload) and does not edit
  config. A project's `.opencode/opencode.jsonc` merges over the global file; same-name
  server replaces wholesale. Per-agent `agents.<id>.permissions` rules with `<server>_*`
  actions allow or deny a server's tools, so a connected server can be hidden (and its
  instructions omitted) for agents denied all its tools (`context7`: denied on
  orchestrator/oracle/designer/fixer, allowed on `explorer`). oh-my-opencode-slim 3.0.10
  removed the preset `mcps`/`skills` lists that used to compile to these rules.
- **Estimates** — this recipe uses OpenCode's own estimator (chars/4 for text, chars/3.5
  for tool JSON), which matches `/context`; a provider tokenizer differs by a few percent.

**Use when** a project adds or inherits MCP servers and you need to know what they cost in
model context: before flipping one on, when `/context` shows a large `mcp-guidance` slice, or
after making a heavy server `disabled: true`. **Do not use** as an exact provider tokenizer
bill or to estimate tool-call output: it measures the standing prompt cost from
`initialize` + `tools/list` using OpenCode's own prompt estimator.

## What costs what (OpenCode V2, measured 2026-12-17)

- **Code Mode (`codemode: true`, the default).** A connected server the agent is allowed to
  use puts two things in the prompt:
  1. its `initialize.instructions` in the `mcp-guidance` slice, wrapped in a
     `<server name="...">` block with a one-line
     ``Use tools from this server through `execute` under `tools["name"]`.`` and 4-space
     indent;
  2. one namespace line (``- name``) in the `codemode` catalog (~2–6 tokens).
  **Tool schemas are not in the prompt.** A `search` fetches a tool's signature on demand
  (~300–600 tokens for a tool or two).
- **`codemode: false`.** Every tool's description and input schema is sent as a direct tool
  on every request. The table reports this as `Direct tool schemas` and `codemode:false
  total`. Do not set it unless a workflow needs the bare `<server>_<tool>` names.
- **`disabled: true`.** Zero. `/mcps` connect is runtime state: it does not edit config and
  resets on a service restart or config reload.
- **Per-agent filters.** A server's instructions are omitted when an agent's permissions
  deny every one of its tools. oh-my-opencode-slim 3.0.10 removed the per-agent `mcps`/`skills`
  arrays in `oh-my-opencode-slim.json`; 3.0.11 restored them as registration-time grants,
  but native `agents.<id>.permissions` rules in `opencode.jsonc` (`<server>_*` actions)
  still run after registration and are the active scoping on this host. On this host
  `context7_*` is denied on orchestrator, oracle, designer and fixer; `gh_grep_*` and `exa_*`
  are denied on oracle, designer and fixer (`exa_*` also on explorer; `gh_grep_*` is allowed
  on orchestrator and explorer); `open-pencil_*` is denied on oracle, explorer and fixer and
  allowed on orchestrator and designer. Built-in `plan`/`build` sessions see every enabled
  server.
- **Plugin-registered servers are not in the config file.** On this host
  `@upstash/context7-opencode` registers `context7` and `oh-my-opencode-slim` registers
  `gh_grep`; `opencode mcp list` shows them, but `opencode.jsonc` does not. Pass
  `--add name=url` to include them.

Numbers use OpenCode's prompt estimator: chars/4 for text slices, chars/3.5 for tool JSON.
That is what the `/context` breakdown reports (`mcp-guidance` 18,251 chars = 4,563 tokens).
A provider tokenizer differs by a few percent.

## One-time setup

The script lives beside this recipe:
`~/.config/opencode/cookbook/scripts/measure-mcps-cost.ts`. It needs only Bun (no
dependencies) and reads, for the project directory:

1. the global config `~/.config/opencode/opencode.json(c)`;
2. project configs walking the filesystem root down to the project — at each directory
   `opencode.json(c)` then `.opencode/opencode.json(c)`; a later same-name server replaces
   the earlier definition wholesale (V2 merge semantics), and deprecated top-level
   `mcp.<name>` entries are included with a warning.

It resolves `{env:...}` and `{file:...}` references without printing values, probes every
server in parallel (local stdio or remote Streamable HTTP: SSE responses, `Mcp-Session-Id`,
paginated `tools/list`), and reproduces the exact `mcp-guidance` block OpenCode emits
(wrapper line + indentation) so estimates match a live session.

| Flag | Use |
| --- | --- |
| `--all` | Also probe disabled servers (shows their cost if enabled) |
| `--add name=url` | Add a plugin-registered remote server not present in config |
| `--verbose` | List each server's five largest tools |
| `--timeout <ms>` | Per-server startup/catalog timeout (default 60000) |
| `--json` | Machine-readable output |
| `--project <dir>` | Run against a project from elsewhere (default: cwd) |

## The loop

```bash
cd <project>
bun ~/.config/opencode/cookbook/scripts/measure-mcps-cost.ts
```

1. **Read the table.** `Source` is `global`, `project` or `extra`; `State` is
   `enabled`/`disabled`. For each server: tool count, instruction chars, **Code Mode prompt
   tokens** (instructions block + catalog line), direct schema tokens, and the `codemode:false`
   total. Disabled servers show `—` until probed.
2. **Add plugin-registered servers** if `opencode mcp list` shows names not in the table:

   ```bash
   bun ~/.config/opencode/cookbook/scripts/measure-mcps-cost.ts \
     --add context7=https://mcp.context7.com/mcp \
     --add gh_grep=https://mcp.grep.app
   ```

3. **Measure candidates before enabling them.** Add the server to the project config with
   `"disabled": true`, then run with `--all`. A disabled server costs 0 today; its row shows
   what `/mcps` connect would add. A server the probe cannot reach shows `—` and an error,
   not zero — e.g. an OAuth remote returns 401 until you connect it via `/mcps`.
4. **Decide from instructions first.** In Code Mode the server's instruction block is the
   standing cost; tool count is paid only by the tools you actually `search`, and direct
   schemas are hidden. A tool denylist (e.g. OpenPencil's) trims search/schema surface but
   does not reduce its instruction block.
5. `--verbose` names the biggest tools; `--json` gives the full data for a report.

`measure-mcps-cost.ts --help` lists all flags.

## Verification

Two independent checks:

1. `opencode mcp list` — `○ name disabled` / `✓ name connected` matches the state column.
2. Live session slices: the script's Code Mode estimate must agree with what the running
   session's `mcp-guidance` slice contains. In an OpenCode session (`OPENCODE_SESSION_ID`
   is set in its shell), or use `/context` in the TUI for the same numbers:

   ```bash
   SID=${OPENCODE_SESSION_ID:?inside an OpenCode session}
   opencode api get "/api/experimental/session/$SID/context/usage" \
     | jq '.data.prompt.system[] | select(.label=="mcp-guidance" or .label=="codemode") | {label, chars, tokens}'
   opencode api get "/api/experimental/session/$SID/context/raw?includePrompt=true" \
     | jq -r '.data.parts[] | select(.slot=="system" and .title=="mcp-guidance") | .text' \
     | grep -o '<server name="[^"]*"'
   ```

Observed 2026-12-17 in an orchestrator session with `exa` + `zennotes` enabled:
`mcp-guidance` 18,251 chars / 4,563 tokens; raw tags `exa`, `zennotes`. The blocks were
exa 607 chars / 152 tokens and zennotes 17,600 chars / 4,400 tokens, with 44 chars of
wrapper (~11 tokens) around them. The script reported 154 for exa (152 + 2 catalog) and
4,404 for zennotes (4,400 + 4 catalog). After moving zennotes to `mcp.servers` with
`"disabled": true`, OpenCode's live reload announced "Namespaces no longer available:
`zennotes`" and "Instructions … no longer available: zennotes" — no restart, and the config
change alone proves the switch.

## Worked example: siterr (2026-12-17)

Run from `~/work/siterr` with `--all --add context7=… --add gh_grep=…`:

```bash
cd ~/work/siterr
bun ~/.config/opencode/cookbook/scripts/measure-mcps-cost.ts --all \
  --add context7=https://mcp.context7.com/mcp --add gh_grep=https://mcp.grep.app
```

It discovered global + `~/work/siterr/.opencode/opencode.jsonc` (the project adds
`chrome-devtools`, `freeicon`, `stock-fetcher`, `fontsource`). Results:

| Server | Source | State | Tools | Instr chars | Code Mode prompt tok | `codemode:false` total tok |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| open-pencil | global | disabled | 42 | 582 | 181 | 9,665 |
| kaneo | global | disabled | — | — | — | — |
| grimoire | global | disabled | 5 | 0 | 4 | 722 |
| exa | global | enabled | 2 | 500 | 154 | 885 |
| zennotes | global | disabled | 52 | 16,043 | 4,404 | 12,964 |
| chrome-devtools | project | enabled | 37 | 0 | 6 | 10,448 |
| freeicon | project | enabled | 33 | 0 | 4 | 6,480 |
| stock-fetcher | project | enabled | 1 | 0 | 5 | 322 |
| fontsource | project | enabled | 8 | 0 | 4 | 2,780 |
| context7 | extra | enabled | 2 | 1,761 | 492 | 2,124 |
| gh_grep | extra | enabled | 1 | 0 | 3 | 847 |

Takeaways:

- **7 enabled servers, 84 tools, ~668 Code Mode prompt tokens** for a session allowed all
  seven; direct schemas would be ~23,886 tokens if every server were `codemode:false`.
- The project's own four servers add **19 prompt tokens per session allowed all of them**
  (catalog lines only: 6 + 4 + 5 + 4) even though their 50 tools hide ~20k direct schema
  tokens behind Code Mode. Code Mode hides schema cost; it does not defer the instruction
  or catalog cost for a session that has the servers connected.
- `context7` is denied on `orchestrator`/`oracle`/`designer`/`fixer` via native
  `agents.<id>.permissions` in `opencode.jsonc` (3.0.10 replaced the old preset
  `!context7` syntax; 3.0.11 restored that syntax as a registration-time grant,
  while these native rules remain the active scoping here), so an orchestrator
  session pays ~176 tokens (exa + gh_grep + project four); `explorer`'s
  remaining MCPs are context7 + gh_grep (~495).
  Built-in plan/build sessions see all enabled servers.
- `kaneo` returned `HTTP 401: Missing or invalid token — needs OAuth sign-in`; the probe
  could not measure its 42 tools (log-recorded) while disconnected. Its recipe estimates
  ~7–8k tokens with `codemode:false`; sign in and rerun while connected for the real row.
- `zennotes` is the outlier: 4,404 of its 4,404 Code Mode tokens are the instructions block
  (4,400); disabling it removes almost the entire standing prompt cost of the global set.

## Failure modes

- **V1 server placement still loads but is deprecated.** `zennotes` briefly lived at
  `mcp.zennotes` with `"enabled": true`; `opencode mcp list` showed it connected, yet V2's
  documented shape is `mcp.servers.zennotes` with `"disabled": true`. The script warns on
  top-level `mcp.<name>` entries. Never use `opencode mcp add --global`: it writes a stray
  V1-shaped `opencode.json` instead of editing `opencode.jsonc`.
- **OAuth servers cannot be measured while disconnected.** A 401 is reported as `—` plus
  "needs OAuth sign-in (/mcps) or auth header", never as zero cost. Connect first, rerun.
- **Plugin MCPs are invisible to config-only scans.** `context7` and `gh_grep` have no
  `opencode.jsonc` entry on this host. `opencode mcp list` is the cross-check; `--add` brings
  them into the table.
- **Config-enabled is not session-paid.** Instructions are omitted only when an agent's
  permissions deny every tool; native agent permission rules (formerly omo-slim's `mcps`
  lists) change the bill.
  Verify against a live session rather than summing the table blindly.
- **Tool counts drift.** `chrome-devtools` logged 3, 33 and 37 tools across versions, and
  OpenPencil's count depends on its env denylist and document type; ZenNotes is 52. Re-run
  after upgrades, and run `--all` — it spawns servers, so expect cold `npx`/`uvx` starts
  (raise `--timeout` if needed).
- **Counting raw `instructions` understates the prompt.** OpenCode adds the wrapper line and
  4-space indent: zennotes is 16,043 raw chars → 17,600 chars emitted (+~89 tokens). The
  script counts the emitted block; a raw `instructions.length` check misses this.
- **Direct schema tokens are an estimate.** They use JSON length / 3.5; use them to compare
  servers, not to predict a provider invoice. `mcp-guidance` + `codemode` slices from
  `/context` are the authoritative live figures.

## Project knobs

- **Where project MCPs live:** `.opencode/opencode.jsonc` → `mcp.servers.<name>` with the
  full definition (`type`, `command`/`url`, `environment`/`headers`). A project entry
  replaces a same-name global server wholesale.
- **Ship heavy/rare servers `disabled: true`:** opt in per session with `/mcps` → connect.
  On this host: `open-pencil`, `kaneo`, `grimoire` and now `zennotes`. The row's Code Mode
  number is what connecting costs; `/mcps` does not edit the file.
- **Keep `codemode` at its default (`true`).** Set `codemode: false` only if a workflow needs
  the bare `<server>_<tool>` names; the table quantifies the price.
- **Server names are cheap-facing:** the namespace line and wrapper use the normalized name
  (`[^A-Za-z0-9_-]` → `_`). Tool schemas and instruction text are where the cost is.
- **Project scope is the point:** put a server in the project config rather than the global
  one so other projects do not pay its instructions or catalog entry. siterr's four content
  servers are the working example.
