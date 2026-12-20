# Orchestrator model options for the leftover Go Plus allowance (2026-12-17)

> **Decision (2026-12-17):** owner picked **stay on `deepseek-v4.1-flash` @ max (1214)**. No config changes; the rest of the cycle runs on the current flash lane.

**Verdict.** The orchestrator's current model got a free upgrade on 2026-12-14: Go's
`opencode-go/deepseek-v4.1-flash` is now the **1214** release, scoring **41** on the
Artificial Analysis Intelligence Index v5.0.2 (the 32.4 in the 2026-12-13 oracle note
belongs to the previous snapshot). That leaves only five Go models genuinely above it:
**Gemini 4 Argon (50.5), Kimi K3.1 Pro (46.6), MiniMax M4 (46.7), Qwen4 Max (42.8),
GLM-5.4 (41.7)**.

None of them can carry the orchestrator lane for even the rest of this cycle at its
current volume — their Go Plus limits are $60–$120 (flash's is $200), and at ~200k cached
tokens per turn their cache-read rates are 16–87× flash's. With the console's projected
**~43.5 unused allowance points** through the reset, a stronger model only fits as a
**bounded, session-level orchestrator**: pick **MiniMax M4 @ max** for hard planning
sessions (≈1,400–1,700 turns total before the reset, ~11.5 points per 300-turn heavy
session), with **Kimi K3.1 Pro @ high** as the alternate (~800–1,000 turns; a 300-turn
heavy session alone is ~20.5 points and will hit the 20-point 5h window by itself).
Keep `deepseek-v4.1-flash @ max` as the daily default.

One non-upgrade worth knowing: **Muse Ember 1.1** ties the current flash on AA (40.8 vs 41)
and is roughly 2.3× cheaper per orchestrator turn — the only other model that can carry
the lane all month with room to spare (~14% of the allowance at the 30-day mix vs ~38% for
flash). It is a budget lever, not a capability upgrade; it is also a far better `go-peak`
fallback than `hy4-flash` (AA 24).

## Budget read (2026-12-17 00:52 UTC)

- Live `GET /zen/go/v1/usage`: **monthly 39%**, reset `2026-12-26T06:11:54Z` (~9.2 days
  away); **weekly 20%** (of the 50-point weekly cap = ~10 monthly points used, 40 left
  until Monday 00:00 UTC); **rolling 0%** (20-point 5-hour cap).
- The console's **daily average 1.9% / forecast 56.5% by the 25th** implies **43.5
  monthly points would go unused**. The orchestrator would spend roughly 10 points of
  that forecast anyway, so the amount it can draw through the reset is **~53 points**
  (43.5 spare + ~10 baseline).
- Caution: the last 7 days actually ran hotter than the cycle average. Modelled spend
  since 2026-11-26 06:11 UTC is **36.65 points vs a live meter of 39** (~6% close), and
  the last 7 complete days (Dec 10–16) alone were **16.3 modelled points** (~17.3 live,
  ≈2.5 points/day). If that pace holds, the cycle ends around **62%**, leaving ~38
  points, not 43.5. Treat the usable headroom as **~40 points** and the 53-point column
  below as roughly ±15%.
- Window caps are global across models: **20 points per 5-hour window**, 50 points per
  week (Mon 00:00 UTC reset). Other lanes (oracle, fixer, designer) draw from the same
  windows.
- If the whole month ran at this cycle's orchestrator pace (18,640 turns / 20.8 days =
  ~897 turns/day, 22.37 modelled points), a full month on the current flash lane is ~32–38
  points. The per-turn figures in the table use the 30-day mix: 8,564 fresh input,
  321 output, 437 reasoning, 198,293 cache read per turn; peak share 21.9% applied to
  DeepSeek's 2× windows.

## Allowance mechanics

Go Plus is a shared allowance: for a model with monthly limit $L, spending $x on it uses
`x / L` of your monthly allowance. So a $60-limit model turns every **$0.60** spent into
1 allowance point, while $200-limit flash turns **$2.00** into 1 point. This is why a
"stronger" $60-limit model is not 3× more expensive per dollar, it is 3.3× more expensive
per allowance point on top of its higher rates. Orchestrator traffic is ~70–90% cache read
(200k cached tokens/turn), so the cache-read rate decides the lane.

## Candidates (30-day orchestrator mix, ~897 turns/day; all flat-rate except DeepSeek)

