# Cookbook — agentic recipes

Recipes for tools and workflows Leo runs across projects. Each one is written to
be copied into a project, not remembered: setup that is easy to get wrong, the
loop that actually works, the verification that proves it, and the failure modes
that have already cost time.

## Recipes

Each recipe row carries a one-line prompt; the `full` link opens the longer copy-paste kickoff template in [`prompts/`](prompts/) with the placeholders and step list. They are not auto-injected — open or paste the one you need.

| Recipe | Problem it solves | Kind | Prompt |
| --- | --- | --- | --- |
| [agentation-vite](agentation-vite.md) | In-page annotation that reaches the agent, per session | Setup + per-session enable | `Run an Agentation annotation round on <project> for <route/screen>; follow ~/.config/opencode/cookbook/agentation-vite.md.` · [full](prompts/agentation-vite.md) |
| [openpencil-design](openpencil-design.md) | Wireframes and full design from one editor, without the wrong tool surface | Setup + decision layer | `Do a <wireframe\|full design> pass for <flow/screens> in OpenPencil; follow ~/.config/opencode/cookbook/openpencil-design.md.` · [full](prompts/openpencil-design.md) |
| [openspec-roadmap-sync](openspec-roadmap-sync.md) | A roadmap/status view that follows the change state instead of drifting | Procedure (generated artefact) | `Close out OpenSpec change <name> in <repo> and move the roadmap seal; follow ~/.config/opencode/cookbook/openspec-roadmap-sync.md.` · [full](prompts/openspec-roadmap-sync.md) |
| [roadmap-overview](roadmap-overview.md) | A concise answer to "where are we": milestones, dependencies and what is next, with one Mermaid graph | Procedure (read-only readout) | `Give me a concise roadmap overview of <repo> — milestones, dependencies and what is next, with a diagram; follow ~/.config/opencode/cookbook/roadmap-overview.md.` · [full](prompts/roadmap-overview.md) |
| [adversarial-docs-review](adversarial-docs-review.md) | Docs that claim more than the code does, found and fixed with evidence | Procedure (review pass) | `Run an adversarial documentation review of <repo>; follow ~/.config/opencode/cookbook/adversarial-docs-review.md.` · [full](prompts/adversarial-docs-review.md) |
| [vocabulary-standardization](vocabulary-standardization.md) | One concept under several names; retiring a term without half-renames | Procedure (rename + guard) | `Standardise <concept> to <word> in <repo>; follow ~/work/vocab/docs/method.md.` · [full](prompts/vocabulary-standardization.md) |
| [web-capture](web-capture.md) | A page as markdown that keeps the content and drops the boilerplate | Procedure (measured tool choice) | `Capture <URL> as markdown evidence for <question>; follow ~/.config/opencode/cookbook/web-capture.md.` · [full](prompts/web-capture.md) |
| [project-skills](project-skills.md) | A stack skill one project needs, without paying for it in every session | Procedure (catalog + install) | `Install the <skill> skill in <project>; follow ~/.config/opencode/cookbook/project-skills.md.` · [full](prompts/project-skills.md) |
| [kaneo](kaneo.md) | The project board from any session: ticket keys, workspace table, per-session enable, its context cost | Setup + per-session enable | `Do this Kaneo board action: <create\|move\|comment\|list> <card>; follow ~/.config/opencode/cookbook/kaneo.md.` · [full](prompts/kaneo.md) |
| [diagrams](diagrams.md) | Text diagrams that render in GitHub and Plannotator, with agent-readable source | Procedure (authoring + render check) | `Add a Mermaid diagram to <document> showing <relationship>; follow ~/.config/opencode/cookbook/diagrams.md.` · [full](prompts/diagrams.md) |
| [icons](icons.md) | One icon library per UI, real names via a project-local agent skill instead of an icon MCP | Setup + procedure (library + agent grants) | `Add or replace UI icons in <project> for <screens>; follow ~/.config/opencode/cookbook/icons.md.` · [full](prompts/icons.md) |
| [measure-mcps-cost](measure-mcps-cost.md) | What each OpenCode MCP costs in model context, project-local servers included | Procedure (measured cost) | `Measure the MCP context cost of <project>; follow ~/.config/opencode/cookbook/measure-mcps-cost.md.` · [full](prompts/measure-mcps-cost.md) |
| [zennotes](zennotes.md) | A project's vault folder, its ideas/todos kanbans, and the MCP cost before connecting | Setup (project enrollment) + procedure | `Enroll <project> in ZenNotes, or do <vault action>; follow ~/.config/opencode/cookbook/zennotes.md.` · [full](prompts/zennotes.md) |
| [project-specs](project-specs.md) | A functional handover document someone can rebuild from, with diagrams and images | Procedure (handover package) | `Create a project-specs handover package for <project>; follow ~/.config/opencode/cookbook/project-specs.md.` · [full](prompts/project-specs.md) |

## How a recipe is written

Every recipe has the same anatomy, so one can be read in two minutes:

1. **Use when / do not use** — the trigger and the cheaper alternative.
2. **One-time setup** — install, config, where the files land. Exact names and
   paths, never "configure it as usual".
3. **Per session or per run** — what is switched on and off, and how, so nothing
   is enabled globally that only one task needs.
4. **The loop** — the steps that repeatedly worked, with the commands.
5. **Verification** — the evidence that proves it worked (an exported image, a
   green gate, a generated file that matches its source), not "it looked fine".
6. **Failure modes** — what has already broken, and the check that catches it.
7. **Project knobs** — the two or three things a new project must change.

A recipe states facts that were verified, and says when something is a choice.
Where an upstream document is the reference (an API, a CLI), the recipe links to
it instead of copying it: one source of truth per fact.

## How recipes are found

`AGENTS.md` carries the index pointer and one rule — when a task matches a
recipe, read it first. A recipe is not a skill: nothing auto-injects it, and it
holds no procedure an agent must run unprompted. If a recipe turns out to be that
kind (a pass the agent should recognise mid-work), it gets a thin global skill
that points here rather than a second copy of the text.