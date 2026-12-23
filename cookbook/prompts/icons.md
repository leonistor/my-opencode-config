# Kickoff prompt — add or replace UI icons

Copy the block below into a new session. Fill `<...>` placeholders. The recipe is the source of truth: [`../icons.md`](../icons.md).

```text
Work on icons in <project> using ~/.config/opencode/cookbook/icons.md — read that recipe first; it is the source of truth.

Context: <what the UI is, which screens need icons, and whether we are adding new icons or replacing named ones>. Master Icons is the default for new Astro/React work; keep any existing Lucide dependency unless I name icons to replace.

1. Inspect first: package manager and lockfile, Node version, framework, existing icon library and import style, lint/build/test commands, AGENTS.md. State the library, default size and corner before editing.
2. Install exactly one adapter — bun add @master/icons-astro or bun add @master/icons-react, never both and never a lookalike package name. Copy node_modules/@master/icons/skills/master-icons into .opencode/skills/master-icons; leave the global skills roots untouched.
3. No skill grant is needed in .opencode/oh-my-opencode-slim.json — oh-my-opencode-slim 3.0.10 removed skills_include_local/skills_add and OpenCode discovers project skills from .opencode/skills/ automatically. If the project denies skills via a skill.use policy or agent rules, allow master-icons for the UI-writing agents with agents.fixer.permissions / agents.designer.permissions rules { "action": "skill", "resource": "master-icons", "effect": "allow" } in .opencode/opencode.jsonc. Grant edits need a host reload — do not claim the skill works from a session started before the edit.
4. Look up every icon name in node_modules/@master/icons/dist/catalog.json with node node_modules/@master/icons/skills/master-icons/scripts/search.mjs "<meaning>" --limit 5 (or better-icons search). Never invent a name; if nothing fits, propose the closest match and wait.
5. Import by name. Use a fixed entry like @master/icons-astro/20/soft when one size and corner cover the UI; set size (16, 20 or 24) rather than resizing with CSS, and never override stroke-width in CSS. Keep one corner style per interface.
6. Accessibility: decorative beside visible text; aria-label on icon-only controls; label on a meaningful standalone icon. Preserve every control's accessible name when swapping icons. If I asked to replace icons, show the old-to-new mapping before editing and remove the old dependency only after nothing imports it.
7. Render one icon on a visible page and check currentColor plus light and dark mode, then remove the probe unless I want it. Run the project's lint, build and tests; report exact commands and exit codes.
8. If an icon needs a brand mark or a set outside Master Icons, use the better-icons CLI for lookup, keep that set isolated to one surface, and check the licence notice. Icons are not illustrations — use the project's illustration source for scenes and art.

Report the installed package, chosen defaults, icon mapping, skill grant state and verification results. Do not commit or push until I ask.
```
