# Icons — one library per UI, a slim lookup path for agents

Decision (2026-12-18): **Master Icons is the default for new Astro/React work**;
Lucide stays in existing projects; `better-icons` CLI is the lookup layer for
mixed sets and brand names. This is a default, not a ban on other libraries.

One source of icons per surface, chosen before the first import. The agent side is deliberately thin: a project-local skill and a CLI/ catalog lookup, not an always-on MCP server. The failure this recipe prevents is an agent inventing an icon name, resizing a drawing until it blurs, or mixing three visual languages in one UI.

## Use when / do not use

- **Use** when adding, finding, replacing or reviewing UI icons in an app the agent edits — especially Astro or React, and especially when the agent must pick the exact icon name.
- **Use** when an existing project already has an icon library and the question is whether to keep, extend or replace it.
- **Do not use** for illustrations or stock art (`freeicon-mcp` in `siterr` owns that), favicons/app icons/brand assets, or custom pixel-perfect glyphs (`cookbook/openpencil-design.md` / `@designer`). Do not use for diagrams — that is `cookbook/diagrams.md`.
- **Vocabulary, settled early:** **Master Icons** = `icons.master.co` / `master-co/icons` / npm `@master/icons-*`. It is **not** "Mastericons" (`mastericons.com`), a different product with its own MCP server. "Icon" (a monochrome UI glyph) is not "illustration" (a scene/art asset) and not a "brand mark" (fixed logo geometry, with its own notices).

## What the research actually found (2026-12-18)

### Master Icons — `https://icons.master.co/`, `github.com/master-co/icons`

- 955 named icons, 8,595 SVG files. Each icon is drawn separately at 16, 20 and 24 px; corners `sharp` / `soft` / `rounded` change the geometry, not just the join. Stroke 0.75–2.5 in 0.25 steps, with cutouts redrawn, not thickened. Monochrome `currentColor`.
- Six packages, one version: `@master/icons` (SVG + JS core), `@master/icons-react` (React 18/19), `@master/icons-vue` (3.5+), `@master/icons-svelte` (5), `@master/icons-preact` (11), `@master/icons-astro` (Astro 7). Install **exactly one** adapter; it brings the core. Core needs Node 22+, Astro package needs Node 24+.
- Entries: **dynamic** (`@master/icons-react`) carries all nine drawings and accepts `size` / `corner` / `strokeWidth`; **fixed** (`@master/icons-react/20/soft`) ships one drawing and less code; **native** (`@master/icons-react/native/20/soft/search`) is one original drawing. Tree-shaking removes unused icons.
- Agent tooling is first-party and small: `llms.txt` / `llms-full.txt` plus `.md` editions of every guide; an agent skill at `node_modules/@master/icons/skills/master-icons/SKILL.md` (one file + `scripts/search.mjs`) that looks names up in `node_modules/@master/icons/dist/catalog.json` so the agent never invents one. **No MCP server.** The site itself offers a paste-into-agent setup prompt.
- License: MIT code and original drawings; adapted drawings, brand artwork and research credits are listed in `THIRD_PARTY_NOTICES.md`. 89 brand marks, 18 with outline versions. Redistributing a single drawing extracted from a ZIP must include its notices.
- Maintenance: npm `@master/icons` 1.0.7, published 2026-12-08; repo created 2026-11-15, ~17 stars, 3 forks, 0 open issues, last push 2026-12-11; extensive CI described in the README. **Very new** — that is the main risk, not a proven track record.

### Lucide — `github.com/lucide-icons/lucide`

- 1,600+ icons in the README body (its repo description says 2000+ — treat the count as approximate). ISC license; `lucide-react` 1.94.0, plus `@lucide/astro`, `@lucide/vue`, `@lucide/svelte`, `lucide-static`, `lucide-react-native` and more.
- Mature and huge: ~26.6k stars, ~1.8k forks, active in December 2026. No first-party agent skill or `llms.txt`; name lookup is via the website or the installed package. Lucide **refuses brand logos** by policy.

### Iconify + `better-icons` — the cross-library lookup layer

