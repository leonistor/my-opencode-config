# Config repo review — 2026-12-23 (OpenCode v2.6.7)

Review of HEAD `93afd50` (`oracle` assisted, findings cross-checked directly).
Installed runtime: `opencode v2.6.7` (2026-12-22); `oh-my-opencode-slim` 3.0.10.
**Status: applied 2026-12-23** — H1, M1, M2, M3 and L1–L8 fixed (see bottom);
Improvements I1–I5 and checks U1–U3 left open.

## Verified clean

- `opencode.jsonc` and `cli.json` validate against the v2.6.7 schemas; `agents.<id>.permissions` and `action: "skill"` are valid V2 keys.
- `oh-my-opencode-slim.json` validates against the installed 3.0.10 schema; all 12 preset model IDs resolve; `opencode plugin list` shows 3.0.10 loaded.
- No references to experiments removed in 2.6.7 (`env_secrets`, `idle_compaction`, `wait`, `experimental.identity_status`).
- `plugins/notifications-scoped/tui.ts` matches upstream's built-in `notifications.ts` at v2.6.7 (events, wording, sounds, `hasRunningChild`) — no API drift.
- `anomalyco/opencode#51014` is still open (PR #51018 unmerged on `dev`); neither 2.6.6 nor 2.6.7 fixed notification ownership. The workaround is still required, and `opencode-pty` 0.4.0 is still npm `latest`, so that wrapper's removal trigger has not fired.
- Both scripts bundle and run (`scripts/model-table.ts --validate` green); cookbook index ↔ 14 recipes ↔ 14 prompts complete; no dead relative markdown links.

## High

### H1 — `scripts/lane-rates.ts` folds unpriced (`cost = 0`) rows into the median

`scripts/lane-rates.ts:155-158` skips only `cost == null` / non-finite; `:183` pushes `ratio = 0 / list = 0`; `:204-206,224-227` then compute median/p90 and warn if median > 1.5. On the live DB (last 3 days), `orchestrator/deepseek-v4.1-flash` has 2218/2218 rows with `cost=0`, `orchestrator/hy4-flash` 1216/1385, `oracle/minimax-m4` 106/107, and `designer`/`explorer`/`build` 100%. A live run prints `ratioMedian: 0` for the orchestrator lane, so the tripwire added in `4cc8e97` cannot fire on exactly the Go lanes it was meant to guard. It also contradicts `docs/oh-my-opencode-slim-models.md:997-1000` and `RESOURCES.md:99-101` ("the oracle lane reports ratio 1.0").

**Fix:** treat `cost === 0` with non-zero tokens as unpriced — `skipped++`, report a per-lane `unpricedShare`, and compute median/p90 and all three warnings from priced rows only (warn when priced rows < N).

## Medium

### M1 — Active preset is `go-peak`, but entry docs still say `opencode-go`

`oh-my-opencode-slim.json:3` is `"go-peak"` (drift from `1f5995d`/`063297d`/`32a707d`, which touched only the JSON). `README.md:32` says "`opencode-go` (active)"; `docs/oh-my-opencode-slim-models.md:3-5` says "currently `opencode-go`, since 2026-11-26"; the decision log's last active-preset entry is 2026-11-26 (`:905`) and the 2026-12-09 entry (`:938-955`) still frames `go-peak` as a peak-hours lever, not the standing default. `opencode.jsonc:10-25` explains `max` via `presets.opencode-go.orchestrator.variant` and "Model is the same `deepseek-v4.1-flash` the opencode-go preset pins" — under `go-peak` the orchestrator is `hy4-flash @ high`, so that comment no longer describes the active lane.

**Fix:** add one dated decision-log line for the `go-peak` switch, correct `README.md:32` and `docs/oh-my-opencode-slim-models.md:3-5`, and adjust `opencode.jsonc:10-25` to state that the root `model` (deepseek) and the active preset's orchestrator (`hy4-flash`) intentionally differ.

### M2 — Global skill inventory contradicts `AGENTS.md` and the copies have drifted

`AGENTS.md:239-245` says stack skills "are **not** global: they live in `/Users/leo/.agents/skills-available/`". In fact `~/.agents/skills` (the directory OpenCode scans) contains `ast-grep`, `bun-development`, `extract-design`, `frontend-design`, `python-design-patterns` and `shadcn`, all listed in `skills-available/INDEX.md` as "available but not loaded". The copies have diverged (`shadcn` `SKILL.md`/`cli.md`/`design-system.md`, `ast-grep/references/rule_reference.md`). This violates the "keep the catalog honest" rule in `cookbook/project-skills.md:73-100` and costs tokens: the always-on `skill-guidance` slice is measured at 5,109 tokens (`cookbook/measure-mcps-cost.md:12`).

**Fix:** pick one posture — delete the six installed copies (restores the documented posture and standing cost), or update `AGENTS.md:239-245` + `INDEX.md`; either way remove the stale `skills-available` duplicates so they stop drifting.

### M3 — `plugins/notifications-scoped/tui.ts` never releases ownership

`ownedRoots` only grows (`tui.ts:21,40-43`); `rememberViewed()` runs every 1 s (`:52`) regardless of whether a turn is running, while `AGENTS.md:197-200` describes "or has shown **while a turn was running**". A TUI that once displayed a session keeps alerting for it forever, and two TUIs that both displayed the same session both notify — the duplicate #51014 the workaround exists to stop.

**Fix:** add to `ownedRoots` only from `session.execution.started` (root of the starting session) and drop the root on terminal execution events; or use a cross-process `O_EXCL` claim keyed by `sessionID` with a ~30 s TTL, which the issue thread reports as the variant that held up. Keep `-opencode.notifications` either way.

## Low

- **L1** `AGENTS.md:193` — "still open in 2.6.5" → bump to 2.6.7; PR #51018 is open and unmerged on `dev`. (`README.md:87,97` and `docs/research/cmux-notifications-and-prompt-search-2026-12-20.md:35-36` say #51014 without a version.)
- **L2** `cookbook/measure-mcps-cost.md:206-208` — still uses removed preset syntax ("`!context7`", "`explorer`'s allowlist"). `a510fca` updated the other three spots; the numbers (176 / 495) still hold.
- **L3** `oh-my-opencode-slim.json.bak` (gitignored, 2026-12-22) is the pre-3.0.10 config with `agents.pencil`, rejected by the 3.0.10 schema. Delete so restoring it is not a trap.
- **L4** Stale catalogue vectors (plausibly from 2.6.7's bundled catalog refresh): `opencode.jsonc:417-421` declares `deepseek/deepseek-v4.1-flash:floor` at 0.14/0.42/0.0042 while the catalogue now reports 0.13/0.59/0.002; `docs/oh-my-opencode-slim-models.md:500,790` repeat the old vector and `:426` quotes $0.001/M cache read (now 0.002). No billing impact (`scripts/lane-rates.ts:110-112` prices `:floor` from the plain entry), but the alias comment "declares what models.dev would have supplied" is now false.
- **L5** `RESOURCES.md:104-118` — orphaned bullet list without a heading between the 2026-12-21 oracle section and `## MCP`; a section header was lost.
- **L6** `AGENTS.md:142,187` — "the built-in bash tool" and `permission.bash` are V1 names (V2: `shell`, `permissions` + `shell` action).
- **L7** `docs/README.md:34` — "The root scripts live in `../scripts/`" (they have not been at the root since `4d34272`; `../scripts/` is correct, the word "root" is stale).
- **L8** `cookbook/scripts/measure-mcps-cost.ts:199-203` — fallback JSONC stripper only removes full-line `//`, so it fails on trailing comments like `opencode.jsonc:306`. Dead code today (`Bun.JSONC.parse` exists on Bun 1.5.0).

## Improvements

- **I1 (2.6.7)** Export sessions as Markdown/JSON from the `Export` menu / command palette (`/export` stays JSON). `cookbook/project-specs.md` (handover package) and `cookbook/adversarial-docs-review.md` (evidence) currently have no transcript route — one line each.
- **I2 (2.6.7)** Code Mode `tools.shell` output cap is now 1 MiB with no line cap — `AGENTS.md:142`'s "use pty_spawn for long-running work" can cite a concrete number instead of a vague rule.
- **I3 (2.6.7)** `Persistent` is unavailable on every configured lane (no Responses-API models in the presets); one line in `docs/oh-my-opencode-slim-models.md` § Gotchas (variants) would stop a future attempt.
- **I4** `oh-my-opencode-slim.json` sets no `autoinvoke_skills`, so all bundled omos skills appear in every session's `<available_skills>`. The 3.0.10 schema accepts `["*","!name"]`; trimming fits the repo's measured skill-cost discipline.
- **I5** `plugins/notifications-scoped` has no `package.json`, so `opencode plugin list` shows id `-`. A two-line `package.json` (`name` + `exports: {"./tui": "./tui.ts"}`) makes it identifiable in `/plugins`.

## v2.6.7 summary

No 2.6.7 change forces a config edit; L4 (stale catalogue vectors) is the only plausibly 2.6.7-attributable finding, and the removed experiments are already absent from this repo. The new features worth documenting are I1–I3.

## Cheap checks not done in this pass

- **U1** Log shows `plugins=17` for one TUI reconciliation and `plugins=16` for four others in the same run (`~/.local/share/opencode/log/opencode.log`, 2026-12-23T03:21:56). Verify in a fresh TUI that `personal.notifications-scoped` loads; otherwise a TUI could start with the built-in disabled and no replacement.
- **U2** The variant ladders in `docs/oh-my-opencode-slim-models.md:655-664` cannot be verified from models.dev (only `reasoning: true`); the host validates at request time.
- **U3** That `agents.<id>.permissions` denies actually apply at runtime to omos-slim's plugin-registered agents (schema-valid and loads clean) was not re-measured after `a510fca`; one `opencode api get …/context/usage` on `oracle` vs `explorer` would settle it.

## Applied 2026-12-23 (owner annotations)

- **H1** `scripts/lane-rates.ts`: `cost === 0` rows with tokens are counted in
  cash/tokens as `unpriced` and excluded from ratio medians/p90 and ratio
  warnings; added `pricedMessages`, `unpricedShare`, a low-coverage warning and
  an `unpriced%` column. Verified on the last 3 days: the 2,218-row
  `orchestrator/deepseek-v4.1-flash @max` lane now reports `—` median with
  `100% unpriced` and a coverage warning instead of a silent `0` median; priced
  lanes still warn on real routing drift.
- **M1** (owner: "I switch between `opencode-go` and `go-peak` to avoid DeepSeek
  2× hours"): `README.md`, `docs/oh-my-opencode-slim-models.md` (intro +
  decision log) and `opencode.jsonc:10-32` now describe the switching strategy
  and state that `preset` records the last applied switch, not a fixed active
  preset. JSON left on `go-peak`.
- **M2** `AGENTS.md` § "Skills that are not loaded" now lists the six
  asm-managed globally loaded skills and states `~/.agents/skills` is
  authoritative; the same six rows left `~/.agents/skills-available/INDEX.md`
  (directories kept as curated re-install sources).
- **M3** `plugins/notifications-scoped/tui.ts`: removed the 1 s polling and
  unbounded `ownedRoots` growth; a root is claimed on `session.execution.started`
  only when this TUI is showing it, and released on terminal execution events
  once no child is running. `AGENTS.md` description updated to match.
- **L1–L8**: `AGENTS.md` version/PR #51018 and V2 tool names; `cookbook/measure-mcps-cost.md`
  native permissions wording; deleted stale `oh-my-opencode-slim.json.bak`;
  refreshed `:floor` cost vector in `opencode.jsonc` and current rates in
  `docs/oh-my-opencode-slim-models.md`; added `## Other leads (not adopted)` in
  `RESOURCES.md`; fixed `docs/README.md` "root scripts"; removed dead JSONC
  fallback in `cookbook/scripts/measure-mcps-cost.ts`.

Verification after apply: `Bun.JSONC.parse` OK on all config files; all five TS
files bundle with `bun build`; `scripts/model-table.ts --validate` green; no
dead relative markdown links; `scripts/lane-rates.ts` run on `--days 3` and
`--json` as above.
