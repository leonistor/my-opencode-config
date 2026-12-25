# One-off `siterr` code review model (2026-12-25)

> **Recommendation:** run the review on
> **`openrouter/anthropic/claude-opus-5.6` @ `xhigh`** (`max` only for a single
> exhaustive architecture pass), with
> **`openrouter/openai/gpt-6.3-astra` @ `max`** as an optional second pass.
> **No changes to `oh-my-opencode-slim.json`.** Session-level model pick only.

Target: one-off, thorough architecture and code analysis of
`/Users/leo/work/siterr` (Bun/TypeScript, ~280 source files, `BRIEF.md` 94 KB,
`AGENTS.md` 26 KB, 3.9 GB with `node_modules`). Current oracle lane is
`opencode-go/minimax-m4 @ max` (AA Intelligence Index v5.1.1 **43**), so any
frontier reasoning model is a substantial capability step.

## How to apply without touching presets

Set the model and variant in the session's model picker (stored in
`~/.local/state/opencode/model.json`). Per `docs/oh-my-opencode-slim-models.md`
§ Gotchas (variants), a session's selected model+variant beats agent presets,
so no `oh-my-opencode-slim.json` edit is needed and no other lane is affected.
A fresh session is advisable so the review does not inherit a long cached
context from an earlier lane.

## Candidates

