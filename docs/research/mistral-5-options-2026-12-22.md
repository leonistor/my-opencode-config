# Mistral 5 Flash / Nano vs the fleet (2026-12-22)

> **Decision (2026-12-22):** owner picked **Skip** — no config change; the Go
> presets and the OpenRouter lanes stay as they are.
> (decision card: Inbox thread `msg_01MAEGZHN0JWWP2VA6FNZFNVQ2`)

**Verdict.** The OpenRouter promo is not a fleet change. Mistral 5 Flash is
DeepSeek-class on the current Index (AA v5.1 **36.7** vs DeepSeek V4.1 Flash
1214's **37.7** and Muse Ember 1.1's **37.1**), lives on OpenRouter only (Go
carries no Mistral model), and its cache-read rate makes it dearer per turn
than DeepSeek on every cache-heavy lane, even at 50% off. The promo doubles the
price on Jan 1. The only place it is a clear win today is the peak-window plan
lane (`go-peak` runs `hy4-flash`, AA **22.3**) — a nine-day trial worth about
$20–25 of cash, not a new default.

## What the email means

- Open-weight **previews** released 2026-12-17 (Flash 422B total / 24B active,
  Nano 95B / 7B active; Mistral 5 Ecosystem Open-Weight License — modified MIT,
  commercial licence needed above $1B revenue or for MaaS). 1M ctx, vision,
  tools, `reasoning_effort` ladder `low|high|max`, default `high`.
- **OpenRouter only**: the `opencode-go` catalogue (models.dev, 2026-12-22) has
  no Mistral entry, so the Go lanes cannot use them except through OpenRouter
  cash. The only OpenRouter lanes are `nomoney`'s oracle/explorer/fixer and
  the dormant `openrouter` preset.
- Two endpoints per model, both at `discount: 0.5` until **Dec 31**:

| endpoint (`provider.order`) | input /M | output /M | cache read /M | after Dec 31 |
| --- | ---: | ---: | ---: | ---: |
| Flash `mistral/contributor` | 0.084 | 0.24 | 0.01 | 0.168 / 0.48 / 0.02 |
| Flash `mistral/zdr` | 0.105 | 0.30 | 0.0125 | 0.21 / 0.60 / 0.025 |
| Nano `mistral/contributor` | 0.042 | 0.12 | 0.005 | 0.084 / 0.24 / 0.01 |
| Nano `mistral/zdr` | 0.0525 | 0.15 | 0.00625 | 0.105 / 0.30 / 0.0125 |

- The cheaper `contributor` endpoint is the training-data tier: OpenRouter
  excludes it when training is blocked and calls only pass at the `zdr` rate
  (Morrow Report test, 2026-12-18). Price everything on **`mistral/zdr`** — it is
  exactly 50% of Mistral's own list (the "after Dec 31" column).
- Very verbose: AA's v5.1 run cost **$0.99/task** at max for Flash (135k output
  tokens/task) vs $0.97 for DeepSeek 1214 and $0.09 for Muse Ember 1.1. The
  per-turn figures below keep our measured token mix, so they assume Mistral
  emits the same tokens per turn as today's models.

## AA Intelligence Index v5.1 (rebased 2026-12-18; not comparable with v5.0.2)

| model | v5.1 | v5.0.2 (model doc) | where |
| --- | ---: | ---: | --- |
| Kimi K3.1 Pro | 43 | 46.6 | Go |
| MiniMax M4 | 42.7 | 46.7 | Go oracle now |
| DeepSeek V4.1 Flash 1214 (max) | 37.7 | 40.6 | Go daily orchestrator/fixer |
| GLM-5.4 (max) | 37.2 | 41.7 | Go |
| Muse Ember 1.1 (max) | 37.1 | 40.8 | Go explorer |
| **Mistral 5 Flash (max)** | **36.7** | 40.4 | OpenRouter cash only |
| Step 5 | 36.5 | 40.4 | Go |
| **Mistral 5 Nano (max)** | **33.3** | 35.7 | OpenRouter cash only |
| Tencent Hy4 | 32.2 | 34.6 | Go |
| Hy4 Flash (high) | 22.3 | 24.3 | Go, `go-peak` orchestrator/fixer |
| GLM-5.3 (max) | not listed | 31.7 | `nomoney` oracle on OpenRouter |

The email's 37 / 33 are the v5.1 numbers. On the same version Flash sits 1.0
behind DeepSeek 1214 and 0.4 behind Muse Ember — a tie, not an upgrade.

## Cost on the measured lane mixes

Per-turn, from the last 14 days of `session_message` (fresh in / out+reasoning /
cache read per turn):

