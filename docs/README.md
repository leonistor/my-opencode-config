# Docs

Index of the model decision log and the dated research and review notes. Entry
docs stay in the repo root: `README.md` (human map), `AGENTS.md` (agent
instructions) and `RESOURCES.md` (external tools and links). Scripts live in
`../scripts/`.

## Living reference

| File | Purpose |
| --- | --- |
| [oh-my-opencode-slim-models.md](oh-my-opencode-slim-models.md) | Model presets, per-agent rationale, measured costs and the decision log |

## Research notes (`research/`)

One file per review or decision, kept as the record of that date. Notes are not
retitled after the fact; superseded status is marked here.

| Date | Note | Status |
| --- | --- | --- |
| 2026-12-07 | [orchestrator-upgrade-2026-12-07.md](research/orchestrator-upgrade-2026-12-07.md) | Record — orchestrator effort `max` on Go Plus |
| 2026-12-12 | [adversarial-docs-retro-2026-12-12.md](research/adversarial-docs-retro-2026-12-12.md) | Record — grimoire review retrospective; lessons folded into `../cookbook/adversarial-docs-review.md` |
| 2026-12-12 | [agentic-tooling-review-2026-12-12.md](research/agentic-tooling-review-2026-12-12.md) | Record — AGENTS, opencode-pty, Plannotator, OpenSpec and cookbook review; applied |
| 2026-12-13 | [oracle-model-options-2026-12-13.md](research/oracle-model-options-2026-12-13.md) | **Superseded** by the 2026-12-20 note (Kimi pick) |
| 2026-12-16 | [diagrams-recipe-research-2026-12-16.md](research/diagrams-recipe-research-2026-12-16.md) | Record — GitDiagram/repo2diagram/ArchiLens evaluation; ArchiLens folded into `../cookbook/diagrams.md` |
| 2026-12-17 | [orchestrator-model-options-2026-12-17.md](research/orchestrator-model-options-2026-12-17.md) | Record — stay on `deepseek-v4.1-flash` |
| 2026-12-20 | [oracle-model-options-2026-12-20.md](research/oracle-model-options-2026-12-20.md) | Current — oracle trial on Gemini 4 Argon |
| 2026-12-20 | [cmux-notifications-and-prompt-search-2026-12-20.md](research/cmux-notifications-and-prompt-search-2026-12-20.md) | Record — scoped notifications fix and prompt search |
| 2026-12-21 | [bun-development-skill-drift-2026-12-21.md](research/bun-development-skill-drift-2026-12-21.md) | Applied — installed skill restored to 1.5 and verified; root-cause follow-up open |
| 2026-12-22 | [mistral-5-options-2026-12-22.md](research/mistral-5-options-2026-12-22.md) | Record — skipped the Mistral 5 promo; no config change |
| 2026-12-23 | [config-review-2026-12-23.md](research/config-review-2026-12-23.md) | Applied — oracle-assisted code/docs review vs OpenCode v2.6.7 |
| 2026-12-25 | [glm-5.3-pricing-2026-12-25.md](research/glm-5.3-pricing-2026-12-25.md) | Record — Hetzner vs OpenRouter vs opencode-go GLM 5.3 rates |
| 2026-12-25 | [siterr-review-model-2026-12-25.md](research/siterr-review-model-2026-12-25.md) | Record — one-off siterr review pick: OpenRouter Claude Opus 5.6 @ xhigh; no preset change |

## Scripts

The scripts live in `../scripts/`: `lane-rates.ts` (billed vs catalogue per
lane) and `model-table.ts` (backing `/suggest-models`).