- Iconify spans 200+ icon sets; `better-icons` offers `search <query>` / `get <id>` from the CLI and an optional MCP server with eight tools (`search_icons`, `get_icon`, `find_similar_icons`, `recommend_icons`, `sync_icon`, `scan_project_icons`, ...). Package 1.0.4, MIT.
- On this machine `better-icons` is **not on PATH**; its skill lives unloaded in `~/.agents/skills-available/` (catalog row: "Finding and fetching icons from Iconify's 200+ icon sets, CLI or MCP").
- `siterr` chose `freeicon-mcp@0.1.4` on 2026-12-13 as its **illustration** source (Iconify, Wikimedia SVG, Openverse, CC0 museum art, can draw an SVG to spec), project-local and enabled by default since 2026-12-14. Its own rule: one source per project so a mold does not mix styles.
- MCP servers have a standing context cost (see `cookbook/measure-mcps-cost.md`); the CLI and the project-local skill do not.

### The last two months of Leo's projects (verified)

- **Lucide is the de facto default in active work:** `argus-forge/web` `lucide-react ^1.72.0`; `grimoire` `lucide-react ^0.462.0` (plus favicon-fallback work on 2026-11-29); `hct-site/hct-themed/web` `lucide ^1.8.0`; `remindit-app-pwa` `lucide-react ^1.34.0`; `al-yo-bo`, `kaneo`, `shark-ui`, Payload templates, many `hct-site` Astro themes.
- **Iconify in Astro templates:** `@iconify-json/mdi`, `/tabler`, `/ion`, `/fa-brands`, `/material-symbols-light` in `flymovie` templates and `incluud-website`; Tabler React in `twenty` and several Payload backends.
- **Agentic icon work already happened:** an OpenPencil task loaded the `better-icons` skill to replace two notification icons with an Iconify icon — planned, not verified as applied. `siterr` recorded `freeicon-mcp` as illustration source and added icon links to its blueprints (2026-12-17).
- No project uses Master Icons yet. That is a greenfield slot, not a migration.

## Why this default (options considered)

The choice below was settled on 2026-12-18. The alternatives stay valid per
project; the recipe names a default so agents do not improvise one each time.

| Option | What it changes | Cost / risk |
| --- | --- | --- |
| **A. Master Icons for new Astro/React UI (chosen)** | One adapter per framework, optical sizes, first-party skill + catalog lookup; agents get correct names without an MCP. Keep Lucide in existing projects. | New project (1.0.7, ~1 month old, 17 stars); brand marks and adapted drawings carry notices; Astro needs Node 24+. |
| **B. Lucide as the default** | Matches nearly every active repo already; huge ecosystem; `@lucide/astro` exists. | No first-party agent skill — the recipe must supply the "never invent a name" rule itself; no brand logos. |
| **C. Iconify + `better-icons` CLI as the default** | One lookup tool across 200+ sets; can fetch brand marks and mixed styles; no network MCP needed for CLI use. | Style drift (mixing sets); requires discipline on "one set per project"; CLI must be installed (`bun add -g better-icons`). |
| **D. No default — recipe documents all three** | Maximum freedom, no adoption decision now. | Agents still improvise per project; the "one source per project" rule does all the work. |

**Chosen: A, with B as the compatibility path and C as the discovery tool for mixed/brand work.** Existing repos stay untouched; new Astro/React projects get the only library with built-in agent guidance; no MCP is paid for just to look up a name.

## One-time setup

- Inspect before editing: package manager and lockfile, Node version, framework, existing icon library and import style, lint/build/test commands, `AGENTS.md`.
- Install **one** library package with the project's package manager: `bun add @master/icons-astro` **or** `bun add @master/icons-react` (never both, never a lookalike package name). Keep an existing `lucide-*` dependency until the owner names icons to replace.
- Copy the shipped agent skill into the project, not the global skills root, following `cookbook/project-skills.md`:
  `cp -R node_modules/@master/icons/skills/master-icons .opencode/skills/master-icons`
  and commit it. Keep `~/.agents/skills` and `~/.config/opencode/skills` untouched.
