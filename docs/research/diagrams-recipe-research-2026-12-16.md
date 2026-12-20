# Research — upgrading the diagrams recipe with GitDiagram

Date: 2026-12-16. Scope: does GitDiagram improve `cookbook/diagrams.md`, what alternatives exist, and what should change. No file was edited yet.

## What the recipe does today

`cookbook/diagrams.md` decides **Mermaid only**, because it renders on GitHub and in Plannotator and stays text-editable for agents. The loop is: write a ` ```mermaid ` fence → render-check → review in Plannotator (or attach `.mmd`) → commit the source. There is no "where does the diagram's content come from" step for an existing codebase; an agent currently has to read the repo and draw the overview itself.

## GitDiagram — verified 2026-12-16

- `ahmedkhaleel2004/gitdiagram`: **20,167 stars**, MIT, last push 2026-12-16. Active.
- Swap `hub` for `diagram` in a GitHub URL (`gitdiagram.com/owner/repo`), or ask a browser for `gitdiagram.com/owner/repo.md` — the `.md` page returned **an overview, a Mermaid `flowchart`, a component list with repo paths, and a connections list with evidence paths**. It also serves `/video` (ignore for diagrams).
- Remote MCP at `https://gitdiagram.com/mcp`, no auth for public repos. Agent tools cover stored diagrams, Mermaid source, search and videos.
- Pipeline (`docs/architecture.md`): fetch default-branch tree + README → sample bounded source excerpts → LLM returns a strict graph → server validates identifiers/limits and **every linked path against the repo** → deterministic Mermaid compiler → cached artifact. Regenerations are on request, so a diagram can be stale relative to new commits.
- Draft quality: dashed edges mark inferred (unsampled) connections; boxes carry file paths; the whole thing is a **high-level architecture summary**, not a sequence/ER/flow diagram.
- Caveats: GitHub-only, default branch only, sampled source (so modules can be missing — a box with no arrows does not mean "unused"), cached, and for private repos a GitHub token is given to a third-party hosted service whose model sees code excerpts. Self-hosting needs Bun, R2, Redis and an OpenAI/OpenRouter key.
- Raw `.md` output is verbose (subgraphs, `classDef` palette, `click node "https://github.com/..."` links). GitHub strips `click` directives, so pasted output should be **curated/trimmed** and the link to the GitDiagram page kept in prose, not the raw 30-node graph.

## Other candidates

