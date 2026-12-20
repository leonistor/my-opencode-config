# Orchestrator upgrade on Go Plus — affordability and worth (2026-12-07)

**Verdict.** The only upgrade that is both real and affordable is **effort**: run the
orchestrator at `deepseek-v4.1-flash#max` (~+$2.5/mo, ~1% of the lane's own $200 limit).
A permanent move to `deepseek-v4-pro` costs **4.95× per turn** at this lane's measured
mix — **$186/mo, 311% of its own $60 limit** — so it cannot be the daily default. No other
Go model is simultaneously inside its own limit and a documented capability step up.
Pro *is* affordable and sensible as a **per-session escalation** for hard planning work:
a 300-turn heavy session is ~$4.9, 8% of its monthly limit.

## The lane, measured

From `session_message`, provider `opencode-go`, agent `orchestrator`, last 30 days
(14,126 assistant turns):

| per turn | value |
| --- | ---: |
| fresh input | 6,700 tokens |
| output | 334 |
| reasoning | 395 |
| cache read | 177,414 |
| turns inside Go's 2× peak windows | 35.1% |
| implied monthly cost at Go rates | **$37.7** (18.8% of the $200 flash limit) |

Current cycle (2026-11-26 06:11 → now, 6,875 turns): $19.91 at Go rates, of which the
orchestrator is $14.60 (73%). Live meter at 07:05Z: **5h 3% · weekly 1% · monthly 12%**,
resetting 2026-12-26 06:11. The cycle reconstruction implies a pool of ~$166 at 12% — so
read the meter as the binding constraint, not the per-model table (the known
API-vs-table non-reconciliation, unchanged).

## The subscription's shape (from `GET /inference/go/v1/models`)

Quota is a **per-model monthly dollar limit**; the 5h / weekly / monthly windows are
20% / 50% / 100% of it. Only `deepseek-v4.1-flash` and `deepseek-v4-pro` carry a **2×
multiplier**, Mon–Fri 01:00–04:00 and 06:00–10:00 UTC (03:00–06:00 and 08:00–12:00 EET).
A third of this lane's turns land inside them — scheduling long sessions outside those
hours is a ~25% cut on the lane with no quality change.

## Lever 1 — effort (`#max`): the upgrade that was never applied

The preset's `orchestrator.variant: "max"` never reaches the primary agent: the plugin's
session binding is `future-children-only`. Recorded on Go:

| variant | turns | reasoning tokens/turn |
| --- | ---: | ---: |
| `default` | 14,744 | 361 |
| `high` | 3,024 | 313 |
| `max` | 0 | — |

The lane has run at the host default the whole time, and `high` is not measurably above
it on this agent — the ladder is real but the label alone proves nothing.

**Canaried today** (`opencode run -m opencode-go/deepseek-v4.1-flash#max --agent
orchestrator`): the host accepts and records `max`. On a trivial prompt reasoning was
131 / 94 / 132 tokens for default / high / max — no delta, as expected on a task that
does not need thinking.

**Cost:** calibrating on the fixer's own `high` → `max` step (+220 reasoning tokens/turn)
applied to the orchestrator's 14,126 turns and peak share: **+$2.52/mo**, ~1.3% of the
$200 limit, ~1.5 points of the monthly meter. Affordability is not the question.

**Apply:** pick `deepseek-v4.1-flash#max` in the session model picker (per session, leaves
the other presets intact). **Correction 2026-12-07:** the top-level `model` key does not
work — the V2 catalog default "retains only the default provider and model, not a
variant", and a `plan` canary with the object in place recorded a null variant. The
picker's choice is persisted per model in `~/.local/state/opencode/model.json`; that
entry was `default` and is now `max`, which a fresh TUI canary recorded. A live session
is switched with `session.switchModel`, not by editing config.

## Lever 2 — model swap: repriced at this lane's mix

Monthly cost at the measured mix (14,126 turns, 6,700 in / 334 out / 395 reasoning /
177,414 cache, 35.1% peak where the model has a peak row), against each model's own
Go Plus limit:

| model | $/mo | own limit | % of own limit | vs flash | vision |
| --- | ---: | ---: | ---: | ---: | :---: |
| **deepseek-v4.1-flash** | **$37.7** | $200 | **19%** | 1.00× | yes |
| deepseek-v4-pro | $186.4 | $60 | **311%** | 4.95× | **no** |
| hy4 | $209.9 | $240 | 87% | 5.57× | yes |
| hy4-flash | $17.0 | $200 | 9% | 0.45× | yes |
| longcat-2.5 | $55.8 | $240 | 23% | 1.48× | yes |
| glm-5.3-flash | $94.5 | $180 | 53% | 2.51× | yes |
| glm-5.3 | $829.4 | $400 | 207% | 22.0× | no |
| minimax-m3.1-flash | $58.0 | $80 | 72% | 1.54× | yes |
| minimax-m4 | $232.9 | $60 | 388% | 6.18× | yes |
| mimo-v2.6-pro | $59.2 | $60 | 99% | 1.57× | yes |
| gpt-6-luna | $39.7 | $60 | 66% | 1.05× | yes |
| claude-haiku-5-5 | $39.7 | $60 | 66% | 1.05× | yes |
| qwen3.8-flash | $59.1 | $90 | 66% | 1.57× | yes |
| qwen3.7-plus | $154.6 | $180 | 86% | 4.10× | yes |
| qwen4-max | $376.3 | $60 | 627% | 9.98× | yes |
| kimi-k3.1-pro | $793.5 | $120 | 661% | 21.1× | yes |
| step-5 | $373.1 | $60 | 622% | 9.90× | yes |
| grok-4.7 | $1504.2 | $60 | 2507% | 39.9× | yes |

Read it as three bands:

- **Cheap end (≤ flash):** `hy4-flash` (0.45×) and `mimo-v2.6-flash`-class models are
  cheaper, but none is documented as stronger than the current lane — and the lane is
  already the best measured capability-per-allowance model at 1M context.
- **Same price band (1.0–1.6×):** `gpt-6-luna` and `claude-haiku-5-5` cost the same and
  are both already convicted on this account (per-endpoint 429 throttle at long context;
  >100k context tier quintupling). `longcat-2.5`, `minimax-m3.1-flash`, `mimo-v2.6-pro`
  fit or nearly fit but are side-grades at best; the last two also keep no reasoning
  ladder.
- **The strong end:** `deepseek-v4-pro`, `glm-5.3`, `kimi-k3.1-pro`, `qwen4-max`,
  `minimax-m4`, `step-5`, `grok-4.7` all burn **2–4× their own monthly limit** at this
  volume. `hy4` is the only "bigger" model that nearly fits (87% of $240) — it leaves no
  headroom, costs 5.6× per turn, and has no evidence on this lane. `glm-5.3` (22×) and
  `qwen3.7-plus` are no-vision.

Pro's arithmetic is the decisive one: its 5h window is 20% of $60 = **$12**, so a heavy
working day would throttle the window well before the month. It cannot carry the lane.

## Lever 3 — pro per session, not per turn

A 300-turn session at 300k cached context / 6k fresh in / 1k out (a heavy re-engineer
session, with 30% peak on DeepSeek):

| model | session cost | % of monthly limit | % of 5h window |
| --- | ---: | ---: | ---: |
| deepseek-v4.1-flash | $0.94 | 0.5% | 2.4% |
| deepseek-v4-pro | $4.89 | 8.2% | 41% |

So one or two hard planning sessions on pro are comfortable; three inside one 5h window
would throttle it. Pro is `high|max` only and **has no vision** — the orchestrator
currently receives screenshots inline on flash. Escalate sessions that are reasoning-
bound, not screenshot-bound; keep UI-heavy ones on flash@max and let `@pencil`/`@designer`
read the images.

## Recommendation

1. **Orchestrator at `deepseek-v4.1-flash#max` for the re-engineer sessions.** +$2.5/mo,
   keeps vision, 1M context, the cheapest cache rate in the catalogue, and is reversible
   in one picker change.
2. **Keep `deepseek-v4-pro#max` as a session-scoped escalation** for architecture and
   planning sessions, not the default.
3. **No family swap.** Nothing in the catalogue is both affordable at this volume and a
   documented step up.
4. **Move long sessions out of 03:00–06:00 and 08:00–12:00 EET.** 35% of this lane's turns
   are inside the 2× window; the saving is larger than the effort upgrade's cost.

## Caveats

- No benchmark measures orchestrator quality per variant. The case for max is structural
  (the lane drives every turn and its reasoning budget is ~360 tokens), not measured.
  Verify over two weeks: reasoning tokens/turn, retry and error counts, and how often the
  plan is re-delegated.
- The meter and the per-model table do not reconcile (known); shares are reliable,
  absolute headroom is smaller than the table suggests.
- The models doc is stale in two places this repricing touched: the variant ladder for
  `deepseek-v4.1-flash` is now `low|high|max` (no `none`), and the 2026-11-17 "no model
  swap" paragraph predates `hy4-flash`, `longcat-2.5`, `minimax-m4` and the current
  per-model limits.

## Evidence

`bun ~/.config/opencode/scripts/lane-rates.ts --days 30`;
`bun ~/.config/opencode/scripts/model-table.ts --preset opencode-go`;
`GET https://opencode.ai/inference/go/v1/models` and `/zen/go/v1/usage` (active
`opencode-go` credential); `session_message` aggregates for provider `opencode-go`;
three `opencode run --agent orchestrator` canaries at 07:10Z (default / high / max) with
the recorded variants and token counts read back from the DB.
