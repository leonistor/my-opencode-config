# Kickoff prompt — MCP context cost audit

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../measure-mcps-cost.md`](../measure-mcps-cost.md).

```text
Measure the MCP context cost of <project> using ~/.config/opencode/cookbook/measure-mcps-cost.md — read that recipe first; it is the source of truth.

Context: project path <project>; reason <before enabling a server / trim a heavy session / audit a project with extra MCPs>; known plugin-registered servers from `opencode mcp list` <names/urls or none>.

1. From <project>, run `bun ~/.config/opencode/cookbook/scripts/measure-mcps-cost.ts --verbose`. Add `--add name=url` for plugin-registered servers not present in config (on this host: context7=https://mcp.context7.com/mcp and gh_grep=https://mcp.grep.app). Add `--all` when you need the cost of disabled servers, and `--timeout 120000` if a cold npx/uvx server times out.
2. Report the per-server table (source, state, tools, instruction chars, Code Mode prompt tokens, direct schema tokens, codemode:false total) and the enabled totals. Call out every error: an OAuth 401 is unknown cost, not zero.
3. Separate the per-agent picture: MCP access is scoped by native `agents.<id>.permissions` rules (`<server>_*` actions) in opencode.jsonc or `mcp.use` policies (oh-my-opencode-slim 3.0.10 removed preset `mcps`/`skills` lists). On this host context7_* is denied on orchestrator/oracle/designer/fixer, gh_grep_* on oracle/designer/fixer, exa_* on explorer/oracle/designer/fixer, and open-pencil_* on oracle/explorer/fixer; built-in plan/build see every enabled server.
4. Verify against a live session using the context usage/raw API described in the recipe's Verification section (or /context in the TUI): mcp-guidance chars/tokens and the `<server name="...">` tags must agree with the script's instruction-block estimates.
5. Do not edit any MCP config as part of the audit; present the table and a recommendation (what to leave enabled, what to set disabled: true) and let me pick. Do not commit or push until I ask.
```
