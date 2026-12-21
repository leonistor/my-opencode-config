# Oracle model options within OpenCode Go (2026-12-20)

> **Decision (2026-12-20):** owner picked **Switch oracle to Gemini 4 Argon @
> high** — wired into both `opencode-go` and `go-peak` in
> `oh-my-opencode-slim.json` as a trial for the rest of this billing cycle;
> revert to `kimi-k3.1-pro @ high` at the 2026-12-26 reset if the burn is high.
> See `../oh-my-opencode-slim-models.md` § Decision log.
>
> **Superseded 2026-12-21:** the trial burned **$15.79 in one day** (175 oracle
> turns, ~$0.09/turn — on its catalogue vector, just expensive), so the owner
> moved the oracle to **MiniMax M4 @ max** in both presets the next morning. It
> ties Kimi on AA v5.0.2 (46.7 vs 46.6) at ~1/3 of the cost per turn. Revert
> path remains `kimi-k3.1-pro @ high` if M4's capability disappoints.

**Verdict.** One Go model is clearly more capable than Kimi K3.1 Pro:
**Gemini 4 Argon @ high** (AA Intelligence Index v5.0.2 **50.5** vs Kimi's
**46.6**). It is affordable for the **rest of this billing cycle** at the
oracle's recent pace, but not as a permanent full-month oracle while the rest
of the fleet shares the allowance: an all-month Argon oracle would consume
about **88% of its $60 model limit** (and the whole meter would exceed 100%).
If the goal is capability, try Argon now and revisit at the 2026-12-26 reset;
if the goal is cost, **MiniMax M4** ties Kimi at about one third the cost per
turn (46.7 vs 46.6, no real capability gain).

## What changed since the 2026-12-13 note

- Kimi K3.1 Pro is already the oracle in both `opencode-go` and `go-peak`
  presets, so the remaining Go question is only what sits above it.
- Go's live catalogue now has 38 entries (2026-12-20). New since 12-17:
  `muse-ember-1.1` (AA 40.8, budget model, weaker), `deepseek-v4.1-flash-fast`
  (flash class), `subq-savant-1.4-free` (vendor-reported numbers, no
  independent AA score, free for a limited time, requests retained/reviewed),
  and decision models. None adds a model above Kimi except Argon.
- Live Go Plus meter (2026-12-20 05:53 UTC): **monthly 43%**, reset
  **2026-12-26 06:11 UTC** (~6 days away); **weekly 28%**, reset
  **2026-12-21 00:00 UTC**; **rolling 0%**.

## Cost at the oracle's current mix

From `session_message` for `agent = oracle` over the last 7 days (124 turns on
`kimi-k3.1-pro @ high`, 17.7 turns/day; 11,924 fresh input, 665 output + 963
reasoning, 88,952 cache read per turn; 7 unrelated hy4-flash turns excluded),
priced at Go's live rates from `/inference/go/v1/models`:

| Model | AA v5.0.2 | Go Plus limit | $/turn | $/month at 539 turns | % of own limit | turns per 5h window |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Kimi K3.1 Pro @ high (current) | 46.6 | $120 | $0.058 | $31.2 | 26.0% | 414 |
| MiniMax M4 @ max | 46.7 | $60 | $0.019 | $10.3 | 17.1% | 630 |
| **Gemini 4 Argon @ high** | **50.5** | **$60** | **$0.098** | **$52.9** | **88.1%** | **122** |
| Qwen4 Max | 42.8 | $60 | $0.032 | $17.2 | 28.7% | 376 |
| GLM-5.4 | 41.7 | $60 | $0.047 | $25.3 | 42.2% | 255 |
| Step 5 | 40.4 | $180 | $0.025 | $13.6 | 7.6% | 1,428 |
| Muse Ember 1.1 | 40.8 | $240 | $0.002 | $0.9 | 0.4% | 30,334 |

- Limit math: Go Plus monthly allowance is one shared pool; $x spent on a
  model with limit $L uses x/L of the pool. So Argon at $52.9/month is 88
  allowance points by itself, leaving only 12 for the orchestrator, fixer,
  designer and explorer. Today's non-oracle lanes have been pacing roughly
  1.5 points/day (~47/month), so a full-month Argon oracle at the recent pace
  would put the total near **135%** of the allowance.
- For the **remaining 6 days**, the current Kimi pace is ~106 oracle turns:
  about **$10.4 on Argon (17.4 points)** vs **$6.2 on Kimi (5.1 points)** —
  roughly **+12 allowance points** over the current plan. That fits the
  ~45–50 points of headroom projected before the reset.
- Argon's 5-hour window is 20% of its $60 limit = $12 ≈ **122 oracle turns**;
  a focused oracle burst of 300 heavy turns would exceed one window.

## Why Argon is the only real upgrade

AA v5.0.2 ranking of Go's reasoning models (2026-12-19 snapshot):

| Position | Model | AA v5.0.2 | Where |
| ---: | --- | ---: | --- |
| 11 | Gemini 4 Argon | 50.5 | Go Plus |
| 13 | MiniMax M4 | 46.7 | Go Plus |
| 14 | Kimi K3.1 Pro | 46.6 | Go Plus (current) |
| — | Qwen4 Max | 42.8 | Go Plus |
| — | GLM-5.4 | 41.7 | Go Plus |
| — | Muse Ember 1.1 | 40.8 | Go Plus |
| — | Step 5 | 40.4 | Go Plus |
| — | DeepSeek V4 Pro | 23.1 | Go Plus |