AA scores are Artificial Analysis Intelligence Index **v5.1.1** (published
2026-12-21; top score 65.2). Costs are list prices in USD per 1M tokens from
the live [OpenRouter models API](https://openrouter.ai/api/v1/models) and
[opencode-go models API](https://opencode.ai/inference/go/openai/v1/models).

| Candidate | AA v5.1.1 | Rates in/cache/out ($/M) | Context / max out | Est. 10-turn review | Notes |
|---|---:|---|---|---:|---|
| **`openrouter/anthropic/claude-opus-5.6` (pick)** | **65.2 (max) / 62.1 (xhigh) / 61.2 (high)** | 4 / 0.20 / 20 | 1,000,000 / 128,000 | $0.97–$1.93 | #1 overall, #1 coding (90) and reasoning (85) on BenchLeader; 82.5% critical-bug recall on PR reviews; 1.7x faster streaming than Gemini 4 Carbon |
| `openrouter/openai/gpt-6.3-astra` (2nd pass) | 61.5 (max) | 8 / 0.40 / 40 | 1,050,000 / 128,000 | $1.95–$3.87 | #1 on the 105-planted-bug benchmark: 64.7/105 in 54.3 min for $27.16, vs Opus 5.6 max 64.3/105 in 439 min for $216.14; best deep-bug value |
| `openrouter/google/gemini-4-neon` (budget long ctx) | 59.4 (xhigh) | 3 / 0.15 / 15 | 1,048,576 / 943,718 | $0.73–$1.45 | 60.4/105 bugs fixed; 943k output ceiling suits whole-repo dumps |
| `openrouter/anthropic/claude-sonnet-5.6` (cheap high recall) | 59.3 (max) | 2 / 0.10 / 10 | 1,000,000 / 128,000 | $0.49 | 78.4% critical-bug recall at Low; 2.7–5.2 pts behind Opus 5.6 in CodeRabbit's harness |
| `opencode-go/gemini-4-argon` (best Go-only) | 55.3 via Carbon (high) | 4 / 0.20 / 20 | 1,048,576 / **65,536** | $0.97–$1.93 | $60 Go Plus model limit, $12 per 5h window; `zdr: false`, 55-day retention; Google routes Argon to Carbon since 2026-12-15 |
| `opencode-go/kimi-k3.1-pro` (Go + ZDR) | 43 (max) | 2 / 0.20 / 10 | 1,048,576 / 1,048,576 | $0.58 | `zdr: true`, $120 limit, ~22 AA pts below Opus 5.6 |
| `opencode-go/minimax-m4` (current oracle) | 43 (max) | 0.8 / 0.05 / 3.1 | 1,000,000 / 262,144 | $0.19 | Baseline |

Cost basis: oracle-like 10-turn mix of 119k fresh input + 890k cache read +
16k–64k output (reasoning tokens billed as output). At `xhigh`/`max` on a large
repo, output can sit at the upper end; even so a full one-off review is a few
dollars, not a budget event.

## Why Opus 5.6 `xhigh`

- **Architecture + code analysis:** leads the current composite index (65.2),
  coding category (90 vs Gemini 4 Carbon 77), reasoning category (85 vs 76),
  and wins 18 of 22 shared benchmarks against Carbon at the same blended price.
- **Effort choice:** CodeRabbit's 2026-12-21 code-review harness found Opus 5.6
  recall barely moves with effort (73.0% at Low → 75.5% at High; 82.5% critical
  bugs at Low), while comment volume and latency grow sharply. `xhigh` is the
  sensible thorough setting; `max` (65.2) costs ~6x more latency and money on
  the bug-fix harness for +0.4 bugs out of 105. If a full audit record is
  needed, ask explicitly for every point — Opus 5.6 is more concise by default.
- **Verification overhead:** Opus 5.6 posts more comments (20.3/PR at High vs
  12.3 for Opus 5.5) with lower precision (38.5% vs 54.7%), so expect to filter
  findings. CodeRabbit's misses cluster on repo-wide interactions outside the
  diff, build/CI/test infrastructure, and failure-mode behaviour — worth
  prompting explicitly for a repository-level pass.

## Provider-specific caveats

- **opencode-go ceiling and quota:** `gemini-4-argon` is the only Go model
  meaningfully above MiniMax M4/Kimi, but the Go Plus cycle resets
  **2026-12-26 06:11 UTC** (~19h from this note), so a long Argon burst today
  risks hitting the $60 model limit or the $12/5h window. Argon is also
  `zdr: false` with 55-day retention, and its 65,536 output cap is smaller than
  the OpenRouter equivalents. `kimi-k3.1-pro` is the ZDR-safe Go fallback at
  less than half the intelligence score.
- **OpenRouter pricing is per-provider:** `anthropic/claude-opus-5.6` and
  `openai/gpt-6.3-astra` are first-party routes at the listed rates; check the
  `provider` route if pinning to a specific region or ZDR posture.
- **Go's catalogue vs OpenRouter's:** OpenRouter's `moonshotai/kimi-k3.1-pro`
  default is $0.30/$8 vs Go's $2/$10 — provider routing swings rates widely,
  so compare the chosen route, not just the model name.

## Sources (all read 2026-12-25)

- [Artificial Analysis Intelligence Index v5.1](https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1) and [v5.1.1 leaderboard](https://artificialanalysis.ai/evaluations/artificial-analysis-intelligence-index)
- [BenchLeader AA Index v5 leaderboard](https://www.benchleader.com/benchmarks/aa_intelligence_index_v5) and [Opus 5.6 vs Gemini 4 Carbon](https://www.benchleader.com/compare/claude-opus-5-6-vs-gemini-4-carbon)
- [CodeRabbit: Claude Opus 5.6 & Sonnet 5.6 Code Review Benchmarks](https://www.coderabbit.ai/blog/claude-opus-sonnet-5-6-code-review)
- [Opus 5.6 benchmark: 64.3/105 real bugs fixed](https://bughunt.productcompass.pm/models/opus-5-6)
- [`GET https://openrouter.ai/api/v1/models`](https://openrouter.ai/api/v1/models), [`GET https://opencode.ai/inference/go/openai/v1/models`](https://opencode.ai/inference/go/openai/v1/models)
- Prior notes: [oracle-model-options-2026-12-20.md](oracle-model-options-2026-12-20.md), [../oh-my-opencode-slim-models.md](../oh-my-opencode-slim-models.md)
