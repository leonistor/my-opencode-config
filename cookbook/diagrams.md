# Mermaid diagrams in docs and Plannotator

One text format for diagrams that GitHub renders inline, Plannotator renders as an
interactive picture, and an agent can still read, diff and edit as text. Decision
(2026-12-09): **Mermaid only** — the interactive `.diagram.json` format is
deliberately not the default.

## Use when / do not use

- **Use** when a doc, plan or Inbox message needs a structure diagram — flow,
  sequence, state, ER, timeline — that humans read as a picture and agents must
  read or edit as text.
- **Use** for an architecture overview of an existing **Python or TS/TSX repo with
  real module structure** — start from the optional ArchiLens draft (see "Repo
  overview" below). Skip it for Astro/MDX-only sites, single-module repos or
  flat script folders where it draws no useful arrows.
- **Do not use** for pixel-perfect design, wireframes or finished prototypes
  (`cookbook/openpencil-design.md` / `@designer` own those); for spatial or byte-layout content where
  position carries meaning (plain ASCII is cheaper); or when pinned comments on
  individual diagram parts matter more than GitHub rendering — that is the
  separately installed Plannotator `diagram` skill, not this default.
- Why one format: GitHub renders exactly four diagram syntaxes in markdown
  (mermaid, geoJSON, topoJSON, ASCII STL) — D2, PlantUML and DOT show as plain
  fences. Plannotator renders `mermaid` fences in plans and documents, `.mmd`
  / `.mermaid` files in its diagram viewer, and `mermaid` fences in Inbox
  messages. A small diagram is ~10–50 tokens as Mermaid source; an SVG carrying
  the same information costs thousands of path-coordinate tokens to an agent.

## One-time setup

- **No renderer to install.** GitHub and Plannotator supply it; the source is
  an ordinary fenced block.
- The only agent-side instruction is a thin global skill,
  `~/.agents/skills/mermaid-diagrams/SKILL.md` (model-invocable, ~287 tokens).
  It points here and holds no copy of this recipe.
- Optional syntax reference only if recall becomes a recurring problem:
  `asm install github:sickn33/antigravity-awesome-skills:skills/mermaid-expert`
  (~600 tokens, unverified). Not installed by default.
- Local headless rendering (PNG/SVG for use *outside* GitHub and Plannotator)
  needs Mermaid CLI 12 + Chromium. Generated images are an output, never the
  only copy of the information. Pele (`npm install pele`, https://pele.run) is a
  zero-dependency SVG-only alternative for that last case — it has no CLI (call
  `render()` from a script), its CSS-variable theme needs an inlined `<style>`
  in a standalone file, and its own layout means its output is not a proxy for
  what GitHub/Plannotator will show.
- Where source lives: inline ` ```mermaid ` fences beside the prose that
  explains them. Use a standalone `.mmd` only when several documents share one
  diagram.

## Per session or per run

- The `mermaid-diagrams` skill auto-triggers when a doc, plan or Inbox message
  needs a diagram and points here; this recipe is not injected every session.
  Agents write the fence directly — no runtime setup.
- In an Inbox message a `mermaid` fence draws itself; attach a `.mmd` file
  instead when the diagram is large enough to want pan/zoom.

## The loop

1. Write the diagram inside a ` ```mermaid ` fence next to the paragraph that
   explains it. Keep labels short — Mermaid 12 wraps at ~140 px.
2. Render-check before handing over: GitHub/Plannotator preview, or
   `mmdc -i diagram.mmd -o diagram.svg` when a local CLI is available.
3. For review in Plannotator, run `plannotator annotate doc.md` (the fence has
   a source ↔ rendered toggle), or attach the `.mmd` to an Inbox reply with
   `plannotator_inbox send_message` and `attachments: ["path/to/diagram.mmd"]`.
4. Commit the source. Do not commit a generated SVG/PNG as the sole artefact.

## Repo overview (optional — ArchiLens)

For an existing Python or TS/TSX codebase, a local static pass beats drawing boxes
from memory. ArchiLens (0.19.1, tested 2026-12-16) parses imports with Tree-sitter
and emits C4-ish Mermaid: L0 system context, L1 modules, L2 per-module components.
No key, no config, no install:

```sh
uvx archilens analyze --repo . --no-ai -o out --format mermaid
```

- `out/L1_module_architecture.md` is the overview; `out/L2_<module>_components.md`
  drills into one module; `out/L0_system_context.md` lists external systems found
  from third-party imports (e.g. S3 from an AWS SDK import). `--no-ai` leaves L3
  process flows empty — the static levels are what this recipe uses.
- `archilens init` (which writes `.archilens.yml` for capabilities, rules and CI)
  is not needed for a diagram; skip it unless the project already has one.
- **Scope:** good on Python packages and TS/TSX monorepos (`argus-forge`,
  `grimoire`, `docs-conta`, `remindit`). It does **not** parse `.astro` or `.mdx`,
  so Astro sites lose their pages and components; dozens of flat root Python
  scripts collapse into one `Root` box at L1 (drill into `L2_root_components.md`,
  `--module <name>`, or point `--repo` at one package); a single-module repo is
  one box.
  Tracked `.agents` / examples folders can appear as a module — trim them.
- Take the useful part into the loop above: curate one ` ```mermaid ` fence,
  render-check it, and commit the source — not the whole `out/` folder.
- Upstream: `https://github.com/saurabh-oss/archilens` (single-maintainer 0.x; its
  site footer says MIT while its `LICENSE` is Apache-2.0). Treat the output as a
  draft to verify, never as the architecture of record.

## Verification

- GitHub's Mermaid version is pinned by GitHub and may lag the current release:
  put `info` alone in a ` ```mermaid ` fence in a real repo file and read the
  rendered version. GitHub runs strict sanitization — `click` callbacks are
  disabled.
- In Plannotator, open the markdown and switch to rendered view. Unrenderable
  source silently falls back to the plain fence, so a fence that stays a fence
  means a syntax error, not a renderer problem.
- An empty or closed review is not a render pass: it is "no annotation". Record
  the diagram as pending and verify another way (GitHub preview or `mmdc`).
- With a local CLI, a successful `mmdc` run is the syntax check; compare the
  rendered picture against the relationship the prose claims.
- Evidence, not copied detail:
  `https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams`,
  `https://github.blog/2022-02-14-include-diagrams-markdown-files-mermaid/`,
  `https://github.com/backnotprop/plannotator/blob/main/docs/agent-guides/annotate.md`.

## Failure modes

- **Silent fallback:** invalid Mermaid stays a code block on GitHub and a
  source fence in Plannotator. The render check is the only thing that catches
  typos.
- **Version lag:** GitHub's Mermaid may reject syntax accepted by a newer local
  CLI; check with the `info` fence before blaming the source.
- **Layout churn:** Mermaid 12 defaults to ELK (was Dagre); a small edit can
  reshuffle the whole diagram. Pin the local CLI version when layout matters.
- **Wrong format:** D2, PlantUML and DOT do not render on GitHub; DOT renders
  in Plannotator only. Do not promise a GitHub-rendered picture for them.
- **Limits:** source caps around 50k characters and ~500 edges (v12 defaults);
  very large diagrams fail to render.
- **ArchiLens blind spots:** `.astro` and `.mdx` files are not parsed; a flat
  Python root collapses to one module at L1; `--no-ai` produces no L3 flows.
  Never read an omitted node as "unused" — check the source or the L2 detail.
- **Inbox skew:** `plannotator inbox status --json` shows the serving and CLI
  versions; restart the Inbox after a CLI update so new cards use current code.

## Project knobs

- Which diagram types the project uses most (flowchart, sequence, ER, state).
- Inline fences versus shared `.mmd` files — and the directory for the latter.
- Whether the optional syntax skill is worth installing in that project.
- Whether the project uses the optional ArchiLens repo-overview step (Python/TS
  repos with real module structure only).