- **No grant needed.** oh-my-opencode-slim 3.0.10 removed `skills_include_local`
  and `skills_add` from `oh-my-opencode-slim.json`; 3.0.11 restored them as
  registration-time selectors. OpenCode discovers project skills from
  `.opencode/skills/` automatically and the base policy allows them.
  If the project denies skills with a `skill.use` policy or an agent rule, allow
  `master-icons` for the UI-writing agents in the project's
  `.opencode/opencode.jsonc`:

  ```jsonc
  "agents": {
    "fixer": {
      "permissions": [
        { "action": "skill", "resource": "master-icons", "effect": "allow" },
      ],
    },
    "designer": {
      "permissions": [
        { "action": "skill", "resource": "master-icons", "effect": "allow" },
      ],
    },
  }
  ```

  Everything is allowed by default; to keep the skill to the UI-writing agents,
  add the allows above and deny `master-icons` on `orchestrator`. Grant and
  prompt edits need a host reload to take effect.
- If `better-icons` is needed beside the shipped skill, install the CLI globally
  (`bun add -g better-icons`) and skip its MCP setup unless a session is
  search-heavy.

## Per session or per run

- The skill loads on description match; the agent searches a real name before importing, e.g. `node node_modules/@master/icons/skills/master-icons/scripts/search.mjs "arrow left" --limit 5` (or `better-icons search arrow --limit 10`).
- Read a single guide from `https://icons.master.co/llms.txt` when needed; do not paste `llms-full.txt` into the prompt.
- Choose a fixed entry when the UI uses one size and corner consistently; use the dynamic entry only when `corner` / `strokeWidth` must vary.
- For an existing library, leave it in place unless the owner names icons to replace; map each named icon to the closest new name and show the mapping before editing.

## The loop

1. Inspect the project and state the chosen library, default size and corner.
2. Look up every icon name in the installed catalog or CLI — never guess it.
3. Import by name; set `size` (16/20/24) instead of resizing with CSS; keep one corner style; never override `stroke-width` in CSS.
4. Keep accessibility: decorative beside text, `aria-label` on icon-only controls, `label` on a meaningful standalone icon.
5. Render one icon on a visible page, check light and dark mode and text-color inheritance, then remove the probe unless the owner wants it.
6. Run the project's lint, build and tests; commit the source, not generated icon assets.

## Verification

- The imported name appears in the installed catalog (skill script or `@master/icons/catalog`), not just in the agent's memory.
- The icon draws in `currentColor`, at its native optical size, in both themes; the accessible name of every control is unchanged after a swap.
- `git ls-files .opencode/skills` shows the copied skill; `~/.agents/skills` does not contain it.
- In a fresh `fixer` or `designer` session the `master-icons` skill resolves; a
  grant change needs a host reload, so do not test it in the same session.
- Lint/build/test green, with exact commands and exit codes recorded.

## Failure modes

- **Invented names.** Names are not portable between libraries. Always search the installed catalog first; if nothing fits, propose the closest match.
- **CSS scaling.** `width`/`height` or `transform` breaks optical tuning; `stroke-width` in CSS bypasses the redrawn geometry. Set `size` / `strokeWidth` on the component.
- **Mixed languages.** Two icon sets in one UI drift; keep one source per surface (`siterr`'s recorded rule).
- **Accessibility regressions.** Replacing an icon must not drop a control's accessible name.
- **Licence notices.** Master Icons' adapted drawings and brand marks need their notices when redistributed; Lucide has no brand logos.
- **Name collision.** `icons.master.co` ≠ `mastericons.com`; `@master/icons-*` is the real npm family.
- **New-library risk.** Master Icons is ~1 month old; re-check releases and maintenance before making it a multi-project standard.
- **Skill not visible to an agent.** OpenCode discovers `.opencode/skills/` automatically (omo-slim 3.0.10 removed `skills_include_local`/`skills_add`; 3.0.11 restored them as registration-time selectors); a `skill.use` policy or an agent deny rule can block activation. Restore it with an `agents.<id>.permissions` rule `{ "action": "skill", "resource": "master-icons", "effect": "allow" }` in the project's `.opencode/opencode.jsonc`; grant edits need a host reload. Do not conclude the skill is broken from a session started before the edit.
- **MCP context cost.** Prefer the skill + CLI over an icon MCP server for ordinary work.

## Project knobs

- The one library and adapter (and whether existing libraries stay for legacy screens).
- Default optical size and corner style; fixed vs dynamic entry.
- Discovery tool: shipped skill/CLI vs Iconify `better-icons`; whether an MCP is justified.
- Which agents get the skill (base permissions allow all; restrict with `agents.<id>.permissions` or a `skill.use` policy if needed).
