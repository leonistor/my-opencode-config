# Kickoff prompt — project-local skill install

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../project-skills.md`](../project-skills.md).

```text
Install the <skill-name> skill in <project> using ~/.config/opencode/cookbook/project-skills.md — read that recipe first; it is the source of truth.

Context: <what the session needs the skill for, and the project path>.

1. Check ~/.agents/skills-available/INDEX.md for the skill and confirm it is stack knowledge, not a workflow skill that belongs global. If a subagent already owns the capability, stop and say so instead of installing.
2. If it is not in the catalog, install it under ~/.agents/skills first, test it in a real session, then move it into skills-available and regenerate INDEX.md — review the generated diff, never hand-edit rows. Note any outside source in RESOURCES.md.
3. In the project: mkdir -p .opencode/skills and cp -R ~/.agents/skills-available/<name> .opencode/skills/. Never mv, never symlink, never install into ~/.config/opencode/skills or ~/.agents/skills — that brings the per-session cost straight back.
4. Verify in a new session that the skill id resolves, git ls-files .opencode/skills shows the directory, git check-ignore -v does not, and the global inventory is unchanged.
5. Stage the skill and any INDEX.md change; name the exact file set in the report.

Report the skill id, the verification evidence and any catalog change. Do not commit or push until I ask.
```