| Model | AA v5.0.2 | Limit | $/M in / out / cache | $/turn | Points/turn | Turns in ~53 pts | Full month all on it | 5h cap turns | 300-turn heavy session |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4.1 Flash 1214** (current, max) | 41 | $200 | 0.15 / 0.60 / 0.003 | $0.00285 | 0.0014% | 37,500 | **38%** | 14,000 | 0.4 pts |
| **Muse Ember 1.1** | 40.8 | $240 | 0.07 / 0.35 / 0.002 | $0.00126 | 0.0005% | 101,600 | **14%** | 38,000 | 0.2 pts |
| **MiniMax M4** | 46.7 | $60 | 0.80 / 3.10 / 0.05 | $0.01912 | 0.0319% | **1,676** | 845% | 628 | **11.5 pts** |
| **Kimi K3.1 Pro** | 46.6 | $120 | 2.00 / 10.00 / 0.20 | $0.06437 | 0.0536% | 996 | 1,423% | 373 | **20.5 pts** |
| **Gemini 4 Argon** | 50.5 | $60 | 4.00 / 20.00 / 0.20 | $0.08907 | 0.1485% | 360 | 3,937% | 135 | 52.0 pts |
| **Qwen4 Max** | 42.8 | $60 | 1.50 / 4.50 / 0.075 | $0.03113 | 0.0519% | 1,029 | 1,376% | 385 | 18.0 pts |
| **GLM-5.4** | 41.7 | $60 | 1.40 / 4.40 / 0.26 | $0.06688 | 0.1115% | 479 | 2,956% | 179 | 45.4 pts |
| Step 5 | 40.4 | $180 | 1.00 / 2.70 / 0.10 | $0.03044 | 0.0169% | 3,158 | 448% | 1,183 | 6.5 pts |
| DeepSeek V4 Pro | 23.1 | $60 | 0.66 / 1.98 / 0.022 | $0.01404 | 0.0234% | 2,282 | 620% | 855 | 6.3 pts |

- "Full month all on it" = allowance points if every orchestrator turn ran on that model
  for 30 days at 897 turns/day — i.e. % of the monthly allowance. Anything above 100%
  runs out before the month ends.
- "Turns in ~53 pts" = remaining-budget buys, before the ~1–2 points of baseline flash
  spend the turn replaces; at the recent 1,262 turns/day pace, the day counts are ~30%
  shorter than the 897/day column: M4 ≈ 1.2–1.3 days, Kimi ≈ 0.7–0.8, Argon ≈ 0.3, Qwen4
  Max ≈ 0.75, GLM-5.4 ≈ 0.35.
- "300-turn heavy session" is 300 turns at 300k cached context / 6k fresh in / 1k out +
  reasoning each turn. The 5-hour window is 20 allowance points globally, so a Kimi
  session of 300 turns already exceeds one window; Argon and GLM-5.4 blow past it well
  before 300 turns.
- Only the two DeepSeek models carry the 2× Mon–Fri 01:00–04:00 / 06:00–10:00 UTC peak
  multiplier. Every other model here is flat-rate; no peak-hours advantage to switching
  presets for them.

### Read of the shortlist

- **MiniMax M4 @ max — the value pick and best fit for this window.** AA 46.7, +5.7 over
  the updated flash, 1M context, vision, full `low|medium|high|xhigh|max` ladder, no
  peak clock, $60 limit. At $0.019/turn it costs ~1/3 of Kimi per allowance point and
  half of Qwen4 Max/GLM-5.4. The remaining budget buys **~1,400–1,700 turns** (5–8
  hard planning sessions of 200–300 turns, or ~1.2–1.9 full days), with a 5h cap of
  ~600 turns. It still cannot be a daily driver: an all-month run is ~845% of its limit.
- **Kimi K3.1 Pro @ high — the alternate, strongest cheap-ish reasoning pedigree.** AA
  46.6, 1,048k context, vision, `low|high|max`, no peak clock, $120 limit. It is already
  the oracle's model since the 2026-12-13 decision, so you know how it behaves. It buys
  **~800–1,000 turns** through the reset, but its 5h window cap is only ~342–373 turns
  (a single 300-turn heavy session is 20.5 points, over the 20-point window), so use it
  for one focused ≤250-turn call per 5h block and keep sessions lean on context. Pick it
  over M4 if architecture/synthesis depth matters more than how many turns you get.
- **Gemini 4 Argon @ high — the highest-IQ burst only; not a practical orchestrator.**
  AA 50.5/51 is the best Go score, but the allowance hurts: 0.15 points/turn, ~130 turns
  per 5h window, **~300–360 turns total** for the remaining budget. Also a lifecycle
  risk: AA tags it *Retired* and notes Google scheduled Argon API requests to route to
  Carbon from 2026-12-15; Go still lists `gemini-4-argon` on 2026-12-17, so a canary
  should confirm what is actually served. Only worth a single short (~100-turn)
  high-stakes planning burst if you specifically want the ceiling.
- **Qwen4 Max (42.8), GLM-5.4 (41.7) — skip.** Only +1.8 / +0.7 AA over the updated
  flash, at 0.052 / 0.112 points per turn — you get about the same or worse budget
  efficiency as MiniMax/Kimi for less capability.
- **Step 5 (40.4), DeepSeek V4 Pro (23.1) — skip.** Both are below the current flash 1214
  on AA now; V4 Pro is the April release, has no vision, and is 16× flash in allowance
  per turn. Their names do not make them upgrades.