| Tool | Family | Output / agent path | Private code | Maturity (2026-12-16) | Cost |
| --- | --- | --- | --- | --- | --- |
| [**GitDiagram**](https://github.com/ahmedkhaleel2004/gitdiagram) | LLM architecture summary | Mermaid source via `.md` or MCP, file links, validated paths | GitHub token to their service | 20.2k ★, MIT, active | Free public; self-host with own keys |
| [**DeepWiki**](https://deepwiki.com) (Cognition) | LLM wiki + architecture diagrams | `deepwiki.com/<owner>/<repo>`; [MCP](https://docs.devin.ai/work-with-devin/deepwiki-mcp) `mcp.deepwiki.com/mcp` (no auth, public) returns wiki prose + Q&A; more navigation than Mermaid export | Via Devin account | Hosted service; [info repo](https://github.com/CognitionAI/deepwiki) (110 ★, last push 2025-05) | Free public; paid private |
| [**Eraser DiagramGPT**](https://www.eraser.io/diagramgpt) | Prompted AI diagram | Editable diagram in their app; PR diagram comment on paid tier | Connect repo | Commercial product | 3 AI credits free; Business ~$45/user/mo (yearly) |
| [**dependency-cruiser**](https://github.com/sverweij/dependency-cruiser) | Parsed import graph | `npx depcruise src --include-only "^src" -T mermaid -f graph.mmd`; deterministic, every edge real | Local | 7.5k ★, MIT, active (v18.5, Node 22+) | Free |
| [**madge**](https://github.com/pahen/madge) | Parsed import graph | dot/JSON/SVG/PNG; no Mermaid reporter; Graphviz for images | Local | 10.2k ★, MIT, last push 2026-01 (npm release Aug 2024) | Free |
| **[pydeps](https://github.com/thebjorn/pydeps) / nx graph / built-ins** | Parsed graph per language | Python imports, monorepo project graph | Local | Established | Free |
| [repo2diagram](https://github.com/adityasingh-ops/repo2diagram), [ArchiLens](https://saurabh-oss.github.io/archilens/), [CodeInArchitectureOut](https://github.com/176Anjali/CodeInArchitectureOut), [repolens](https://github.com/Minidoracat/repolens), [archiet-xray](https://github.com/Anioko/archiet-xray), [repoarch](https://github.com/dsk-dev-ai/repoarch) | Static analysis (+ optional LLM), Mermaid output, local | Some print `-f mermaid`; some have MCP/skills | Local (no LLM path) | 0–5 ★ each, created 2026, single maintainers | Free |

**Key split:** LLM summaries (GitDiagram, DeepWiki, Eraser) tell the story of a codebase but sample the source; parsed graphs (dependency-cruiser, madge, pydeps) hold every real edge but show no judgement about what matters. Use the first as a draft, the second to check edges that drive a decision.

Small 2026 static-analysis tools are attractive on privacy (local, no LLM) but 0–5 stars and single-maintainer — watch list only, not a dependency for a shared recipe.

## Recommended change — superseded same day

The original recommendation here was to add GitDiagram as a first-draft step. **Leo rejected GitDiagram** (no hosted AI diagram in the recipe); the candidates are now the local static-analysis tools. See **Suitability test** below for the tested result and the current recommendation (repo2diagram in the recipe, ArchiLens optional). The GitDiagram notes above are kept as the research record.

## Suitability test — Leo's projects, last 2 months (2026-10-16 → 2026-12-16)

Decision update (same day): GitDiagram is **rejected** (no hosted AI diagram in the recipe). Tested the two local static-analysis candidates on every code repo with a commit in the last two months — 17 repos; `kanzo` is a data DB and this config repo was left out.

Commands used (no project modified: repo2diagram wrote only to a temp output file with `--no-llm`; ArchiLens ran on `git archive HEAD` copies in temp):

```sh
uvx repo2diagram <repo> --no-llm -f json -o /tmp/x.json   # or -f mermaid/md -o -
uvx archilens analyze --repo <copy> --no-ai -o out --format mermaid
```

Versions via `uvx` on macOS: repo2diagram **0.2.1**, ArchiLens **0.19.1**. `archilens init` is optional — `analyze` produces the same output without a `.archilens.yml`.

| Project | Stack | repo2diagram (mods / edges) | ArchiLens L1 (mods / edges) | Fit |
| --- | --- | --- | --- | --- |
| argus-forge | Python + TS | 19 / 39 | 13 / 22 | **Good** (both; `.agents` noise) |
| grimoire | TS monorepo | 28 / 29 | 10 / 21 (+L2 570 nodes / 333 edges) | **Good** (both) |
| docs-conta | Python | 7 / 21 | 7 / 21 | **Good** |
| servers-fleet | Python + TS | 31 / 54 | 5 / 3 (root files collapsed) | **Good** for repo2diagram; coarse in ArchiLens |
| servers | Python + TS | 9 / 7 | 6 / 3 | Okay (small graph) |
| remindit | TS/TSX monorepo | 22 / 56 | 4 / 3 (+L2 per package) | **Good** (r2d granular; al package-level at L1) |
| al-yo-bo | TS/TSX monorepo + MDX | 21 / 17 | 13 / 21 | **Good** TS; MDX (197 files) unseen; r2d includes `.agents/skills` (328 files) |
| rag-books-set | Python | 5 / 4 | 2 / 1 | Okay |
| learnerr | Python (tiny) | 1 / 0 | 1 / 0 | Trivial both |
| import-bookmarks | Python scripts | 6 / 0 | 1 / 0 | Trivial both |
| caretcms-fork | TS monorepo | 22 / 6 | 5 / 1 | Partial — low cross-package edges in both |
| siterr | Astro + TS | 19 / 0 | 25 / 4 | **Poor** — Astro (346 files) unseen |
| hct-themed | Astro + TS (Payload admin) | 23 / 12 | 5 / 2 | Partial — admin TS only; 184 `.astro` unseen |
| site-la-ade | Astro + TS | 11 / 7 | 7 / 6 | Partial — TS utilities only; 31 `.astro` unseen |
| zeno-astro-caret | Astro + TS | 8 / 5 | 6 / 2 | Partial — TS only; 36 `.astro` unseen |
| parsedwink.com | Astro + TS + MD | 8 / 4 | 5 / 3 | Partial — TS only; 28 `.astro` unseen |
| la-ade-insta-static | JS scripts + assets | 12 / 0 | 1 / 0 (scripts excluded) | Not useful |

### What works

- Every Python and TS/TSX repo produced a real module graph in 0–2 s, locally, with no API key (`--no-llm` / `--no-ai`). Both output Mermaid that can be curated into a recipe fence.
- repo2diagram: one command, **no config**, single Mermaid/Markdown output (plus JSON/HTML), module LOC table, `--diff` blast radius, optional interactive HTML. Best fits: argus-forge, grimoire, docs-conta, servers-fleet, remindit, al-yo-bo.
- ArchiLens: cleaner default exclusions (docs/scripts/tests), **L0 external systems** (it detected Amazon S3 for grimoire), **L1 module table with hidden dependency detail**, **L2 component detail per module** (12 files for grimoire), optional rules/`check`/`diff`/`history`/MCP. Best fits: argus-forge, grimoire, docs-conta, remindit (via L2), al-yo-bo.

### The gap both share: Astro and MDX

Neither tool counts `.astro` or `.mdx` files. On the five Astro-heavy repos (siterr, hct-themed, parsedwink.com, site-la-ade, zeno-astro-caret) both map only the TS slice; pages, layouts and components disappear, and siterr collapses to 0 edges in repo2diagram. Neither can replace reading a site's `src/pages`/layouts (or an Astro route table) when diagramming an Astro project.

### Tool-specific caveats

- **repo2diagram**: tracked `.agents/skills` leak into modules (al-yo-bo 328 files; hct-themed 20; argus-forge `.agents`); duplicate `src/lib` label for daemon and web in grimoire; low edges on caretcms-fork (6/22) and none on Astro sites; no CLI exclude flag (respects `.gitignore`, skips tests/docs by default). 0 ★, 0.2.1, MIT, last push 2026-10-29.
- **ArchiLens**: L1 is coarse on flat Python repos (servers-fleet's 20+ root files collapse into one `Root` box) and on TS monorepos (remindit 4 boxes / 3 edges); detail is split across `L2_*_components.md` files rather than one diagram. `scripts/`, `docs/` and tests excluded by default (la-ade-insta-static → 1 module / 0 edges). L3 flows are AI-only and empty under `--no-ai`. Rules/capabilities/CI need a config. Site footer says "MIT" but the repo's `LICENSE` is **Apache-2.0** (GitHub shows "Other"). 3 ★, 0.19.1, last push 2026-12-10.
- Both are young single-maintainer packages — suitable as an optional `uvx` command in the recipe, not as a required project dependency.

### Recommendation

**repo2diagram** fits the diagrams recipe better: one command, no config, a single Markdown/Mermaid result that drops straight into the existing loop, and finer modules on the monorepos where ArchiLens's L1 is only 4–5 boxes. Use `--no-llm`, strip `.agents`/test noise while curating, and treat Astro-heavy sites as hand-drawn. Mention **ArchiLens** as the optional heavier option when the need is C4-style L0–L3, dependency rules or PR drift/CI. Keep the recipe's Mermaid-only rule: commit a curated fence, not generated `out/` directories or HTML.

### Trial outputs — the five named repos (2026-12-16)

Ran `uvx repo2diagram <repo> --no-llm -f md -o <tmp>/<repo>.md` on the five repos Leo named; the generated `.md` files are in `/private/var/folders/g1/pktp2chd6y18ychrwd2h44lc0000gn/T/opencode/r2d-try/` and attached to the Inbox thread.

- **argus-forge — useful.** 19 modules / 39 edges. Shows the real shape of both halves: `src/argus_forge/*` submodules (custodian, harvester, surgeon, governor, librarian, consumers, cook, help) wired by imports, and `web/src/*` (components/console, components/ui, hooks, lib, routes). Trim `.agents` and `examples` when curating.
- **grimoire — useful after renaming.** 28 modules / 29 edges. Reads clearly as `daemon/src/*` (ai, api, auth, backup, db, migrate, pipeline, routes, mcp) and `src/*` (components, hooks, lib, pages, demo); two label pairs collide (`src/lib`, `src/types` each appear twice for daemon vs web) and “Key dependencies” lists 20+ Radix packages — both easy to trim while curating.
- **servers — partial.** 9 modules / 7 edges. 39 root-level Python files collapse into one `.` box (13,699 LOC), so the Python deploy structure is invisible; edges are mostly the TS `ui/src` cycle (components → src → components) plus deploy/templates/ui → root. Not enough for an overview without pointing it at a package or drawing by hand.
- **learnerr — not useful.** 1 module / 0 edges (`src/learnerr`, 3 files, 86 LOC). A single box is not a diagram.
- **siterr — not useful.** 19 boxes / 0 arrows. All 346 `.astro` files are unseen, so the diagram is only an inventory of molds/realms/core/scripts/generator by size; no relationships.

Trial verdict: repo2diagram is worth adding only as an **optional** step for Python/TS repos that have real module structure (argus-forge, grimoire-class repos) — not Astro-only sites or single-module repos. State that scope in the recipe's Use / do-not-use line.

Updated verdict: Leo rejected repo2diagram and asked to try ArchiLens on the same five repos — see the next section.

### ArchiLens trial outputs — the five named repos (2026-12-16)

Ran `uvx archilens analyze --repo <copy> --no-ai -o out --format mermaid` on snapshots of the same five repos. Full output folders (L0, L1, L2 per module, INDEX; ~4–23 files per repo) are in `/private/var/folders/g1/pktp2chd6y18ychrwd2h44lc0000gn/T/opencode/al-try/<repo>/`; the L1 files, plus one L2 sample each for grimoire and argus-forge, are attached to the Inbox thread.

- **grimoire — useful, cleaner than repo2diagram.** L1: 10 modules / 21 edges (Daemon, Components, Pages, Hooks, Lib, Demo, Root, Src, Types, Public), no duplicate labels, edges weighted by import count, plus a hidden table with counts (Pages → Components 84, Components → Lib 60, …). L0 detects Amazon S3 from the AWS SDK import. 12 files, including per-module `L2_*_components.md` class diagrams (Daemon's component graph has 570 nodes / 333 edges).
- **argus-forge — useful.** L1: 13 modules / 22 edges; the Python core (Argus Forge, Surgeon, Harvester, Custodian, Governor, Cook, Librarian, Help, Analytics, Consumers, Extension) shows its real import web. Web is one 12,764 LOC box at L1 with detail in `L2_web_components.md`. One noise box `Examples` (136 LOC) comes from `.agents/skills/.../examples`. 15 files.
- **servers — partial.** L1: 6 modules / 3 edges; all 39 root Python files collapse into a `Root` 13,699 LOC box, so L1 only shows Deploy → Root (33 imports), Ui → Root, Templates → Root. L2 for Root has 60 classes (494 lines) — too large for one readable diagram; L2 Ui is useful for the React side.
- **learnerr — thin.** L1: 1 module / 0 edges; L2 at least shows the two files wiring (`app.py` → `config.py`, `Settings`, `NonLoopbackBindError`). Nothing worth a diagram; a paragraph is better.
- **siterr — not useful.** L1: 25 modules / 4 edges (only Fidus ↔ Preview, Marby ↔ Preview); all `.astro` files unseen; L2 core contains just the two `.ts` files. Same Astro/MDX blind spot as repo2diagram.

ArchiLens trial verdict: better than repo2diagram on the two real codebases (readable 10–13 box L1, import-weighted edges, dependency table, L0 external systems, per-module L2 drill-down), same failure profile on the other three (Astro-only siterr, single-module learnerr, flat Python `servers` collapsed at L1). No `.archilens.yml` is required for the plain `analyze` run; capabilities, rules, `check`/`diff`/CI and the interactive viewer are opt-in extras. License caveat stands: site footer says MIT, repository `LICENSE` is Apache-2.0.