Everything else in Go is below or tied with Kimi. MiniMax M4's 46.7 is a
rounding-level tie (on the newer v5.1 revision Kimi reads 43.1 vs M4 42.7 —
the two trade places); it is a cost choice, not a power upgrade.

## Argon caveats (2026-12-20)

- **Lifecycle:** Google deprecated `gemini-4-argon`; since **2026-12-15**
  Google API requests for Argon automatically route to **Gemini 4 Carbon**
  (AA v5.0.2 60.1) at the same $4/$20/$0.20 list rates. Go still lists
  `gemini-4-argon` (price $4/$20, cache $0.20, Go Plus limit $60), and a
  canary on 2026-12-20 through `https://opencode.ai/inference/go/openai/v1`
  returned **HTTP 200** with `model: "gemini-4-argon"` and
  `x-zen-model: gemini-4-argon`. The response does not reveal whether the
  backend is Argon or Carbon. If it is Carbon, capability may be higher than
  50.5, but Carbon "spends more thinking tokens" on hard tasks, which can
  raise output burn and latency; re-measure if the lane becomes permanent.
- **Output cap:** Argon's max output is **65,536** tokens (Kimi: 1M); fine for
  normal review/architecture replies, not for very long generations.
- **Privacy / retention:** Go's docs give Argon **55-day retention** for
  abuse monitoring and `zdr: false`; Kimi K3.1 Pro is 0-day/ZDR. If oracle
  calls carry sensitive architecture, that is a real difference.
- **Quota shape:** Argon has a $60 Go Plus limit and a 20-point (20% / $12)
  5-hour window; it is not a daily driver alongside the rest of the fleet.
- AA scores are best-effort, not a measurement on this lane; canary any new
  model/variant on a fresh session before relying on it.

## Recommendation

1. **For a real capability step, try `opencode-go/gemini-4-argon @ high`** on
   the oracle lane for the remaining ~6 days (or for a bounded set of deep
   reviews), and decide at the 2026-12-26 reset whether to keep it or return
   to Kimi. It is the only Go model meaningfully above Kimi (+3.9 AA on
   v5.0.2), and the remaining-cycle cost is ~17 points vs ~5 on Kimi.
2. **Do not leave Argon as the permanent all-month oracle** without watching
   the shared meter: at the current oracle pace it takes ~88% of its own
   limit, which with the other lanes would exceed the monthly allowance.
3. **If you want lower burn at the same measured capability, use
   `opencode-go/minimax-m4 @ max`** (46.7 AA; ~$10/month, 17% of its $60
   limit; 630 turns per 5h window). This is a quota/cost lever, not a stronger
   model, and it has `zdr: false`/0-day retention per the Go docs — verify
   privacy terms before putting sensitive oracle work on it.
4. **Stay on Kimi K3.1 Pro @ high** if quota safety matters more than the
   3.9-point AA step; it is 26% of its $120 limit at the recent pace.

## Wiring sketch (only if you pick the switch)

Temporary switch for the remaining cycle, in the active preset(s) in
`oh-my-opencode-slim.json` (both `opencode-go` and `go-peak` currently carry
the oracle lane):

```jsonc
"oracle": {
  "model": "opencode-go/gemini-4-argon",
  "variant": "high",
  "skills": ["simplify"],
  "mcps": []
}
```

Fallback chain if you want Kimi to take over when Argon is unavailable or
over budget:

```jsonc
"oracle": {
  "model": [
    { "id": "opencode-go/gemini-4-argon", "variant": "high" },
    { "id": "opencode-go/kimi-k3.1-pro", "variant": "high" }
  ],
  "skills": ["simplify"],
  "mcps": []
}
```

Revert at the 2026-12-26 reset: set the oracle back to
`"opencode-go/kimi-k3.1-pro"`, `"variant": "high"`. A fresh session is
needed after editing the preset; sessions persist their model.

## Sources (all read 2026-12-20)

- `GET https://opencode.ai/inference/go/v1/models` with the active
  `opencode-go` credential: 38 models; costs/limits/effort/retention fields.
- `GET https://opencode.ai/zen/go/v1/usage` (2026-12-20 05:53 UTC): monthly
  43% (reset 2026-12-26T06:11:54Z), weekly 28% (reset
  2026-12-21T00:00:00Z), rolling 0%.
- Go API canary on `gemini-4-argon` (2026-12-20 05:53 UTC): HTTP 200,
  `model: gemini-4-argon`, usage `list_cost: 0.001444`.
- `session_message` in `~/.local/share/opencode/opencode.db`: oracle lane,
  last 7 and 30 days.
- AA Intelligence Index v5.0.2 snapshot 2026-12-19 (llmleaderboard.com /
  llmlearner.com / atlas): Argon 50.5, M4 46.7, Kimi 46.6; v5.1 row for Kimi
  43.1 vs M4 42.7.
- Google AI Studio "What's new in Gemini 4 Argon" and Google deprecation
  notes: Argon routes to Carbon from 2026-12-15 at the same $4/$20/$0.20
  rates; Carbon spends more thinking tokens.
- OpenCode Go docs and console page, read 2026-12-20: shared allowance
  mechanics, limits, retention, and current model list.
- Prior notes: `oracle-model-options-2026-12-13.md`,
  `orchestrator-model-options-2026-12-17.md`,
  `../oh-my-opencode-slim-models.md`.