- **Muse Ember 1.1 — equal-capability cost lever, not a power upgrade.** AA 40.8 (~tied
  with flash 1214's 41), $0.07/0.35/0.002, $240 limit, 1M context, vision, full ladder.
  It costs ~0.0005 points/turn vs flash's 0.0014 (~2.3× cheaper), so the whole
  orchestrator month would be ~14% of allowance instead of ~38%. Good if the goal is
  freeing budget for stronger lanes/bursts (or replacing `hy4-flash` in `go-peak`, where
  AA 24 is a capability cliff).
- **LongCat 2.5 — not recommended (unproven).** Its vendor numbers look strong, but AA
  has no independent score and there are no orchestrator measurements; it is also
  China-hosted and requires the workspace's Global region privacy setting. At $0.30/$1.20
  and a $240 limit it would fit a month (~52%), but not on evidence I'd pick it over the
  above.

## Practical plan

1. Keep the `opencode-go` preset's orchestrator on `opencode-go/deepseek-v4.1-flash @ max`
   — it is now a 41-AA model, 1M context, vision, and the cheapest allowance per turn in
   the Go catalogue. (The old 12-07/12-13 premise that flash is a weak 32-AA model is
   stale after the 1214 update.)
2. Use **`opencode-go/minimax-m4 @ max`** for selected hard orchestrator sessions between
   now and the 2026-12-26 06:11 UTC reset, through the model picker/session switch rather
   than a preset edit so the default stays cheap after renewal. Budget: **≤ ~1,600 turns
   total**, keep each 5-hour window ≤ ~600 M4 turns (and ≤20 total points), and keep
   context lean (cache read is ~85% of the cost; lower context reduces the burn
   proportionally).
3. If a session is a deep architecture/synthesis call and you prefer Kimi's behaviour from
   the oracle lane, `opencode-go/kimi-k3.1-pro @ high` for **≤ ~900 turns total** and
   ≤ ~300–370 turns per 5h window — i.e., one focused session per 5h block.
4. Do not change the orchestrator preset to a $60-limit model for the month: the same
   volume exhausts it in roughly **0.4–1.9 days** (MiniMax M4 is the longest at ~1.9 days;
   Kimi ~1.1; Argon ~0.4). Keep the stronger models as bursts, or accept that the daily
   default can only be flash or the equal-scoring, cheaper Muse Ember 1.1.

## Wiring sketch (only if the pick is to switch)

```jsonc
// Session-level pick until the reset (preferred): use the model picker to switch the
// orchestrator session to opencode-go/minimax-m4 with effort max. No preset edit.
//
// If a temporary preset default is wanted for a single day, set only this in
// oh-my-opencode-slim.json's active `opencode-go` preset, then revert before the reset:
"orchestrator": {
  "model": "opencode-go/minimax-m4",
  "variant": "max",
  "skills": ["*"],
  "mcps": ["*", "!context7", "!open-pencil"]
}
```

## Caveats

- AA scores are at each model's highest reported effort and are not an orchestrator
  quality measurement; no tool-call reliability data exists for M4/Kimi/Argon on this
  lane. Canary any new model/variant pair on a fresh session before trusting a long run.
- Go Plus limits/rates are from `GET https://opencode.ai/inference/go/v1/models` fetched
  2026-12-17 00:52 UTC; per-model limits can change. The 2× peak multiplier applies only
  to DeepSeek V4.1 Flash and V4 Pro.
- The live usage endpoint returns whole-number percentages; the projected 43.5 spare is
  the console's number, not a guarantee. Recent daily burn suggests **~38–43 points**.
- The 2026-12-07 orchestrator note's "only upgrade is effort" verdict predates the
  2026-12-14 1214 flash update and the new Go allowance spend; its per-model table is
  stale for current prices/limits.

## Evidence

- `GET https://opencode.ai/inference/go/v1/models` (active `opencode-go` DB credential),
  fetched 2026-12-17 00:52 UTC: Go Plus `monthly_usage` limits, token rates, peak
  multipliers, effort ladders, release dates, vision inputs.
- `GET https://opencode.ai/zen/go/v1/usage`, 2026-12-17 00:52 UTC: monthly 39%
  (reset 2026-12-26T06:11:54Z), weekly 20% (reset 2026-12-21T00:00:00Z, i.e. of the
  50-point weekly cap), rolling 0%.
- `session_message` in `~/.local/share/opencode/opencode.db`, cycle since 2026-11-26
  06:11:54 UTC through 2026-12-17 00:52 UTC: 23,708 assistant rows; modelled 36.65
  allowance points vs live 39. Orchestrator: 18,640 turns, $44.75, 22.37 points (~60% of
  modelled spend); last 7 days 8,840 turns (1,263/day), 9.69 modelled points. Last 7 days
  all lanes 16.30 modelled points.
- Artificial Analysis Intelligence Index v5.0.2 leaderboards (snapshot 2026-12-16/17,
  `theindexofai.com` / `artificialanalysis.ai` / `atlas.kevinhu.io`): flash 1214 max 41,
  Muse Ember 1.1 max 40.8, MiniMax M4 46.7, Kimi K3.1 Pro 46.6, Gemini 4 Argon high
  50.5, Qwen4 Max 42.8, GLM-5.4 41.7, Step 5 40.4, DeepSeek V4 Pro 23.1; Meta research
  note for Muse Ember 1.1 (40.8, Dec 2026); Go console docs for allowance rules and
  Argon-retirement notes from AA/Google summaries.
- No configuration file was changed and no live model canary was run for this note.