| lane mix | turns | i / o+r / c per turn | Flash zdr 50% | Flash zdr list | reference |
| --- | ---: | --- | ---: | ---: | --- |
| orchestrator, ds 1214 max | 8,751 | 8,038 / 1,071 / 230,136 | $0.00404 | $0.00808 | OR ds $0.00214 · Go ds $0.00254 (peak ×2 $0.00507) |
| orchestrator, hy4 high (peak) | 7,776 | 10,439 / 469 / 195,642 | $0.00368 | $0.00736 | OR ds $0.00203 · Go hy4 $0.00145 |
| fixer, hy4 high | 1,642 | 3,217 / 532 / 90,076 | $0.00162 | $0.00325 | OR ds $0.00091 · Go hy4 $0.00064 |
| fixer, ds 1214 max | 159 | 3,433 / 1,366 / 75,762 | $0.00172 | $0.00343 | OR ds $0.00140 · Go ds $0.00156 |
| explorer, muse-spark low | 312 | 10,678 / 717 / 42,922 | $0.00187 | $0.00374 | OR ds $0.00190 · Go muse-ember $0.00108 |
| oracle, argon high | 220 | 10,541 / 982 / 193,150 | $0.00382 | $0.00763 | OR GLM-5.3 $0.01712 · OR inkling pin $0.00393 |

- The cache-read rate is the whole story: $0.0125/M (zdr, 50% off) against OR
  DeepSeek's $0.002 and Go's $0.003. A lane at ~200k cached tokens/turn pays
  4–6× per cached token, which flips every lane except the 4:1 explorer mix.
- Oracle mix sensitivity: on the 12-20 note's lighter oracle mix (11,924 /
  1,628 / 88,952 per turn), GLM-5.3 is $0.01026 and Flash zdr $0.00285 (list
  $0.00570). GLM-5.3 is still the dear option in either mix.
- Nano zdr is half of Flash on every mix (e.g. orchestrator hy4 $0.00184,
  explorer $0.00094) — the cheapest thing on OpenRouter — but AA 33.3 is 4.4
  points below Muse Ember, and it is still cash.

## Where it could go (if anywhere)

1. **`go-peak` orchestrator + fixer → `openrouter/mistralai/mistral-5-flash`
   @ max, pinned `provider.order: ["mistral/zdr"]`.** The active preset runs
   `hy4-flash` (AA 22.3) on the plan and fixer lanes during DeepSeek's 2×
   windows. At the recent peak-day orchestrator volume (≈750 turns/day: 7,794
   hy4 orchestrator turns over Dec 9–22) Flash zdr costs ≈$2.75/peak day —
   about **$20–25 through Dec 31** (7–8 weekday windows left) — against ~12 Go
   allowance points/mo for hy4. From Jan 1 it is $0.00736/turn ≈ $5.5/peak day
   (~$120/mo across 22 weekdays): revert then. A quality trial, not a saving.
2. **`nomoney` oracle → Flash zdr @ max** (replacing `openrouter/z-ai/glm-5.3
   @ high`): 4.5× cheaper per oracle turn on the 14-day mix ($0.0038 vs
   $0.0171) and stronger against GLM-5.3's last listed score (31.7 on v5.0.2,
   not listed on v5.1). Still 2.2× cheaper after Dec 31 ($0.0076 vs $0.0171).
   But the OR lanes are dormant — the only OpenRouter traffic since Nov 26 is
   one `build` run — so it buys ~nothing unless the Go weekly window bites.
3. **`openrouter` oracle** (`thinkingmachines/inkling-2-small`, pinned to
   `primeintellect/flex` at $0.00393/turn): Flash zdr is the same cost for the
   promo weeks and 2× after; no clear gain.
4. **Everything else** — the Go orchestrator, fixer, explorer, designer lanes
   and the OR DeepSeek lanes — is tied or costlier at 50% off and worse after
   Jan 1. Nano is not a fit for any current Go lane.

## Checked 2026-12-22

- `GET openrouter.ai/api/v1/models/mistralai/mistral-5-{flash,nano}/endpoints`
  — two endpoints each (`mistral/contributor`, `mistral/zdr`), `discount: 0.5`,
  `reasoning_effort`, implicit caching yes, single host (Mistral).
- models.dev `openrouter` and `mistral` entries — same rates; the host cache
  already lists both models (fetched 2026-12-21).
- `opencode-go` catalogue (models.dev) — no Mistral model.
- AA Intelligence Index v5.1 launch post (2026-12-18) and 2026-12-21/22
  leaderboard snapshots for the scores above.
- `session_message` mixes for the last 14 days, and the preset file / git log
  for the active `go-peak` and the peak-day `hy4-flash` volumes.
