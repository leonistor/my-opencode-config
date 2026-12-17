# Kickoff prompt — ZenNotes enrollment / vault work

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../zennotes.md`](../zennotes.md).

```text
Enroll <project> in ZenNotes, or do this vault action: <add an idea / move a row / list what is open>. Use ~/.config/opencode/cookbook/zennotes.md — read that recipe first; it is the source of truth.

Context: project path <project>; requested action <...>; target kanban <ideas / todos / whichever exists>.

1. Enrollment: if .opencode/zennotes.json has no "folder", run `zn status --json` and `zn folder list --json` (inbox subfolders only; ignore trash). Match the project folder; ask before creating inbox/<repo-name> or when more than one matches. Check for <folder>/ideas.base and <folder>/todos.base with `zn base list --json` — never by title. Report missing boards; do not replace a kanban with `zn base create` (it only makes a Name+Table base).
2. Write .opencode/zennotes.json as {"folder": "<folder>"} and report the folder, the boards found, and the MCP cost line: ZenNotes MCP is off by default; connecting it adds ~4,400 tokens to every turn of this session (16k-char instructions block; ~12,964 with codemode:false), and resets on service restart.
3. Do the work with `zn` (zero prompt cost). Connect MCP only if this session needs its surface (comments, assets, list_tasks over record pages): ask me to run /mcps -> zennotes -> connect and give the cost line first. Never change `disabled` in opencode.jsonc, never set codemode:false, never run `opencode mcp add --global`.
4. Loop: ideas -> <folder>/ideas.base, todos -> <folder>/todos.base. Short Name cell, Status "To do"; long brief in the record page body; subtasks as "- [ ] ... #<tag>" checkboxes. Read with `zn base rows "<db path>" --json` / `zn read "<page path>"`; write with `zn base add "<db path>" --set "Name=..." --set "Status=To do" --body -` or MCP create_record. Never edit data.csv/schema.json or a page's frontmatter by hand.
5. Verify with `zn base rows "<db path>" --json` (row + page) and `zn read "<page>"` (frontmatter shows Status, body has the brief). `zn list` and `zn task list` do not see .base record pages/tasks — do not use them as proof; MCP `list_tasks({ tag })` or `zn base rows` is the evidence.
6. Report the folder, boards, record/page path and verification. Do not commit or push until I ask.
```
