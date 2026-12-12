# Mermaid diagrams in docs and Plannotator

One text format for diagrams that GitHub renders inline, Plannotator renders as an
interactive picture, and an agent can still read, diff and edit as text. Decision
(2026-12-09): **Mermaid only** — the interactive `.diagram.json` format is
deliberately not the default.

## Use when / do not use

- **Use** when a doc, plan or Inbox message needs a structure diagram — flow,
  sequence, state, ER, timeline — that humans read as a picture and agents must
  read or edit as text.
- **Do not use** for pixel-perfect design, wireframes or finished prototypes
  (`@pencil` / `@designer` own those); for spatial or byte-layout content where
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
  only copy of the information.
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
- **Inbox skew:** `plannotator inbox status --json` shows the serving and CLI
  versions; restart the Inbox after a CLI update so new cards use current code.

## Project knobs

- Which diagram types the project uses most (flowchart, sequence, ER, state).
- Inline fences versus shared `.mmd` files — and the directory for the latter.
- Whether the optional syntax skill is worth installing in that project.
